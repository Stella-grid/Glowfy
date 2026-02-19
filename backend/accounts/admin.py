from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import User


@admin.register(User)
class GlowfyUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        (
            "Glowfy",
            {
                "fields": (
                    "role",
                )
            },
        ),
    )
    list_display = ("username", "email", "first_name", "last_name", "role", "is_staff", "is_active")
