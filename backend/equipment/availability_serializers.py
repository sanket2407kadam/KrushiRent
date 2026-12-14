from datetime import date

from rest_framework import serializers

from equipment.models import EquipmentAvailability


class EquipmentAvailabilitySerializer(serializers.ModelSerializer):
    class Meta:
        model = EquipmentAvailability
        fields = ("id", "start_date", "end_date", "note")
        read_only_fields = ("id",)

    def validate(self, attrs):
        start = attrs.get("start_date", getattr(self.instance, "start_date", None))
        end = attrs.get("end_date", getattr(self.instance, "end_date", None))
        if start and end and end < start:
            raise serializers.ValidationError(
                {"end_date": "The end date must be on or after the start date."}
            )
        if start and start < date.today():
            raise serializers.ValidationError(
                {"start_date": "Unavailable periods must start today or later."}
            )
        return attrs
