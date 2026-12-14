from django.conf import settings
from django.db import models

from equipment.models import Equipment


class Booking(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Awaiting owner"
        CONFIRMED = "confirmed", "Confirmed"
        REJECTED = "rejected", "Rejected"
        CANCELLED = "cancelled", "Cancelled"
        COMPLETED = "completed", "Completed"

    farmer = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="bookings"
    )
    equipment = models.ForeignKey(
        Equipment, on_delete=models.PROTECT, related_name="bookings"
    )
    start_date = models.DateField()
    end_date = models.DateField()
    total_days = models.PositiveSmallIntegerField()
    daily_rate = models.DecimalField(max_digits=10, decimal_places=2)
    total_price = models.DecimalField(max_digits=12, decimal_places=2)
    status = models.CharField(
        max_length=12, choices=Status.choices, default=Status.PENDING, db_index=True
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ("-created_at",)
        indexes = [
            models.Index(fields=("farmer", "status")),
            models.Index(fields=("equipment", "start_date", "end_date", "status")),
        ]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(end_date__gte=models.F("start_date")),
                name="booking_end_after_start",
            ),
            models.CheckConstraint(
                condition=models.Q(total_days__gt=0),
                name="booking_days_positive",
            ),
            models.CheckConstraint(
                condition=models.Q(total_price__gt=0),
                name="booking_price_positive",
            ),
        ]

    def __str__(self):
        return f"{self.equipment.title} for {self.farmer.email}"
