from rest_framework import serializers

from .models import BookingRule, Closure, Service, Spa, WorkingHour


class SpaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Spa
        fields = (
            "id",
            "name",
            "description",
            "logo_url",
            "hero_image_url",
            "gallery_urls",
            "email",
            "phone",
            "address",
            "city",
            "country",
            "latitude",
            "longitude",
        )


class ServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = ("id", "name", "category", "duration_minutes", "price_cents", "is_active")


class WorkingHourSerializer(serializers.ModelSerializer):
    class Meta:
        model = WorkingHour
        fields = ("id", "day_of_week", "opens_at", "closes_at", "is_closed")


class ClosureSerializer(serializers.ModelSerializer):
    class Meta:
        model = Closure
        fields = ("id", "date", "start_time", "end_time", "reason")


class BookingRuleSerializer(serializers.ModelSerializer):
    class Meta:
        model = BookingRule
        fields = ("cancellation_cutoff_hours", "max_advance_days", "buffer_minutes")
