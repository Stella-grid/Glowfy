from rest_framework import serializers

from .models import Promotion


class PromotionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Promotion
        fields = (
            "id",
            "title",
            "description",
            "discount_percent",
            "discount_amount_cents",
            "starts_on",
            "ends_on",
            "conditions",
            "is_featured",
            "is_active",
        )
