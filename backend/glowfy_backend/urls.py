from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("accounts.urls")),
    path("api/", include("spa.urls")),
    path("api/", include("bookings.urls")),
    path("api/", include("promotions.urls")),
]
