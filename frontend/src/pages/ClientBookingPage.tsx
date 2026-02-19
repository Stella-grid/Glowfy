import { useEffect, useMemo, useState } from 'react'
import { Card } from '../components/Card'
import { Button } from '../components/Button'
import { apiRequest } from '../lib/api'

type Service = {
  id: number
  name: string
  category: string
  duration_minutes: number
  price_cents: number
  is_active: boolean
}

type Slot = { start_at: string; end_at: string }

type Booking = {
  id: number
  start_at: string
  end_at: string
  status: 'booked' | 'cancelled'
  notes: string
  items: { id: number; service_name: string; duration_minutes: number; price_cents: number }[]
}

function fmtMoney(cents: number) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'EUR' }).format(cents / 100)
}

export function ClientBookingPage() {
  const [services, setServices] = useState<Service[]>([])
  const [selected, setSelected] = useState<number[]>([])
  const [date, setDate] = useState<string>(() => new Date().toISOString().slice(0, 10))
  const [slots, setSlots] = useState<Slot[]>([])
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [bookings, setBookings] = useState<Booking[]>([])

  const total = useMemo(() => {
    const map = new Map(services.map((s) => [s.id, s]))
    return selected.reduce((acc, id) => acc + (map.get(id)?.price_cents ?? 0), 0)
  }, [selected, services])

  useEffect(() => {
    apiRequest<Service[]>('/services/', 'GET', undefined, { auth: false })
      .then(setServices)
      .catch((e: any) => setError(e?.message ?? 'Failed to load services'))

    apiRequest<Booking[]>('/bookings/', 'GET')
      .then(setBookings)
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (selected.length === 0) {
      setSlots([])
      return
    }

    setLoadingSlots(true)
    setError(null)
    const params = new URLSearchParams()
    params.set('date', date)
    selected.forEach((id) => params.append('service_ids', String(id)))

    apiRequest<{ slots: Slot[] }>(`/availability/?${params.toString()}`, 'GET', undefined, { auth: false })
      .then((d) => setSlots(d.slots))
      .catch((e: any) => setError(e?.message ?? 'Failed to load availability'))
      .finally(() => setLoadingSlots(false))
  }, [date, selected])

  async function createBooking(start_at: string) {
    setError(null)
    try {
      const booking = await apiRequest<Booking>('/bookings/', 'POST', {
        start_at,
        items: selected.map((id) => ({ service_id: id }))
      })
      setBookings((prev) => [booking, ...prev])
    } catch (e: any) {
      setError(e?.message ?? 'Booking failed')
    }
  }

  async function cancelBooking(id: number) {
    await apiRequest(`/bookings/${id}/cancel/`, 'POST')
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status: 'cancelled' } : b)))
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-1">
        <div className="text-sm font-medium">1) Choose services</div>
        <div className="mt-3 grid gap-2">
          {services.map((s) => {
            const on = selected.includes(s.id)
            return (
              <button
                key={s.id}
                onClick={() =>
                  setSelected((prev) => (on ? prev.filter((x) => x !== s.id) : [...prev, s.id]))
                }
                className={`w-full rounded-xl border px-4 py-3 text-left transition ${
                  on
                    ? 'border-glow-500 bg-glow-50 dark:bg-glow-900/20'
                    : 'border-black/10 bg-white/60 hover:bg-white dark:border-white/10 dark:bg-slate-950/40 dark:hover:bg-slate-950/70'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-medium">{s.name}</div>
                    <div className="text-xs text-slate-500 dark:text-white/60">
                      {s.category || 'Service'} • {s.duration_minutes} min
                    </div>
                  </div>
                  <div className="text-sm font-semibold">{fmtMoney(s.price_cents)}</div>
                </div>
              </button>
            )
          })}
        </div>
        <div className="mt-4 flex items-center justify-between text-sm">
          <div className="text-slate-600 dark:text-white/70">Total</div>
          <div className="font-semibold">{fmtMoney(total)}</div>
        </div>
      </Card>

      <Card className="lg:col-span-2">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-sm font-medium">2) Pick a time</div>
            <div className="mt-1 text-xs text-slate-500 dark:text-white/60">Availability updates in real-time.</div>
          </div>
          <div className="grid gap-1">
            <label className="text-xs text-slate-600 dark:text-white/70">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="rounded-xl border border-black/10 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-slate-950"
            />
          </div>
        </div>

        {error ? <div className="mt-4 text-sm text-red-600 dark:text-red-400">{error}</div> : null}

        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {loadingSlots ? (
            <div className="text-sm text-slate-500 dark:text-white/60">Loading slots…</div>
          ) : slots.length === 0 ? (
            <div className="text-sm text-slate-500 dark:text-white/60">
              Select services to see available times.
            </div>
          ) : (
            slots.slice(0, 18).map((s) => (
              <Button key={s.start_at} className="justify-between" onClick={() => createBooking(s.start_at)}>
                <span>{new Date(s.start_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                <span className="text-white/80">Book</span>
              </Button>
            ))
          )}
        </div>

        <div className="mt-8 border-t border-black/5 pt-6 dark:border-white/10">
          <div className="text-sm font-medium">Your appointments</div>
          <div className="mt-3 grid gap-2">
            {bookings.length === 0 ? (
              <div className="text-sm text-slate-500 dark:text-white/60">No bookings yet.</div>
            ) : (
              bookings.slice(0, 8).map((b) => (
                <div
                  key={b.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-black/10 bg-white/60 px-4 py-3 dark:border-white/10 dark:bg-slate-950/40"
                >
                  <div>
                    <div className="text-sm font-medium">
                      {new Date(b.start_at).toLocaleString([], {
                        weekday: 'short',
                        month: 'short',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-white/60">
                      {b.items.map((i) => i.service_name).join(' + ')}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div
                      className={`rounded-full px-2 py-1 text-xs ${
                        b.status === 'booked'
                          ? 'bg-glow-100 text-glow-900 dark:bg-glow-900/20 dark:text-glow-100'
                          : 'bg-slate-200 text-slate-700 dark:bg-white/10 dark:text-white/70'
                      }`}
                    >
                      {b.status}
                    </div>
                    {b.status === 'booked' ? (
                      <button
                        onClick={() => cancelBooking(b.id)}
                        className="rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-black/5 dark:text-white/80 dark:hover:bg-white/10"
                      >
                        Cancel
                      </button>
                    ) : null}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </Card>
    </div>
  )
}
