from django.contrib import admin

from bookings.models import Booking


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ("id", "equipment", "farmer", "start_date", "end_date", "status", "total_price")
    list_filter = ("status", "start_date")
    search_fields = ("farmer__email", "equipment__title")
    readonly_fields = (
        "farmer",
        "equipment",
        "start_date",
        "end_date",
        "total_days",
        "daily_rate",
        "total_price",
        "created_at",
        "updated_at",
    )
