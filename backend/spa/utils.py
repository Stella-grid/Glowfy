from .models import BookingRule, Spa


def get_active_spa() -> Spa:
    spa = Spa.objects.filter(is_active=True).order_by("id").first()
    if not spa:
        spa = Spa.objects.create(name="Glowfy Spa", description="")
    BookingRule.objects.get_or_create(spa=spa)
    return spa
