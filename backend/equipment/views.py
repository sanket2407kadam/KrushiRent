from decimal import Decimal, InvalidOperation

from django.db.models import Avg, Count, Q
from django.db import transaction
from rest_framework import filters, status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import NotFound, PermissionDenied, ValidationError
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import User
from auditlog.models import AuditLog
from bookings.models import Booking
from equipment.availability_serializers import EquipmentAvailabilitySerializer
from equipment.models import Equipment, EquipmentAvailability, EquipmentCategory
from equipment.permissions import EquipmentAccessPermission
from equipment.serializers import EquipmentCategorySerializer, EquipmentSerializer


class EquipmentCategoryViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = EquipmentCategorySerializer
    permission_classes = [AllowAny]
    queryset = EquipmentCategory.objects.filter(is_active=True)
    lookup_field = "slug"


class EquipmentViewSet(viewsets.ModelViewSet):
    serializer_class = EquipmentSerializer
    permission_classes = [EquipmentAccessPermission]
    lookup_field = "slug"
    filter_backends = [filters.OrderingFilter]
    ordering_fields = ["price_per_day", "created_at"]
    ordering = ["-created_at"]

    def get_queryset(self):
        queryset = (
            Equipment.objects.select_related("category", "owner")
            .prefetch_related("images")
            .annotate(
                review_average=Avg("bookings__review__rating"),
                review_total=Count("bookings__review__id", distinct=True),
            )
        )
        user = self.request.user
        if self.action == "mine":
            if not user.is_authenticated or user.role != User.Role.OWNER:
                raise PermissionDenied("An equipment owner account is required.")
            queryset = queryset.filter(owner=user)
        elif user.is_authenticated and user.is_staff and (
            self.action in ("approve", "suspend")
            or self.request.query_params.get("all") == "true"
        ):
            pass
        elif user.is_authenticated and user.role == User.Role.OWNER:
            queryset = queryset.filter(Q(status=Equipment.Status.ACTIVE) | Q(owner=user))
        else:
            queryset = queryset.filter(status=Equipment.Status.ACTIVE)

        params = self.request.query_params
        search = params.get("search", "").strip()
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search)
                | Q(description__icontains=search)
                | Q(category__name__icontains=search)
                | Q(city__icontains=search)
                | Q(state__icontains=search)
            )
        for key in ("city", "state"):
            value = params.get(key)
            if value:
                queryset = queryset.filter(**{f"{key}__icontains": value.strip()})
        if params.get("category"):
            queryset = queryset.filter(category__slug=params["category"])
        if params.get("min_price"):
            try:
                minimum = Decimal(params["min_price"])
            except InvalidOperation as exc:
                raise ValidationError({"min_price": "Enter a valid amount."}) from exc
            if minimum < 0:
                raise ValidationError({"min_price": "Amount cannot be negative."})
            queryset = queryset.filter(price_per_day__gte=minimum)
        if params.get("max_price"):
            try:
                maximum = Decimal(params["max_price"])
            except InvalidOperation as exc:
                raise ValidationError({"max_price": "Enter a valid amount."}) from exc
            if maximum < 0:
                raise ValidationError({"max_price": "Amount cannot be negative."})
            queryset = queryset.filter(price_per_day__lte=maximum)
        return queryset

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return [AllowAny()]
        if self.action in ("create", "mine"):
            return [IsAuthenticated()]
        if self.action in ("update", "partial_update", "destroy"):
            return [IsAuthenticated(), EquipmentAccessPermission()]
        return super().get_permissions()

    def perform_create(self, serializer):
        if self.request.user.role != User.Role.OWNER:
            raise PermissionDenied("Only equipment owners can create listings.")
        serializer.save(owner=self.request.user)

    def perform_destroy(self, instance):
        if instance.bookings.filter(status__in=("pending", "confirmed")).exists():
            instance.status = Equipment.Status.ARCHIVED
            instance.save(update_fields=["status", "updated_at"])
            return
        instance.delete()

    @action(detail=False, methods=["get"], permission_classes=[IsAuthenticated])
    def mine(self, request):
        page = self.paginate_queryset(self.get_queryset())
        serializer = self.get_serializer(page or self.get_queryset(), many=True)
        return self.get_paginated_response(serializer.data) if page is not None else Response(serializer.data)

    @action(detail=True, methods=["post"], permission_classes=[IsAuthenticated])
    def approve(self, request, slug=None):
        if not request.user.is_staff:
            raise PermissionDenied("Administrator access is required.")
        equipment = self.get_object()
        equipment.status = Equipment.Status.ACTIVE
        equipment.save(update_fields=["status", "updated_at"])
        AuditLog.objects.create(
            actor=request.user,
            action="equipment.approved",
            object_type="equipment",
            object_id=str(equipment.pk),
        )
        return Response(self.get_serializer(equipment).data)

    @action(detail=True, methods=["post"], permission_classes=[IsAuthenticated])
    def suspend(self, request, slug=None):
        if not request.user.is_staff:
            raise PermissionDenied("Administrator access is required.")
        equipment = self.get_object()
        equipment.status = Equipment.Status.SUSPENDED
        equipment.save(update_fields=["status", "updated_at"])
        AuditLog.objects.create(
            actor=request.user,
            action="equipment.suspended",
            object_type="equipment",
            object_id=str(equipment.pk),
        )
        return Response(self.get_serializer(equipment).data)


