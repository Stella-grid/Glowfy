import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { TopNav } from './components/TopNav'
import type { Me } from './lib/auth'
import { getMe } from './lib/auth'

import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { ClientBookingPage } from './pages/ClientBookingPage'
import { OwnerDashboardPage } from './pages/owner/OwnerDashboardPage'
import { SettingsSpaPage } from './pages/owner/settings/SettingsSpaPage'
import { SettingsServicesPage } from './pages/owner/settings/SettingsServicesPage'
import { SettingsAvailabilityPage } from './pages/owner/settings/SettingsAvailabilityPage'
import { SettingsPromotionsPage } from './pages/owner/settings/SettingsPromotionsPage'

function RequireAuth({ me, children }: { me: Me | null; children: React.ReactNode }) {
  if (!me) return <Navigate to="/login" replace />
  return <>{children}</>
}

function RequireOwner({ me, children }: { me: Me | null; children: React.ReactNode }) {
  if (!me) return <Navigate to="/login" replace />
  if (me.role !== 'owner' && me.role !== 'admin') return <Navigate to="/" replace />
  return <>{children}</>
}

export default function App() {
  const [me, setMe] = useState<Me | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('glowfy_access_token')
    if (!token) {
      setReady(true)
      return
    }
    getMe()
      .then(setMe)
      .catch(() => setMe(null))
      .finally(() => setReady(true))
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-b from-sand-50 to-white text-slate-900 dark:from-slate-950 dark:to-slate-950 dark:text-white">
      <TopNav authed={Boolean(me)} />
      <main className="mx-auto max-w-6xl px-4 py-8">
        {!ready ? (
          <div className="text-sm text-slate-500 dark:text-white/60">Loading…</div>
        ) : (
          <Routes>
            <Route path="/" element={<HomePage me={me} />} />
            <Route path="/login" element={<LoginPage onAuthed={setMe} />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/book"
              element={
                <RequireAuth me={me}>
                  <ClientBookingPage />
                </RequireAuth>
              }
            />
            <Route
              path="/owner"
              element={
                <RequireOwner me={me}>
                  <OwnerDashboardPage />
                </RequireOwner>
              }
            />
            <Route
              path="/owner/settings/spa"
              element={
                <RequireOwner me={me}>
                  <SettingsSpaPage />
                </RequireOwner>
              }
            />
            <Route
              path="/owner/settings/services"
              element={
                <RequireOwner me={me}>
                  <SettingsServicesPage />
                </RequireOwner>
              }
            />
            <Route
              path="/owner/settings/availability"
              element={
                <RequireOwner me={me}>
                  <SettingsAvailabilityPage />
                </RequireOwner>
              }
            />
            <Route
              path="/owner/settings/promotions"
              element={
                <RequireOwner me={me}>
                  <SettingsPromotionsPage />
                </RequireOwner>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        )}
      </main>
    </div>
  )
}
