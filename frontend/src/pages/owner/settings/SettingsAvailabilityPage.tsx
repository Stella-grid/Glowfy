import { useEffect, useState } from 'react'
import { Card } from '../../../components/Card'
import { Button } from '../../../components/Button'
import { Input } from '../../../components/Input'
import { apiRequest } from '../../../lib/api'

type WorkingHour = {
  id: number
  day_of_week: number
  opens_at: string | null
  closes_at: string | null
  is_closed: boolean
}

type Closure = {
  id: number
  date: string
  start_time: string | null
  end_time: string | null
  reason: string
}

type BookingRules = {
  cancellation_cutoff_hours: number
  max_advance_days: number
  buffer_minutes: number
}

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export function SettingsAvailabilityPage() {
  const [hours, setHours] = useState<WorkingHour[]>([])
  const [closures, setClosures] = useState<Closure[]>([])
  const [rules, setRules] = useState<BookingRules | null>(null)
  const [error, setError] = useState<string | null>(null)

  const [closureDraft, setClosureDraft] = useState({ date: '', start_time: '', end_time: '', reason: '' })

  useEffect(() => {
    Promise.all([
      apiRequest<WorkingHour[]>('/owner/settings/working-hours/', 'GET'),
      apiRequest<Closure[]>('/owner/settings/closures/', 'GET'),
      apiRequest<BookingRules>('/owner/settings/booking-rules/', 'GET')
    ])
      .then(([h, c, r]) => {
        setHours(h)
        setClosures(c)
        setRules(r)
      })
      .catch((e: any) => setError(e?.message ?? 'Failed to load availability settings'))
  }, [])

  async function saveHour(day_of_week: number, patch: Partial<WorkingHour>) {
    const existing = hours.find((h) => h.day_of_week === day_of_week)
    if (!existing) {
      const created = await apiRequest<WorkingHour>('/owner/settings/working-hours/', 'POST', {
        day_of_week,
        opens_at: patch.opens_at ?? null,
        closes_at: patch.closes_at ?? null,
        is_closed: patch.is_closed ?? false
      })
      setHours((prev) => [...prev, created].sort((a, b) => a.day_of_week - b.day_of_week))
      return
    }
    const updated = await apiRequest<WorkingHour>(`/owner/settings/working-hours/${existing.id}/`, 'PATCH', patch)
    setHours((prev) => prev.map((h) => (h.id === updated.id ? updated : h)))
  }

  async function saveRules() {
    if (!rules) return
    const updated = await apiRequest<BookingRules>('/owner/settings/booking-rules/', 'PATCH', rules)
    setRules(updated)
  }

  async function addClosure() {
    setError(null)
    try {
      const created = await apiRequest<Closure>('/owner/settings/closures/', 'POST', {
        ...closureDraft,
        start_time: closureDraft.start_time || null,
        end_time: closureDraft.end_time || null
      })
      setClosures((prev) => [created, ...prev])
      setClosureDraft({ date: '', start_time: '', end_time: '', reason: '' })
    } catch (e: any) {
      setError(e?.message ?? 'Failed to add closure')
    }
  }

  return (
    <div className="grid gap-6">
      {error ? <div className="text-sm text-red-600 dark:text-red-400">{error}</div> : null}

      <Card>
        <div className="text-sm font-medium">Working hours</div>
        <div className="mt-4 grid gap-3">
          {days.map((d, idx) => {
            const h = hours.find((x) => x.day_of_week === idx)
            const is_closed = h?.is_closed ?? false
            return (
              <div key={d} className="grid items-center gap-2 md:grid-cols-5">
                <div className="text-sm font-medium">{d}</div>
                <div className="md:col-span-2 flex items-center gap-2">
                  <Input
                    type="time"
                    value={h?.opens_at ?? ''}
                    disabled={is_closed}
                    onChange={(e) => saveHour(idx, { opens_at: e.target.value })}
                  />
                  <span className="text-xs text-slate-500 dark:text-white/60">to</span>
                  <Input
                    type="time"
                    value={h?.closes_at ?? ''}
                    disabled={is_closed}
                    onChange={(e) => saveHour(idx, { closes_at: e.target.value })}
                  />
                </div>
                <button
                  onClick={() => saveHour(idx, { is_closed: !is_closed })}
                  className={`rounded-xl px-3 py-2 text-xs font-medium transition ${
                    is_closed
                      ? 'bg-slate-200 text-slate-700 dark:bg-white/10 dark:text-white/70'
                      : 'bg-glow-100 text-glow-900 dark:bg-glow-900/20 dark:text-glow-100'
                  }`}
                >
                  {is_closed ? 'Closed' : 'Open'}
                </button>
              </div>
            )
          })}
        </div>
      </Card>

      <Card>
        <div className="text-sm font-medium">Booking rules</div>
        {rules ? (
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            <div className="grid gap-1">
              <label className="text-xs text-slate-600 dark:text-white/70">Cancellation cutoff (hours)</label>
              <Input
                type="number"
                value={rules.cancellation_cutoff_hours}
                onChange={(e) => setRules({ ...rules, cancellation_cutoff_hours: Number(e.target.value) })}
              />
            </div>
            <div className="grid gap-1">
              <label className="text-xs text-slate-600 dark:text-white/70">Max advance booking (days)</label>
              <Input
                type="number"
                value={rules.max_advance_days}
                onChange={(e) => setRules({ ...rules, max_advance_days: Number(e.target.value) })}
              />
            </div>
            <div className="grid gap-1">
              <label className="text-xs text-slate-600 dark:text-white/70">Buffer between appointments (min)</label>
              <Input
                type="number"
                value={rules.buffer_minutes}
                onChange={(e) => setRules({ ...rules, buffer_minutes: Number(e.target.value) })}
              />
            </div>
            <div className="md:col-span-3 flex justify-end">
              <Button onClick={saveRules}>Save rules</Button>
            </div>
          </div>
        ) : (
          <div className="mt-3 text-sm text-slate-500 dark:text-white/60">Loading…</div>
        )}
      </Card>

      <Card>
        <div className="text-sm font-medium">Closures (holidays / breaks)</div>
        <div className="mt-4 grid gap-3 md:grid-cols-4">
          <div className="grid gap-1">
            <label className="text-xs text-slate-600 dark:text-white/70">Date</label>
            <Input type="date" value={closureDraft.date} onChange={(e) => setClosureDraft({ ...closureDraft, date: e.target.value })} />
          </div>
          <div className="grid gap-1">
            <label className="text-xs text-slate-600 dark:text-white/70">Start (optional)</label>
            <Input type="time" value={closureDraft.start_time} onChange={(e) => setClosureDraft({ ...closureDraft, start_time: e.target.value })} />
          </div>
          <div className="grid gap-1">
            <label className="text-xs text-slate-600 dark:text-white/70">End (optional)</label>
            <Input type="time" value={closureDraft.end_time} onChange={(e) => setClosureDraft({ ...closureDraft, end_time: e.target.value })} />
          </div>
          <div className="grid gap-1">
            <label className="text-xs text-slate-600 dark:text-white/70">Reason</label>
            <Input value={closureDraft.reason} onChange={(e) => setClosureDraft({ ...closureDraft, reason: e.target.value })} />
          </div>
          <div className="md:col-span-4 flex justify-end">
            <Button onClick={addClosure} disabled={!closureDraft.date}>Add closure</Button>
          </div>
        </div>

        <div className="mt-6 grid gap-2">
          {closures.slice(0, 12).map((c) => (
            <div
              key={c.id}
              className="rounded-xl border border-black/10 bg-white/60 px-4 py-3 text-sm dark:border-white/10 dark:bg-slate-950/40"
            >
              <div className="font-medium">{c.date}</div>
              <div className="text-xs text-slate-500 dark:text-white/60">
                {(c.start_time && c.end_time ? `${c.start_time} - ${c.end_time}` : 'All day') + (c.reason ? ` • ${c.reason}` : '')}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