class EquipmentAvailabilityView(APIView):
    def get_permissions(self):
        if self.request.method == "GET":
            return [AllowAny()]
        return [IsAuthenticated()]

    def get_equipment(self, slug, request):
        try:
            equipment = Equipment.objects.get(slug=slug)
        except Equipment.DoesNotExist as exc:
            raise NotFound("Equipment listing not found.") from exc
        if (
            equipment.status != Equipment.Status.ACTIVE
            and equipment.owner_id != getattr(request.user, "id", None)
            and not getattr(request.user, "is_staff", False)
        ):
            raise NotFound("Equipment listing not found.")
        return equipment

    def get(self, request, slug):
        equipment = self.get_equipment(slug, request)
        periods = EquipmentAvailability.objects.filter(equipment=equipment)
        if equipment.owner_id != getattr(request.user, "id", None) and not getattr(
            request.user, "is_staff", False
        ):
            return Response(
                list(periods.values("id", "start_date", "end_date"))
            )
        return Response(EquipmentAvailabilitySerializer(periods, many=True).data)

    def post(self, request, slug):
        equipment = self.get_equipment(slug, request)
        if request.user.role != User.Role.OWNER or equipment.owner_id != request.user.id:
            raise PermissionDenied("Only the equipment owner can manage availability.")
        serializer = EquipmentAvailabilitySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        dates = serializer.validated_data
        with transaction.atomic():
            equipment = Equipment.objects.select_for_update().get(pk=equipment.pk)
            if Booking.objects.filter(
                equipment=equipment,
                status__in=(Booking.Status.PENDING, Booking.Status.CONFIRMED),
                start_date__lte=dates["end_date"],
                end_date__gte=dates["start_date"],
            ).exists():
                raise ValidationError(
                    {"start_date": "There is already a booking during these dates."}
                )
            period = serializer.save(equipment=equipment)
        return Response(
            EquipmentAvailabilitySerializer(period).data,
            status=status.HTTP_201_CREATED,
        )

    def delete(self, request, slug, period_id):
        equipment = self.get_equipment(slug, request)
        if request.user.role != User.Role.OWNER or equipment.owner_id != request.user.id:
            raise PermissionDenied("Only the equipment owner can manage availability.")
        try:
            period = EquipmentAvailability.objects.get(
                pk=period_id, equipment=equipment
            )
        except EquipmentAvailability.DoesNotExist as exc:
            raise NotFound("Unavailable period not found.") from exc
        period.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
