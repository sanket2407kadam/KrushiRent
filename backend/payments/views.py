import hashlib
import hmac
import json
from decimal import Decimal

import razorpay
from django.conf import settings
from django.db import transaction
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import User
from bookings.models import Booking
from payments.models import Payment
from payments.serializers import PaymentSerializer
from rest_framework import viewsets


def razorpay_client():
    if not settings.RAZORPAY_KEY_ID or not settings.RAZORPAY_KEY_SECRET:
        return None
    return razorpay.Client(
        auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET)
    )


class PaymentOrderView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, booking_id):
        if request.user.role != User.Role.FARMER:
            return Response(
                {"detail": "Only farmers can pay for a booking."},
                status=status.HTTP_403_FORBIDDEN,
            )
        try:
            booking = Booking.objects.select_related("equipment").get(
                pk=booking_id, farmer=request.user
            )
        except Booking.DoesNotExist:
            return Response(
                {"detail": "Booking not found."}, status=status.HTTP_404_NOT_FOUND
            )
        if booking.status != Booking.Status.CONFIRMED:
            return Response(
                {"detail": "Payment is available after the owner confirms the booking."},
                status=status.HTTP_409_CONFLICT,
            )
        client = razorpay_client()
        if client is None:
            return Response(
                {"detail": "Online payments are not configured. Contact the platform administrator."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        with transaction.atomic():
            payment, _ = Payment.objects.select_for_update().get_or_create(
                booking=booking,
                defaults={"amount": booking.total_price},
            )
            if payment.status == Payment.Status.PAID:
                return Response(
                    {"detail": "This booking has already been paid."},
                    status=status.HTTP_409_CONFLICT,
                )
            if not payment.provider_order_id or payment.status == Payment.Status.FAILED:
                order = client.order.create(
                    {
                        "amount": int(Decimal(payment.amount) * 100),
                        "currency": payment.currency,
                        "receipt": f"kr-booking-{booking.id}",
                        "notes": {"booking_id": str(booking.id)},
                    }
                )
                payment.provider_order_id = order["id"]
                payment.status = Payment.Status.CREATED
                payment.save(
                    update_fields=["provider_order_id", "status", "updated_at"]
                )
        return Response(
            {
                "key_id": settings.RAZORPAY_KEY_ID,
                "order_id": payment.provider_order_id,
                "amount": int(Decimal(payment.amount) * 100),
                "currency": payment.currency,
            }
        )


class PaymentVerifyView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, booking_id):
        if request.user.role != User.Role.FARMER:
            return Response(
                {"detail": "Only the farmer who made the booking can verify payment."},
                status=status.HTTP_403_FORBIDDEN,
            )
        try:
            payment = Payment.objects.select_related("booking").get(
                booking_id=booking_id, booking__farmer=request.user
            )
        except Payment.DoesNotExist:
            return Response(
                {"detail": "Payment order not found."}, status=status.HTTP_404_NOT_FOUND
            )
        order_id = request.data.get("razorpay_order_id")
        payment_id = request.data.get("razorpay_payment_id")
        signature = request.data.get("razorpay_signature")
        if not all((order_id, payment_id, signature)):
            return Response(
                {"detail": "Payment verification fields are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if order_id != payment.provider_order_id:
            return Response(
                {"detail": "The payment order does not match this booking."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        client = razorpay_client()
        if client is None:
            return Response(
                {"detail": "Payment verification is not configured."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        try:
            client.utility.verify_payment_signature(
                {
                    "razorpay_order_id": order_id,
                    "razorpay_payment_id": payment_id,
                    "razorpay_signature": signature,
                }
            )
        except razorpay.errors.SignatureVerificationError:
            return Response(
                {"detail": "Payment signature verification failed."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        with transaction.atomic():
            payment.status = Payment.Status.PAID
            payment.provider_payment_id = payment_id
            payment.save(
                update_fields=[
                    "status",
                    "provider_payment_id",
                    "updated_at",
                ]
            )
        return Response({"status": payment.status})


class RazorpayWebhookView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        secret = settings.RAZORPAY_WEBHOOK_SECRET
        signature = request.headers.get("X-Razorpay-Signature", "")
        if not secret:
            return Response(
                {"detail": "Payment webhooks are not configured."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        expected = hmac.new(
            secret.encode("utf-8"), request.body, hashlib.sha256
        ).hexdigest()
        if not signature or not hmac.compare_digest(expected, signature):
            return Response(
                {"detail": "Invalid webhook signature."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            payload = json.loads(request.body)
        except (json.JSONDecodeError, UnicodeDecodeError):
            return Response(
                {"detail": "Invalid webhook payload."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if payload.get("event") in ("payment.captured", "order.paid"):
            payment_data = payload.get("payload", {}).get("payment", {}).get("entity", {})
            order_id = payment_data.get("order_id")
            payment_id = payment_data.get("id")
            if order_id and payment_id:
                Payment.objects.filter(
                    provider_order_id=order_id
                ).exclude(status=Payment.Status.PAID).update(
                    status=Payment.Status.PAID,
                    provider_payment_id=payment_id,
                )
        return Response({"received": True})


class PaymentHistoryViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = PaymentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = Payment.objects.select_related("booking", "booking__equipment")
        if self.request.user.is_staff:
            return queryset
        if self.request.user.role == User.Role.OWNER:
            return queryset.filter(booking__equipment__owner=self.request.user)
        return queryset.filter(booking__farmer=self.request.user)
