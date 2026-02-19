import { Moon, Sun } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from './Button'
import { logout } from '../lib/auth'

export function TopNav({ authed }: { authed: boolean }) {
  const navigate = useNavigate()

  function toggleTheme() {
    const root = document.documentElement
    root.classList.toggle('dark')
    localStorage.setItem('glowfy_theme', root.classList.contains('dark') ? 'dark' : 'light')
  }

  const isDark = document.documentElement.classList.contains('dark')

  return (
    <div className="sticky top-0 z-20 border-b border-black/5 bg-white/70 backdrop-blur dark:border-white/10 dark:bg-slate-950/60">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="font-semibold tracking-tight text-slate-900 dark:text-white">
          Glowfy
        </Link>
        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-black/5 dark:text-white/80 dark:hover:bg-white/10"
          >
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
            <span className="hidden sm:inline">Theme</span>
          </button>
          {authed ? (
            <Button
              className="bg-slate-900 hover:bg-slate-800 active:bg-slate-700"
              onClick={() => {
                logout()
                navigate('/login')
              }}
            >
              Logout
            </Button>
          ) : (
            <Button onClick={() => navigate('/login')}>Login</Button>
          )}
        </div>
      </div>
    </div>
  )
}
