from rest_framework import viewsets
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.permissions import AllowAny, IsAuthenticated

from accounts.models import User
from bookings.models import Booking
from reviews.models import Review
from reviews.serializers import ReviewSerializer


class ReviewViewSet(viewsets.ModelViewSet):
    serializer_class = ReviewSerializer
    http_method_names = ["get", "post", "head", "options"]

    def get_queryset(self):
        queryset = Review.objects.select_related(
            "author", "booking", "booking__equipment"
        )
        equipment_slug = self.request.query_params.get("equipment")
        return queryset.filter(booking__equipment__slug=equipment_slug) if equipment_slug else queryset

    def get_permissions(self):
        return [AllowAny()] if self.action == "list" else [IsAuthenticated()]

    def perform_create(self, serializer):
        user = self.request.user
        if user.role != User.Role.FARMER:
            raise PermissionDenied("Only farmers can review a completed booking.")
        booking = serializer.validated_data["booking"]
        if booking.farmer_id != user.id:
            raise PermissionDenied("You can review only your own bookings.")
        if booking.status != Booking.Status.COMPLETED:
            raise ValidationError("You can review after the booking is completed.")
        serializer.save(author=user)
