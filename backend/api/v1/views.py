from django.contrib.auth import get_user_model
from django.db.models import Sum
from rest_framework import status
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView

from bookings.models import Booking
from bookings.serializers import BookingSerializer
from equipment.models import Equipment, EquipmentCategory
from notifications.models import ContactMessage
from payments.models import Payment
from payments.serializers import PaymentSerializer
from auditlog.models import AuditLog

User = get_user_model()


class AdminOverviewView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        return Response(
            {
                "users": User.objects.count(),
                "farmers": User.objects.filter(role=User.Role.FARMER).count(),
                "owners": User.objects.filter(role=User.Role.OWNER).count(),
                "equipment": Equipment.objects.count(),
                "pending_equipment": Equipment.objects.filter(
                    status=Equipment.Status.PENDING
                ).count(),
                "active_equipment": Equipment.objects.filter(
                    status=Equipment.Status.ACTIVE
                ).count(),
                "bookings": Booking.objects.count(),
                "pending_bookings": Booking.objects.filter(
                    status=Booking.Status.PENDING
                ).count(),
                "payments_paid_total": Payment.objects.filter(
                    status=Payment.Status.PAID
                ).aggregate(total=Sum("amount"))["total"]
                or 0,
                "new_contact_messages": ContactMessage.objects.filter(
                    status=ContactMessage.Status.NEW
                ).count(),
            }
        )


class AdminUsersView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        users = User.objects.all().order_by("-created_at")
        data = [
            {
                "id": user.pk,
                "email": user.email,
                "first_name": user.first_name,
                "last_name": user.last_name,
                "role": user.role,
                "is_active": user.is_active,
                "created_at": user.created_at,
            }
            for user in users
        ]
        return Response({"results": data})


class AdminUserDetailView(APIView):
    permission_classes = [IsAdminUser]

    def patch(self, request, user_id):
        try:
            target = User.objects.get(pk=user_id)
        except User.DoesNotExist:
            return Response({"detail": "User not found."}, status=status.HTTP_404_NOT_FOUND)
        if target.pk == request.user.pk and "is_active" in request.data:
            return Response(
                {"detail": "You cannot deactivate your own administrator account."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        role = request.data.get("role")
        if role not in (None, User.Role.FARMER, User.Role.OWNER, User.Role.ADMIN):
            return Response({"detail": "Invalid user role."}, status=status.HTTP_400_BAD_REQUEST)
        if role is not None:
            target.role = role
            target.is_staff = role == User.Role.ADMIN
            target.is_superuser = role == User.Role.ADMIN
        if "is_active" in request.data:
            target.is_active = bool(request.data["is_active"])
        target.save()
        AuditLog.objects.create(
            actor=request.user,
            action="user.updated",
            object_type="user",
            object_id=str(target.pk),
        )
        return Response(
            {
                "id": target.pk,
                "email": target.email,
                "role": target.role,
                "is_active": target.is_active,
            }
        )


class AdminBookingsView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        bookings = Booking.objects.select_related(
            "equipment", "equipment__owner", "farmer"
        ).order_by("-created_at")
        return Response(
            {
                "results": [
                    {
                        "id": booking.pk,
                        "equipment": booking.equipment.title,
                        "equipment_slug": booking.equipment.slug,
                        "farmer": booking.farmer.email,
                        "start_date": booking.start_date,
                        "end_date": booking.end_date,
                        "total_price": str(booking.total_price),
                        "status": booking.status,
                    }
                    for booking in bookings
                ]
            }
        )


class AdminPaymentsView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        payments = Payment.objects.select_related("booking", "booking__equipment").order_by("-created_at")
        return Response(
            {
                "results": [
                    {
                        "id": payment.pk,
                        "equipment": payment.booking.equipment.title,
                        "farmer": payment.booking.farmer.email,
                        "amount": str(payment.amount),
                        "currency": payment.currency,
                        "status": payment.status,
                        "provider_order_id": payment.provider_order_id,
                        "provider_payment_id": payment.provider_payment_id,
                        "created_at": payment.created_at,
                    }
                    for payment in payments
                ]
            }
        )


class AdminCategoriesView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        categories = EquipmentCategory.objects.all().order_by("sort_order", "name")
        return Response(
            {
                "results": [
                    {
                        "id": category.pk,
                        "name": category.name,
                        "slug": category.slug,
                        "description": category.description,
                        "is_active": category.is_active,
                        "sort_order": category.sort_order,
                    }
                    for category in categories
                ]
            }
        )

    def post(self, request):
        name = str(request.data.get("name", "")).strip()
        if not name:
            return Response({"detail": "Category name is required."}, status=status.HTTP_400_BAD_REQUEST)
        if EquipmentCategory.objects.filter(name__iexact=name).exists():
            return Response({"detail": "A category with this name already exists."}, status=status.HTTP_400_BAD_REQUEST)
        from django.utils.text import slugify

        base_slug = slugify(name)
        slug = base_slug
        suffix = 2
        while EquipmentCategory.objects.filter(slug=slug).exists():
            slug = f"{base_slug}-{suffix}"
            suffix += 1
        category = EquipmentCategory.objects.create(
            name=name,
            slug=slug,
            description=str(request.data.get("description", "")).strip(),
            is_active=bool(request.data.get("is_active", True)),
            sort_order=int(request.data.get("sort_order", 0)),
        )
        AuditLog.objects.create(
            actor=request.user,
            action="category.created",
            object_type="category",
            object_id=str(category.pk),
        )
        return Response(
            {"id": category.pk, "name": category.name, "slug": category.slug},
            status=status.HTTP_201_CREATED,
        )


class AdminCategoryDetailView(APIView):
    permission_classes = [IsAdminUser]

    def patch(self, request, category_id):
        try:
            category = EquipmentCategory.objects.get(pk=category_id)
        except EquipmentCategory.DoesNotExist:
            return Response({"detail": "Category not found."}, status=status.HTTP_404_NOT_FOUND)
        for field in ("name", "description", "is_active", "sort_order"):
            if field in request.data:
                setattr(category, field, request.data[field])
        category.save()
        AuditLog.objects.create(
            actor=request.user,
            action="category.updated",
            object_type="category",
            object_id=str(category.pk),
        )
        return Response(
            {"id": category.pk, "name": category.name, "slug": category.slug, "is_active": category.is_active}
        )


class AdminContactMessagesView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        messages = ContactMessage.objects.all()
        return Response(
            {
                "results": [
                    {
                        "id": message.pk,
                        "name": message.name,
                        "email": message.email,
                        "subject": message.subject,
                        "message": message.message,
                        "status": message.status,
                        "created_at": message.created_at,
                    }
                    for message in messages
                ]
            }
        )

    def patch(self, request, message_id):
        try:
            message = ContactMessage.objects.get(pk=message_id)
        except ContactMessage.DoesNotExist:
            return Response({"detail": "Message not found."}, status=status.HTTP_404_NOT_FOUND)
        status_value = request.data.get("status")
        if status_value not in ("new", "in_progress", "resolved"):
            return Response({"detail": "Invalid message status."}, status=status.HTTP_400_BAD_REQUEST)
        message.status = status_value
        message.save(update_fields=["status"])
        return Response({"id": message.pk, "status": message.status})
