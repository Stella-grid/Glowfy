from datetime import timedelta

from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework import serializers

from spa.models import Service
from spa.utils import get_active_spa

from .models import Booking, BookingItem
from .services import get_total_duration_minutes, has_conflict

User = get_user_model()


class BookingItemSerializer(serializers.ModelSerializer):
    service_id = serializers.IntegerField(write_only=True)

    class Meta:
        model = BookingItem
        fields = (
            "id",
            "service_id",
            "service_name",
            "duration_minutes",
            "price_cents",
        )
        read_only_fields = ("id", "service_name", "duration_minutes", "price_cents")


class BookingSerializer(serializers.ModelSerializer):
    items = BookingItemSerializer(many=True)

    class Meta:
        model = Booking
        fields = ("id", "start_at", "end_at", "status", "notes", "items")
        read_only_fields = ("id", "end_at", "status")

    def validate(self, attrs):
        spa = get_active_spa()
        rules = spa.booking_rule

        start_at = attrs.get("start_at")
        if not start_at:
            raise serializers.ValidationError({"start_at": "This field is required"})
        if timezone.is_naive(start_at):
            start_at = timezone.make_aware(start_at)

        if start_at < timezone.now():
            raise serializers.ValidationError({"start_at": "Start time must be in the future"})

        items = self.initial_data.get("items", [])
        service_ids = [int(i.get("service_id")) for i in items]
        if not service_ids:
            raise serializers.ValidationError({"items": "Select at least one service"})

        total_minutes = get_total_duration_minutes(service_ids)
        end_at = start_at + timedelta(minutes=total_minutes)

        max_advance = timezone.now() + timedelta(days=rules.max_advance_days)
        if start_at > max_advance:
            raise serializers.ValidationError({"start_at": "Start time is beyond the maximum advance booking limit"})

        if has_conflict(start_at, end_at):
            raise serializers.ValidationError({"start_at": "This time conflicts with an existing booking"})

        attrs["start_at"] = start_at
        attrs["end_at"] = end_at
        return attrs

    def create(self, validated_data):
        spa = get_active_spa()
        items_data = validated_data.pop("items")
        booking = Booking.objects.create(
            spa=spa,
            client=self.context["request"].user,
            **validated_data,
        )

        services_by_id = {
            s.id: s for s in Service.objects.filter(spa=spa, id__in=[int(i["service_id"]) for i in items_data])
        }
        for item in items_data:
            s = services_by_id.get(int(item["service_id"]))
            if not s or not s.is_active:
                raise serializers.ValidationError({"items": "One or more services are invalid or inactive"})
            BookingItem.objects.create(
                booking=booking,
                service=s,
                service_name=s.name,
                duration_minutes=s.duration_minutes,
                price_cents=s.price_cents,
            )

        return booking


class RescheduleSerializer(serializers.Serializer):
    start_at = serializers.DateTimeField()


class AvailabilityQuerySerializer(serializers.Serializer):
    date = serializers.DateField()
    service_ids = serializers.ListField(child=serializers.IntegerField(), allow_empty=False)
