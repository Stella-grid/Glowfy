import { useEffect, useState } from 'react'
import { Card } from '../../../components/Card'
import { Button } from '../../../components/Button'
import { Input } from '../../../components/Input'
import { apiRequest } from '../../../lib/api'

type Spa = {
  id: number
  name: string
  description: string
  logo_url: string
  hero_image_url: string
  gallery_urls: string[]
  email: string
  phone: string
  address: string
  city: string
  country: string
  latitude: string | null
  longitude: string | null
}

export function SettingsSpaPage() {
  const [spa, setSpa] = useState<Spa | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    apiRequest<Spa>('/owner/settings/spa/', 'GET')
      .then(setSpa)
      .catch((e: any) => setError(e?.message ?? 'Failed to load spa settings'))
  }, [])

  async function save() {
    if (!spa) return
    setSaving(true)
    setError(null)
    try {
      const updated = await apiRequest<Spa>('/owner/settings/spa/', 'PATCH', spa)
      setSpa(updated)
    } catch (e: any) {
      setError(e?.message ?? 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  if (!spa) {
    return <div className="text-sm text-slate-500 dark:text-white/60">Loading…</div>
  }

  return (
    <div className="grid gap-6">
      <Card>
        <div className="text-sm font-medium">Spa information</div>
        <div className="mt-1 text-xs text-slate-500 dark:text-white/60">This powers your public spa profile.</div>

        {error ? <div className="mt-4 text-sm text-red-600 dark:text-red-400">{error}</div> : null}

        <div className="mt-5 grid gap-3 md:grid-cols-2">
          <div className="grid gap-1">
            <label className="text-xs text-slate-600 dark:text-white/70">Name</label>
            <Input value={spa.name} onChange={(e) => setSpa({ ...spa, name: e.target.value })} />
          </div>
          <div className="grid gap-1">
            <label className="text-xs text-slate-600 dark:text-white/70">Phone</label>
            <Input value={spa.phone} onChange={(e) => setSpa({ ...spa, phone: e.target.value })} />
          </div>
          <div className="md:col-span-2 grid gap-1">
            <label className="text-xs text-slate-600 dark:text-white/70">Description</label>
            <textarea
              value={spa.description}
              onChange={(e) => setSpa({ ...spa, description: e.target.value })}
              className="min-h-28 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-glow-500 focus:ring-4 focus:ring-glow-200 dark:border-white/10 dark:bg-slate-950"
            />
          </div>
          <div className="grid gap-1">
            <label className="text-xs text-slate-600 dark:text-white/70">Email</label>
            <Input value={spa.email} onChange={(e) => setSpa({ ...spa, email: e.target.value })} />
          </div>
          <div className="grid gap-1">
            <label className="text-xs text-slate-600 dark:text-white/70">Address</label>
            <Input value={spa.address} onChange={(e) => setSpa({ ...spa, address: e.target.value })} />
          </div>
          <div className="grid gap-1">
            <label className="text-xs text-slate-600 dark:text-white/70">City</label>
            <Input value={spa.city} onChange={(e) => setSpa({ ...spa, city: e.target.value })} />
          </div>
          <div className="grid gap-1">
            <label className="text-xs text-slate-600 dark:text-white/70">Country</label>
            <Input value={spa.country} onChange={(e) => setSpa({ ...spa, country: e.target.value })} />
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <Button disabled={saving} onClick={save}>
            {saving ? 'Saving…' : 'Save changes'}
          </Button>
        </div>
      </Card>
    </div>
  )
}
