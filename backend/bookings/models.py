from django.conf import settings
from django.db import models

from spa.models import Service, Spa


class Booking(models.Model):
    class Status(models.TextChoices):
        BOOKED = "booked", "Booked"
        CANCELLED = "cancelled", "Cancelled"

    spa = models.ForeignKey(Spa, on_delete=models.CASCADE, related_name="bookings")
    client = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="bookings")

    start_at = models.DateTimeField()
    end_at = models.DateTimeField()

    status = models.CharField(max_length=20, choices=Status.choices, default=Status.BOOKED)
    notes = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        indexes = [
            models.Index(fields=["spa", "start_at", "end_at"]),
            models.Index(fields=["client", "start_at"]),
        ]


class BookingItem(models.Model):
    booking = models.ForeignKey(Booking, on_delete=models.CASCADE, related_name="items")
    service = models.ForeignKey(Service, on_delete=models.PROTECT)

    service_name = models.CharField(max_length=200)
    duration_minutes = models.PositiveIntegerField()
    price_cents = models.PositiveIntegerField()

    def save(self, *args, **kwargs):
        if self.service_id and (not self.service_name or not self.duration_minutes or not self.price_cents):
            self.service_name = self.service.name
            self.duration_minutes = self.service.duration_minutes
            self.price_cents = self.service.price_cents
        super().save(*args, **kwargs)
