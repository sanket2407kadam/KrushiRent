from rest_framework import serializers

from reviews.models import Review


class ReviewSerializer(serializers.ModelSerializer):
    author_name = serializers.SerializerMethodField()
    equipment_slug = serializers.CharField(
        source="booking.equipment.slug", read_only=True
    )

    class Meta:
        model = Review
        fields = (
            "id",
            "booking",
            "equipment_slug",
            "author_name",
            "rating",
            "comment",
            "created_at",
        )
        read_only_fields = ("id", "equipment_slug", "author_name", "created_at")

    def get_author_name(self, obj):
        return obj.author.get_full_name() or "Farmer"
