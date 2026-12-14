from rest_framework import serializers

from payments.models import Payment


class PaymentSerializer(serializers.ModelSerializer):
    booking_id = serializers.IntegerField(read_only=True)
    equipment_title = serializers.CharField(source="booking.equipment.title")

    class Meta:
        model = Payment
        fields = (
            "id",
            "booking_id",
            "equipment_title",
            "amount",
            "currency",
            "status",
            "created_at",
        )
