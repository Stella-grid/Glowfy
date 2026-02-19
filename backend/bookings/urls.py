from django.urls import path

from .views import (
    ClientBookingCancelView,
    ClientBookingListCreateView,
    ClientBookingRescheduleView,
    OwnerAppointmentsView,
    PublicAvailabilityView,
)

urlpatterns = [
    path("availability/", PublicAvailabilityView.as_view(), name="availability"),
    path("bookings/", ClientBookingListCreateView.as_view(), name="client_bookings"),
    path("bookings/<int:pk>/cancel/", ClientBookingCancelView.as_view(), name="client_booking_cancel"),
    path("bookings/<int:pk>/reschedule/", ClientBookingRescheduleView.as_view(), name="client_booking_reschedule"),
    path("owner/appointments/", OwnerAppointmentsView.as_view(), name="owner_appointments"),
]
