from rest_framework import serializers
from django.db import transaction

from equipment.models import Equipment, EquipmentCategory, EquipmentImage


class EquipmentCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = EquipmentCategory
        fields = ("id", "name", "slug", "description")


class EquipmentImageSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = EquipmentImage
        fields = ("id", "image_url", "alt_text", "sort_order")

    def get_image_url(self, obj):
        if not obj.image:
            return None
        url = obj.image.url
        request = self.context.get("request")
        return request.build_absolute_uri(url) if request and url.startswith("/") else url


class EquipmentSerializer(serializers.ModelSerializer):
    category = EquipmentCategorySerializer(read_only=True)
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=EquipmentCategory.objects.filter(is_active=True),
        source="category",
        write_only=True,
    )
    owner_name = serializers.SerializerMethodField()
    images = EquipmentImageSerializer(many=True, read_only=True)
    uploads = serializers.ListField(
        child=serializers.ImageField(),
        write_only=True,
        required=False,
        max_length=8,
    )
    average_rating = serializers.SerializerMethodField()
    review_count = serializers.SerializerMethodField()

    class Meta:
        model = Equipment
        fields = (
            "id",
            "title",
            "slug",
            "description",
            "brand",
            "model_name",
            "year",
            "price_per_day",
            "city",
            "state",
            "status",
            "category",
            "category_id",
            "owner_name",
            "images",
            "uploads",
            "average_rating",
            "review_count",
            "created_at",
        )
        read_only_fields = ("id", "slug", "status", "created_at")

    def validate_uploads(self, files):
        if len(files) > 8:
            raise serializers.ValidationError("Upload up to 8 equipment photos.")
        for image in files:
            if image.size > 8 * 1024 * 1024:
                raise serializers.ValidationError("Each image must be 8 MB or smaller.")
        return files

    def validate(self, attrs):
        if self.instance is None and not attrs.get("uploads"):
            raise serializers.ValidationError(
                {"uploads": "Add at least one real photo of this equipment."}
            )
        return attrs

    @transaction.atomic
    def create(self, validated_data):
        uploads = validated_data.pop("uploads", [])
        equipment = Equipment.objects.create(**validated_data)
        for index, image in enumerate(uploads):
            EquipmentImage.objects.create(
                equipment=equipment,
                image=image,
                alt_text=f"{equipment.title} photo {index + 1}",
                sort_order=index,
            )
        return equipment

    @transaction.atomic
    def update(self, instance, validated_data):
        uploads = validated_data.pop("uploads", [])
        for field, value in validated_data.items():
            setattr(instance, field, value)
        instance.status = Equipment.Status.PENDING
        instance.save()
        current_order = instance.images.count()
        for index, image in enumerate(uploads, start=current_order):
            EquipmentImage.objects.create(
                equipment=instance,
                image=image,
                alt_text=f"{instance.title} photo {index + 1}",
                sort_order=index,
            )
        return instance

    def get_owner_name(self, obj):
        return obj.owner.get_full_name() or obj.owner.email

    def get_average_rating(self, obj):
        value = getattr(obj, "review_average", None)
        return float(round(value, 1)) if value is not None else None

    def get_review_count(self, obj):
        return getattr(obj, "review_total", 0) or 0
