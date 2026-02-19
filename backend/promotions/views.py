from django.utils import timezone
from rest_framework import generics, permissions

from accounts.permissions import IsOwnerOrAdmin
from spa.utils import get_active_spa

from .models import Promotion
from .serializers import PromotionSerializer


class PublicPromotionListView(generics.ListAPIView):
    serializer_class = PromotionSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        spa = get_active_spa()
        today = timezone.localdate()
        return Promotion.objects.filter(
            spa=spa,
            is_active=True,
            starts_on__lte=today,
            ends_on__gte=today,
        ).order_by("-is_featured", "-starts_on")


class OwnerPromotionListCreateView(generics.ListCreateAPIView):
    serializer_class = PromotionSerializer
    permission_classes = [IsOwnerOrAdmin]

    def get_queryset(self):
        return Promotion.objects.filter(spa=get_active_spa()).order_by("-starts_on")

    def perform_create(self, serializer):
        serializer.save(spa=get_active_spa())


class OwnerPromotionDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = PromotionSerializer
    permission_classes = [IsOwnerOrAdmin]

    def get_queryset(self):
        return Promotion.objects.filter(spa=get_active_spa())
