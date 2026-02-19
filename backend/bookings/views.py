from datetime import timedelta

from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsOwnerOrAdmin
from spa.utils import get_active_spa

from .models import Booking
from .serializers import AvailabilityQuerySerializer, BookingSerializer, RescheduleSerializer
from .services import generate_slots, has_conflict


class PublicAvailabilityView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        ser = AvailabilityQuerySerializer(data=request.query_params)
        ser.is_valid(raise_exception=True)
        d = ser.validated_data["date"]
        service_ids = ser.validated_data["service_ids"]

        slots = generate_slots(d, service_ids)
        return Response(
            {
                "date": str(d),
                "slots": [
                    {"start_at": s.start_at.isoformat(), "end_at": s.end_at.isoformat()} for s in slots
                ],
            }
        )


class ClientBookingListCreateView(generics.ListCreateAPIView):
    serializer_class = BookingSerializer

    def get_queryset(self):
        spa = get_active_spa()
        return Booking.objects.filter(spa=spa, client=self.request.user).order_by("-start_at")


class ClientBookingCancelView(APIView):
    def post(self, request, pk: int):
        spa = get_active_spa()
        booking = get_object_or_404(Booking, spa=spa, pk=pk, client=request.user)

        rules = spa.booking_rule
        if booking.start_at - timezone.now() < timedelta(hours=rules.cancellation_cutoff_hours):
            return Response(
                {"detail": "Cancellation window has passed"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        booking.status = Booking.Status.CANCELLED
        booking.save(update_fields=["status", "updated_at"])
        return Response({"status": booking.status})


class ClientBookingRescheduleView(APIView):
    def post(self, request, pk: int):
        spa = get_active_spa()
        booking = get_object_or_404(Booking, spa=spa, pk=pk, client=request.user)
        if booking.status != Booking.Status.BOOKED:
            return Response({"detail": "Only booked appointments can be rescheduled"}, status=400)

        ser = RescheduleSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        start_at = ser.validated_data["start_at"]
        if timezone.is_naive(start_at):
            start_at = timezone.make_aware(start_at)

        total_minutes = sum(i.duration_minutes for i in booking.items.all())
        end_at = start_at + timedelta(minutes=total_minutes)

        if has_conflict(start_at, end_at):
            return Response({"detail": "This time conflicts with an existing booking"}, status=400)

        booking.start_at = start_at
        booking.end_at = end_at
        booking.save(update_fields=["start_at", "end_at", "updated_at"])
        return Response(BookingSerializer(booking).data)


class OwnerAppointmentsView(generics.ListAPIView):
    serializer_class = BookingSerializer
    permission_classes = [IsOwnerOrAdmin]

    def get_queryset(self):
        spa = get_active_spa()
        return Booking.objects.filter(spa=spa).order_by("-start_at")
