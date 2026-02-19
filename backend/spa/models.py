from django.db import models


class Spa(models.Model):
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    logo_url = models.URLField(blank=True)
    hero_image_url = models.URLField(blank=True)
    gallery_urls = models.JSONField(default=list, blank=True)

    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=50, blank=True)
    address = models.CharField(max_length=255, blank=True)
    city = models.CharField(max_length=120, blank=True)
    country = models.CharField(max_length=120, blank=True)

    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)

    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self) -> str:
        return self.name


class Service(models.Model):
    spa = models.ForeignKey(Spa, on_delete=models.CASCADE, related_name="services")
    name = models.CharField(max_length=200)
    category = models.CharField(max_length=120, blank=True)
    duration_minutes = models.PositiveIntegerField()
    price_cents = models.PositiveIntegerField()
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self) -> str:
        return f"{self.name} ({self.spa_id})"


class WorkingHour(models.Model):
    spa = models.ForeignKey(Spa, on_delete=models.CASCADE, related_name="working_hours")
    day_of_week = models.PositiveSmallIntegerField()  # 0=Mon ... 6=Sun
    opens_at = models.TimeField(null=True, blank=True)
    closes_at = models.TimeField(null=True, blank=True)
    is_closed = models.BooleanField(default=False)

    class Meta:
        unique_together = ("spa", "day_of_week")

    def __str__(self) -> str:
        return f"{self.spa_id} day={self.day_of_week}"


class Closure(models.Model):
    spa = models.ForeignKey(Spa, on_delete=models.CASCADE, related_name="closures")
    date = models.DateField()
    start_time = models.TimeField(null=True, blank=True)
    end_time = models.TimeField(null=True, blank=True)
    reason = models.CharField(max_length=255, blank=True)

    class Meta:
        unique_together = ("spa", "date", "start_time", "end_time")


class BookingRule(models.Model):
    spa = models.OneToOneField(Spa, on_delete=models.CASCADE, related_name="booking_rule")
    cancellation_cutoff_hours = models.PositiveIntegerField(default=24)
    max_advance_days = models.PositiveIntegerField(default=60)
    buffer_minutes = models.PositiveIntegerField(default=10)

    def __str__(self) -> str:
        return f"Rules({self.spa_id})"
