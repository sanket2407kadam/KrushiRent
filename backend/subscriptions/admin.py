from django.contrib import admin

from subscriptions.models import Subscription


@admin.register(Subscription)
class SubscriptionAdmin(admin.ModelAdmin):
    list_display = ("user", "plan_code", "status", "starts_at", "ends_at")
    list_filter = ("status", "plan_code")
    search_fields = ("user__email", "plan_code")
