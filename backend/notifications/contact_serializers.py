from rest_framework import serializers

from notifications.models import ContactMessage


class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ("name", "email", "subject", "message")

    def validate_name(self, value):
        return value.strip()

    def validate_subject(self, value):
        return value.strip()

    def validate_message(self, value):
        return value.strip()
