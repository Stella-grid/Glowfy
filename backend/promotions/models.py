from django.db import models

from spa.models import Spa


class Promotion(models.Model):
    spa = models.ForeignKey(Spa, on_delete=models.CASCADE, related_name="promotions")
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)

    discount_percent = models.PositiveIntegerField(null=True, blank=True)
    discount_amount_cents = models.PositiveIntegerField(null=True, blank=True)

    starts_on = models.DateField()
    ends_on = models.DateField()

    conditions = models.JSONField(default=dict, blank=True)
    is_featured = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self) -> str:
        return self.title
