from django.urls import path

from .views import (
    OwnerBookingRulesView,
    OwnerClosureDetailView,
    OwnerClosuresView,
    OwnerServiceDetailView,
    OwnerServiceListCreateView,
    OwnerSpaSettingsView,
    OwnerWorkingHourDetailView,
    OwnerWorkingHoursView,
    PublicServiceListView,
    PublicSpaView,
)

urlpatterns = [
    path("spa/public/", PublicSpaView.as_view(), name="spa_public"),
    path("services/", PublicServiceListView.as_view(), name="services_public"),
    path("owner/settings/spa/", OwnerSpaSettingsView.as_view(), name="owner_spa_settings"),
    path("owner/settings/services/", OwnerServiceListCreateView.as_view(), name="owner_services"),
    path("owner/settings/services/<int:pk>/", OwnerServiceDetailView.as_view(), name="owner_service_detail"),
    path("owner/settings/working-hours/", OwnerWorkingHoursView.as_view(), name="owner_working_hours"),
    path("owner/settings/working-hours/<int:pk>/", OwnerWorkingHourDetailView.as_view(), name="owner_working_hour_detail"),
    path("owner/settings/closures/", OwnerClosuresView.as_view(), name="owner_closures"),
    path("owner/settings/closures/<int:pk>/", OwnerClosureDetailView.as_view(), name="owner_closure_detail"),
    path("owner/settings/booking-rules/", OwnerBookingRulesView.as_view(), name="owner_booking_rules"),
]
