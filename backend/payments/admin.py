from django.contrib import admin

from payments.models import Payment


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ("booking", "amount", "currency", "status", "provider_payment_id")
    list_filter = ("status", "currency")
    search_fields = ("provider_order_id", "provider_payment_id", "booking__farmer__email")
    readonly_fields = [field.name for field in Payment._meta.fields]
