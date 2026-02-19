from django.db.models.signals import post_migrate
from django.dispatch import receiver

from .utils import get_active_spa


@receiver(post_migrate)
def ensure_single_spa(sender, **kwargs):
    if sender.name == "spa":
        get_active_spa()
