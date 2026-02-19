import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../components/Button'
import { Card } from '../components/Card'
import { Input } from '../components/Input'
import { register } from '../lib/auth'

export function RegisterPage() {
  const navigate = useNavigate()
  const [role, setRole] = useState<'client' | 'owner'>('client')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await register({
        username,
        email: email || undefined,
        password,
        first_name: firstName || undefined,
        last_name: lastName || undefined,
        role
      })
      navigate('/login')
    } catch (err: any) {
      setError(err?.message ?? 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <Card className="p-6">
        <div className="text-sm font-medium">Create your account</div>
        <div className="mt-1 text-xs text-slate-500 dark:text-white/60">Choose client or spa owner.</div>
        <form onSubmit={onSubmit} className="mt-5 grid gap-3">
          <div className="grid gap-1">
            <label className="text-xs text-slate-600 dark:text-white/70">Role</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole('client')}
                className={`rounded-xl border px-3 py-2 text-sm transition ${
                  role === 'client'
                    ? 'border-glow-500 bg-glow-50 dark:bg-glow-900/20'
                    : 'border-black/10 bg-white/70 dark:border-white/10 dark:bg-slate-950/50'
                }`}
              >
                Client
              </button>
              <button
                type="button"
                onClick={() => setRole('owner')}
                className={`rounded-xl border px-3 py-2 text-sm transition ${
                  role === 'owner'
                    ? 'border-glow-500 bg-glow-50 dark:bg-glow-900/20'
                    : 'border-black/10 bg-white/70 dark:border-white/10 dark:bg-slate-950/50'
                }`}
              >
                Spa owner
              </button>
            </div>
          </div>

          <div className="grid gap-1">
            <label className="text-xs text-slate-600 dark:text-white/70">Username</label>
            <Input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" />
          </div>
          <div className="grid gap-1">
            <label className="text-xs text-slate-600 dark:text-white/70">Email (optional)</label>
            <Input value={email} onChange={(e) => setEmail(e.target.value)} type="email" autoComplete="email" />
          </div>
          <div className="grid gap-1">
            <label className="text-xs text-slate-600 dark:text-white/70">Password</label>
            <Input value={password} onChange={(e) => setPassword(e.target.value)} type="password" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="grid gap-1">
              <label className="text-xs text-slate-600 dark:text-white/70">First name</label>
              <Input value={firstName} onChange={(e) => setFirstName(e.target.value)} />
            </div>
            <div className="grid gap-1">
              <label className="text-xs text-slate-600 dark:text-white/70">Last name</label>
              <Input value={lastName} onChange={(e) => setLastName(e.target.value)} />
            </div>
          </div>

          {error ? <div className="text-sm text-red-600 dark:text-red-400">{error}</div> : null}
          <Button disabled={loading}>{loading ? 'Creating…' : 'Create account'}</Button>
        </form>
        <div className="mt-4 text-xs text-slate-500 dark:text-white/60">
          Already have an account?{' '}
          <Link to="/login" className="text-glow-700 dark:text-glow-300">
            Sign in
          </Link>
        </div>
      </Card>
    </div>
  )
}
