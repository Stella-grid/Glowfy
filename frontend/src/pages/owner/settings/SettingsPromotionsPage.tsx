import { useEffect, useState } from 'react'
import { Button } from '../../../components/Button'
import { Card } from '../../../components/Card'
import { Input } from '../../../components/Input'
import { apiRequest } from '../../../lib/api'

type Promotion = {
  id: number
  title: string
  description: string
  discount_percent: number | null
  discount_amount_cents: number | null
  starts_on: string
  ends_on: string
  conditions: Record<string, any>
  is_featured: boolean
  is_active: boolean
}

export function SettingsPromotionsPage() {
  const [promos, setPromos] = useState<Promotion[]>([])
  const [error, setError] = useState<string | null>(null)

  const [draft, setDraft] = useState({
    title: '',
    description: '',
    discount_percent: 10,
    starts_on: new Date().toISOString().slice(0, 10),
    ends_on: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    is_featured: false,
    is_active: true
  })

  useEffect(() => {
    apiRequest<Promotion[]>('/owner/settings/promotions/', 'GET')
      .then(setPromos)
      .catch((e: any) => setError(e?.message ?? 'Failed to load promotions'))
  }, [])

  async function create() {
    setError(null)
    try {
      const created = await apiRequest<Promotion>('/owner/settings/promotions/', 'POST', {
        ...draft,
        discount_percent: Number(draft.discount_percent),
        discount_amount_cents: null,
        conditions: {}
      })
      setPromos((prev) => [created, ...prev])
      setDraft({ ...draft, title: '', description: '' })
    } catch (e: any) {
      setError(e?.message ?? 'Create failed')
    }
  }

  async function toggle(p: Promotion) {
    const updated = await apiRequest<Promotion>(`/owner/settings/promotions/${p.id}/`, 'PATCH', {
      is_active: !p.is_active
    })
    setPromos((prev) => prev.map((x) => (x.id === p.id ? updated : x)))
  }

  return (
    <div className="grid gap-6">
      <Card>
        <div className="text-sm font-medium">Promotions & offers</div>
        <div className="mt-1 text-xs text-slate-500 dark:text-white/60">Create discounts and highlight featured services.</div>
        {error ? <div className="mt-4 text-sm text-red-600 dark:text-red-400">{error}</div> : null}

        <div className="mt-5 grid gap-3 md:grid-cols-4">
          <div className="md:col-span-2 grid gap-1">
            <label className="text-xs text-slate-600 dark:text-white/70">Title</label>
            <Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
          </div>
          <div className="grid gap-1">
            <label className="text-xs text-slate-600 dark:text-white/70">Discount %</label>
            <Input
              type="number"
              value={draft.discount_percent}
              onChange={(e) => setDraft({ ...draft, discount_percent: Number(e.target.value) })}
            />
          </div>
          <div className="grid gap-1">
            <label className="text-xs text-slate-600 dark:text-white/70">Featured</label>
            <button
              type="button"
              onClick={() => setDraft({ ...draft, is_featured: !draft.is_featured })}
              className={`rounded-xl px-3 py-2 text-sm ${
                draft.is_featured
                  ? 'bg-glow-100 text-glow-900 dark:bg-glow-900/20 dark:text-glow-100'
                  : 'bg-slate-200 text-slate-700 dark:bg-white/10 dark:text-white/70'
              }`}
            >
              {draft.is_featured ? 'Yes' : 'No'}
            </button>
          </div>

          <div className="md:col-span-4 grid gap-1">
            <label className="text-xs text-slate-600 dark:text-white/70">Description</label>
            <textarea
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              className="min-h-24 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-glow-500 focus:ring-4 focus:ring-glow-200 dark:border-white/10 dark:bg-slate-950"
            />
          </div>

          <div className="grid gap-1">
            <label className="text-xs text-slate-600 dark:text-white/70">Starts</label>
            <Input type="date" value={draft.starts_on} onChange={(e) => setDraft({ ...draft, starts_on: e.target.value })} />
          </div>
          <div className="grid gap-1">
            <label className="text-xs text-slate-600 dark:text-white/70">Ends</label>
            <Input type="date" value={draft.ends_on} onChange={(e) => setDraft({ ...draft, ends_on: e.target.value })} />
          </div>

          <div className="md:col-span-2 flex items-end justify-end">
            <Button onClick={create} disabled={!draft.title}>Create promotion</Button>
          </div>
        </div>

        <div className="mt-6 grid gap-2">
          {promos.map((p) => (
            <div
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-black/10 bg-white/60 px-4 py-3 dark:border-white/10 dark:bg-slate-950/40"
            >
              <div>
                <div className="text-sm font-medium">{p.title}</div>
                <div className="text-xs text-slate-500 dark:text-white/60">
                  {p.discount_percent ? `${p.discount_percent}%` : ''} • {p.starts_on} → {p.ends_on}
                </div>
              </div>
              <button
                onClick={() => toggle(p)}
                className={`rounded-full px-3 py-2 text-xs font-medium transition ${
                  p.is_active
                    ? 'bg-glow-100 text-glow-900 dark:bg-glow-900/20 dark:text-glow-100'
                    : 'bg-slate-200 text-slate-700 dark:bg-white/10 dark:text-white/70'
                }`}
              >
                {p.is_active ? 'Active' : 'Disabled'}
              </button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
