from __future__ import annotations

from dataclasses import dataclass
from datetime import date, datetime, time, timedelta

from django.db.models import Q
from django.utils import timezone

from spa.models import Closure, Service, WorkingHour
from spa.utils import get_active_spa

from .models import Booking


@dataclass(frozen=True)
class Slot:
    start_at: datetime
    end_at: datetime


def _combine(d: date, t: time) -> datetime:
    dt = datetime.combine(d, t)
    return timezone.make_aware(dt) if timezone.is_naive(dt) else dt


def _overlaps(a_start: datetime, a_end: datetime, b_start: datetime, b_end: datetime) -> bool:
    return a_start < b_end and b_start < a_end


def get_total_duration_minutes(service_ids: list[int]) -> int:
    spa = get_active_spa()
    services = list(Service.objects.filter(spa=spa, id__in=service_ids, is_active=True))
    duration = sum(s.duration_minutes for s in services)
    if len(services) != len(set(service_ids)):
        raise ValueError("One or more services are invalid or inactive")
    return duration


def get_day_working_window(d: date) -> tuple[datetime, datetime] | None:
    spa = get_active_spa()
    wh = WorkingHour.objects.filter(spa=spa, day_of_week=d.weekday()).first()
    if not wh or wh.is_closed or not wh.opens_at or not wh.closes_at:
        return None
    return _combine(d, wh.opens_at), _combine(d, wh.closes_at)


def get_closures_for_day(d: date):
    spa = get_active_spa()
    return list(Closure.objects.filter(spa=spa, date=d))


def get_existing_bookings(d: date):
    spa = get_active_spa()
    start_day = timezone.make_aware(datetime.combine(d, time.min))
    end_day = timezone.make_aware(datetime.combine(d, time.max))
    return list(
        Booking.objects.filter(spa=spa, status=Booking.Status.BOOKED)
        .filter(start_at__lt=end_day, end_at__gt=start_day)
        .order_by("start_at")
    )


def generate_slots(d: date, service_ids: list[int], step_minutes: int = 15) -> list[Slot]:
    spa = get_active_spa()
    rules = spa.booking_rule
    total_minutes = get_total_duration_minutes(service_ids)
    total_minutes_with_buffer = total_minutes + rules.buffer_minutes

    window = get_day_working_window(d)
    if not window:
        return []

    day_start, day_end = window
    now = timezone.now()

    closures = get_closures_for_day(d)
    bookings = get_existing_bookings(d)

    slots: list[Slot] = []
    cursor = day_start
    while cursor + timedelta(minutes=total_minutes_with_buffer) <= day_end:
        if cursor < now:
            cursor += timedelta(minutes=step_minutes)
            continue

        slot_start = cursor
        slot_end = cursor + timedelta(minutes=total_minutes)

        blocked = False

        # closures
        for c in closures:
            c_start = _combine(d, c.start_time) if c.start_time else timezone.make_aware(datetime.combine(d, time.min))
            c_end = _combine(d, c.end_time) if c.end_time else timezone.make_aware(datetime.combine(d, time.max))
            if _overlaps(slot_start, slot_end, c_start, c_end):
                blocked = True
                break

        if not blocked:
            for b in bookings:
                padded_start = b.start_at - timedelta(minutes=rules.buffer_minutes)
                padded_end = b.end_at + timedelta(minutes=rules.buffer_minutes)
                if _overlaps(slot_start, slot_end, padded_start, padded_end):
                    blocked = True
                    break

        if not blocked:
            slots.append(Slot(start_at=slot_start, end_at=slot_end))

        cursor += timedelta(minutes=step_minutes)

    return slots


def has_conflict(start_at: datetime, end_at: datetime) -> bool:
    spa = get_active_spa()
    rules = spa.booking_rule
    padded_start = start_at - timedelta(minutes=rules.buffer_minutes)
    padded_end = end_at + timedelta(minutes=rules.buffer_minutes)

    qs = Booking.objects.filter(spa=spa, status=Booking.Status.BOOKED)
    return qs.filter(Q(start_at__lt=padded_end) & Q(end_at__gt=padded_start)).exists()
