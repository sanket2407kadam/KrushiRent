from datetime import date
from decimal import Decimal

from django.db import transaction
from django.db.models import Q
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from accounts.models import User
from auditlog.models import AuditLog
from bookings.models import Booking
from bookings.serializers import BookingSerializer
from equipment.models import Equipment, EquipmentAvailability
from notifications.models import Notification


class BookingViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = BookingSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        queryset = Booking.objects.select_related(
            "equipment", "equipment__owner", "farmer"
        ).prefetch_related("equipment__images")
        if user.is_staff:
            return queryset
        if user.role == User.Role.OWNER:
            return queryset.filter(equipment__owner=user)
        return queryset.filter(farmer=user)

    def create(self, request, *args, **kwargs):
        if request.user.role != User.Role.FARMER:
            raise PermissionDenied("Only farmer accounts can request a booking.")
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        with transaction.atomic():
            try:
                equipment = Equipment.objects.select_for_update().select_related(
                    "owner"
                ).get(slug=data["equipment_slug"], status=Equipment.Status.ACTIVE)
            except Equipment.DoesNotExist as exc:
                raise ValidationError(
                    {"equipment_slug": "This equipment listing is not available."}
                ) from exc
            if equipment.owner_id == request.user.id:
                raise ValidationError("You cannot book your own equipment.")

            start = data["start_date"]
            end = data["end_date"]
            blocked = EquipmentAvailability.objects.filter(
                equipment=equipment, start_date__lte=end, end_date__gte=start
            ).exists()
            overlapping = Booking.objects.filter(
                equipment=equipment,
                status__in=(Booking.Status.PENDING, Booking.Status.CONFIRMED),
                start_date__lte=end,
                end_date__gte=start,
            ).exists()
            if blocked or overlapping:
                raise ValidationError(
                    {"start_date": "This equipment is not available for those dates."}
                )

            days = (end - start).days + 1
            booking = Booking.objects.create(
                farmer=request.user,
                equipment=equipment,
                start_date=start,
                end_date=end,
                total_days=days,
                daily_rate=equipment.price_per_day,
                total_price=equipment.price_per_day * Decimal(days),
            )
            Notification.objects.create(
                user=equipment.owner,
                title="New booking request",
                message=f"{request.user.get_full_name() or request.user.email} requested {equipment.title}.",
                target_url="/dashboard",
            )
            AuditLog.objects.create(
                actor=request.user,
                action="booking.requested",
                object_type="booking",
                object_id=str(booking.pk),
            )
        return Response(
            self.get_serializer(booking).data, status=status.HTTP_201_CREATED
        )

    @action(detail=True, methods=["post"])
    def transition(self, request, pk=None):
        booking = self.get_object()
        next_status = request.data.get("status")
        is_owner = booking.equipment.owner_id == request.user.id
        is_farmer = booking.farmer_id == request.user.id
        allowed = {}
        if is_owner or request.user.is_staff:
            allowed = {
                Booking.Status.PENDING: {
                    Booking.Status.CONFIRMED,
                    Booking.Status.REJECTED,
                },
                Booking.Status.CONFIRMED: {Booking.Status.COMPLETED},
            }
        elif is_farmer:
            allowed = {
                Booking.Status.PENDING: {Booking.Status.CANCELLED},
                Booking.Status.CONFIRMED: {Booking.Status.CANCELLED},
            }
        if next_status not in allowed.get(booking.status, set()):
            raise PermissionDenied("This booking status change is not allowed.")
        if next_status == Booking.Status.COMPLETED and booking.end_date >= date.today():
            raise ValidationError("A booking can be completed only after its end date.")

        with transaction.atomic():
            booking.status = next_status
            booking.save(update_fields=["status", "updated_at"])
            recipient = booking.farmer if (is_owner or request.user.is_staff) else booking.equipment.owner
            Notification.objects.create(
                user=recipient,
                title=f"Booking {next_status}",
                message=f"The booking for {booking.equipment.title} is now {next_status}.",
                target_url="/dashboard",
            )
            AuditLog.objects.create(
                actor=request.user,
                action=f"booking.{next_status}",
                object_type="booking",
                object_id=str(booking.pk),
            )
        return Response(self.get_serializer(booking).data)
