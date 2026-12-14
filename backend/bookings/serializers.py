from datetime import date

from rest_framework import serializers

from bookings.models import Booking
from equipment.serializers import EquipmentImageSerializer


class BookingEquipmentSerializer(serializers.Serializer):
    title = serializers.CharField()
    slug = serializers.CharField()
    city = serializers.CharField()
    state = serializers.CharField()
    images = EquipmentImageSerializer(many=True)


class BookingSerializer(serializers.ModelSerializer):
    equipment_slug = serializers.SlugField(write_only=True)
    equipment = BookingEquipmentSerializer(read_only=True)
    farmer_email = serializers.EmailField(source="farmer.email", read_only=True)
    owner_email = serializers.EmailField(source="equipment.owner.email", read_only=True)

    class Meta:
        model = Booking
        fields = (
            "id",
            "equipment",
            "equipment_slug",
            "farmer_email",
            "owner_email",
            "start_date",
            "end_date",
            "total_days",
            "daily_rate",
            "total_price",
            "status",
            "created_at",
        )
        read_only_fields = (
            "id",
            "total_days",
            "daily_rate",
            "total_price",
            "status",
            "created_at",
        )

    def validate(self, attrs):
        start = attrs.get("start_date")
        end = attrs.get("end_date")
        if start and end and end < start:
            raise serializers.ValidationError(
                {"end_date": "The end date must be on or after the start date."}
            )
        if start and start < date.today():
            raise serializers.ValidationError(
                {"start_date": "Bookings must start today or later."}
            )
        if start and end and (end - start).days > 89:
            raise serializers.ValidationError(
                {"end_date": "A booking can be no longer than 90 days."}
            )
        return attrs
