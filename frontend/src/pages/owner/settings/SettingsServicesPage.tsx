import { useEffect, useState } from 'react'
import { Button } from '../../../components/Button'
import { Card } from '../../../components/Card'
import { Input } from '../../../components/Input'
import { apiRequest } from '../../../lib/api'

type Service = {
  id: number
  name: string
  category: string
  duration_minutes: number
  price_cents: number
  is_active: boolean
}

export function SettingsServicesPage() {
  const [services, setServices] = useState<Service[]>([])
  const [error, setError] = useState<string | null>(null)

  const [draft, setDraft] = useState({ name: '', category: '', duration_minutes: 60, price_cents: 8000 })

  useEffect(() => {
    apiRequest<Service[]>('/owner/settings/services/', 'GET')
      .then(setServices)
      .catch((e: any) => setError(e?.message ?? 'Failed to load services'))
  }, [])

  async function create() {
    setError(null)
    try {
      const created = await apiRequest<Service>('/owner/settings/services/', 'POST', draft)
      setServices((prev) => [...prev, created])
      setDraft({ name: '', category: '', duration_minutes: 60, price_cents: 8000 })
    } catch (e: any) {
      setError(e?.message ?? 'Create failed')
    }
  }

  async function toggleActive(s: Service) {
    const updated = await apiRequest<Service>(`/owner/settings/services/${s.id}/`, 'PATCH', { is_active: !s.is_active })
    setServices((prev) => prev.map((x) => (x.id === s.id ? updated : x)))
  }

  return (
    <div className="grid gap-6">
      <Card>
        <div className="text-sm font-medium">Services</div>
        <div className="mt-1 text-xs text-slate-500 dark:text-white/60">
          Add, edit, delete, or temporarily disable services.
        </div>
        {error ? <div className="mt-4 text-sm text-red-600 dark:text-red-400">{error}</div> : null}

        <div className="mt-5 grid gap-3 md:grid-cols-4">
          <div className="md:col-span-2 grid gap-1">
            <label className="text-xs text-slate-600 dark:text-white/70">Name</label>
            <Input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
          </div>
          <div className="grid gap-1">
            <label className="text-xs text-slate-600 dark:text-white/70">Duration (min)</label>
            <Input
              value={draft.duration_minutes}
              onChange={(e) => setDraft({ ...draft, duration_minutes: Number(e.target.value) })}
              type="number"
            />
          </div>
          <div className="grid gap-1">
            <label className="text-xs text-slate-600 dark:text-white/70">Price (cents)</label>
            <Input
              value={draft.price_cents}
              onChange={(e) => setDraft({ ...draft, price_cents: Number(e.target.value) })}
              type="number"
            />
          </div>
          <div className="md:col-span-2 grid gap-1">
            <label className="text-xs text-slate-600 dark:text-white/70">Category</label>
            <Input value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} />
          </div>
          <div className="md:col-span-2 flex items-end">
            <Button onClick={create} disabled={!draft.name}>Add service</Button>
          </div>
        </div>

        <div className="mt-6 grid gap-2">
          {services.map((s) => (
            <div
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-black/10 bg-white/60 px-4 py-3 dark:border-white/10 dark:bg-slate-950/40"
            >
              <div>
                <div className="text-sm font-medium">{s.name}</div>
                <div className="text-xs text-slate-500 dark:text-white/60">
                  {s.category || 'Service'} • {s.duration_minutes} min • {s.price_cents / 100}€
                </div>
              </div>
              <button
                onClick={() => toggleActive(s)}
                className={`rounded-full px-3 py-2 text-xs font-medium transition ${
                  s.is_active
                    ? 'bg-glow-100 text-glow-900 dark:bg-glow-900/20 dark:text-glow-100'
                    : 'bg-slate-200 text-slate-700 dark:bg-white/10 dark:text-white/70'
                }`}
              >
                {s.is_active ? 'Active' : 'Disabled'}
              </button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
