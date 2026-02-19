import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { Input } from '../components/Input'
import type { Me } from '../lib/auth'
import { getMe, login } from '../lib/auth'

export function LoginPage({ onAuthed }: { onAuthed: (me: Me) => void }) {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await login(username, password)
      const me = await getMe()
      onAuthed(me)
      navigate(me.role === 'owner' || me.role === 'admin' ? '/owner' : '/book')
    } catch (err: any) {
      setError(err?.message ?? 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <Card className="p-6">
        <div className="text-sm font-medium">Welcome back</div>
        <div className="mt-1 text-xs text-slate-500 dark:text-white/60">Sign in to book or manage the spa.</div>
        <form onSubmit={onSubmit} className="mt-5 grid gap-3">
          <div className="grid gap-1">
            <label className="text-xs text-slate-600 dark:text-white/70">Username</label>
            <Input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" />
          </div>
          <div className="grid gap-1">
            <label className="text-xs text-slate-600 dark:text-white/70">Password</label>
            <Input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              autoComplete="current-password"
            />
          </div>
          {error ? <div className="text-sm text-red-600 dark:text-red-400">{error}</div> : null}
          <Button disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</Button>
        </form>
        <div className="mt-4 text-xs text-slate-500 dark:text-white/60">
          No account?{' '}
          <Link to="/register" className="text-glow-700 dark:text-glow-300">
            Create one
          </Link>
        </div>
      </Card>
    </div>
  )
}
