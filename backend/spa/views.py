from rest_framework import generics, permissions

from accounts.permissions import IsOwnerOrAdmin

from .models import Closure, Service, WorkingHour
from .serializers import (
    BookingRuleSerializer,
    ClosureSerializer,
    ServiceSerializer,
    SpaSerializer,
    WorkingHourSerializer,
)
from .utils import get_active_spa


class PublicSpaView(generics.RetrieveAPIView):
    serializer_class = SpaSerializer
    permission_classes = [permissions.AllowAny]

    def get_object(self):
        return get_active_spa()


class OwnerSpaSettingsView(generics.RetrieveUpdateAPIView):
    serializer_class = SpaSerializer
    permission_classes = [IsOwnerOrAdmin]

    def get_object(self):
        return get_active_spa()


class PublicServiceListView(generics.ListAPIView):
    serializer_class = ServiceSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        spa = get_active_spa()
        return Service.objects.filter(spa=spa, is_active=True).order_by("category", "name")


class OwnerServiceListCreateView(generics.ListCreateAPIView):
    serializer_class = ServiceSerializer
    permission_classes = [IsOwnerOrAdmin]

    def get_queryset(self):
        return Service.objects.filter(spa=get_active_spa()).order_by("category", "name")

    def perform_create(self, serializer):
        serializer.save(spa=get_active_spa())


class OwnerServiceDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ServiceSerializer
    permission_classes = [IsOwnerOrAdmin]

    def get_queryset(self):
        return Service.objects.filter(spa=get_active_spa())


class OwnerWorkingHoursView(generics.ListCreateAPIView):
    serializer_class = WorkingHourSerializer
    permission_classes = [IsOwnerOrAdmin]

    def get_queryset(self):
        return WorkingHour.objects.filter(spa=get_active_spa()).order_by("day_of_week")

    def perform_create(self, serializer):
        serializer.save(spa=get_active_spa())


class OwnerWorkingHourDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = WorkingHourSerializer
    permission_classes = [IsOwnerOrAdmin]

    def get_queryset(self):
        return WorkingHour.objects.filter(spa=get_active_spa())


class OwnerClosuresView(generics.ListCreateAPIView):
    serializer_class = ClosureSerializer
    permission_classes = [IsOwnerOrAdmin]

    def get_queryset(self):
        return Closure.objects.filter(spa=get_active_spa()).order_by("-date")

    def perform_create(self, serializer):
        serializer.save(spa=get_active_spa())


class OwnerClosureDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ClosureSerializer
    permission_classes = [IsOwnerOrAdmin]

    def get_queryset(self):
        return Closure.objects.filter(spa=get_active_spa())


class OwnerBookingRulesView(generics.RetrieveUpdateAPIView):
    serializer_class = BookingRuleSerializer
    permission_classes = [IsOwnerOrAdmin]

    def get_object(self):
        spa = get_active_spa()
        return spa.booking_rule
