from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    class Role(models.TextChoices):
        CLIENT = "client", "Client"
        OWNER = "owner", "Spa Owner"
        ADMIN = "admin", "Admin"

    role = models.CharField(max_length=20, choices=Role.choices, default=Role.CLIENT)

    def is_owner(self) -> bool:
        return self.role == self.Role.OWNER

    def is_admin(self) -> bool:
        return self.role == self.Role.ADMIN or self.is_superuser
