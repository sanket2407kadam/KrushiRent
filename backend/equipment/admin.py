from django.contrib import admin, messages

from auditlog.models import AuditLog
from equipment.models import (
    Equipment,
    EquipmentAvailability,
    EquipmentCategory,
    EquipmentImage,
)


class EquipmentImageInline(admin.TabularInline):
    model = EquipmentImage
    extra = 0


@admin.action(description="Approve selected equipment listings")
def approve_listings(modeladmin, request, queryset):
    count = queryset.update(status=Equipment.Status.ACTIVE)
    AuditLog.objects.create(
        actor=request.user,
        action="equipment.bulk_approved",
        object_type="equipment",
        object_id="multiple",
        details={"count": count},
    )
    modeladmin.message_user(request, f"{count} listing(s) approved.", messages.SUCCESS)


@admin.action(description="Suspend selected equipment listings")
def suspend_listings(modeladmin, request, queryset):
    count = queryset.update(status=Equipment.Status.SUSPENDED)
    AuditLog.objects.create(
        actor=request.user,
        action="equipment.bulk_suspended",
        object_type="equipment",
        object_id="multiple",
        details={"count": count},
    )
    modeladmin.message_user(request, f"{count} listing(s) suspended.", messages.SUCCESS)


@admin.register(Equipment)
class EquipmentAdmin(admin.ModelAdmin):
    list_display = ("title", "owner", "category", "city", "price_per_day", "status")
    list_filter = ("status", "category", "state")
    search_fields = ("title", "owner__email", "city", "state")
    readonly_fields = ("slug", "created_at", "updated_at")
    inlines = [EquipmentImageInline]
    actions = [approve_listings, suspend_listings]

    def save_model(self, request, obj, form, change):
        previous_status = None
        if change:
            previous_status = Equipment.objects.get(pk=obj.pk).status
        super().save_model(request, obj, form, change)
        if previous_status is not None and previous_status != obj.status:
            AuditLog.objects.create(
                actor=request.user,
                action=f"equipment.status_changed.{obj.status}",
                object_type="equipment",
                object_id=str(obj.pk),
                details={"previous_status": previous_status},
            )


@admin.register(EquipmentCategory)
class EquipmentCategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "is_active", "sort_order")
    list_editable = ("is_active", "sort_order")
    prepopulated_fields = {"slug": ("name",)}


admin.site.register(EquipmentAvailability)
