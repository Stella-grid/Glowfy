import { Link } from 'react-router-dom'
import { Card } from '../../components/Card'

export function OwnerDashboardPage() {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <div className="text-sm font-medium">Owner dashboard</div>
        <div className="mt-2 text-sm text-slate-600 dark:text-white/70">
          Use the Settings / Parameters area to manage your spa without developer assistance.
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <Link
            to="/owner/settings/spa"
            className="rounded-xl border border-black/10 bg-white/60 px-4 py-3 text-sm hover:bg-white dark:border-white/10 dark:bg-slate-950/40 dark:hover:bg-slate-950/70"
          >
            Spa information
          </Link>
          <Link
            to="/owner/settings/services"
            className="rounded-xl border border-black/10 bg-white/60 px-4 py-3 text-sm hover:bg-white dark:border-white/10 dark:bg-slate-950/40 dark:hover:bg-slate-950/70"
          >
            Services management
          </Link>
          <Link
            to="/owner/settings/availability"
            className="rounded-xl border border-black/10 bg-white/60 px-4 py-3 text-sm hover:bg-white dark:border-white/10 dark:bg-slate-950/40 dark:hover:bg-slate-950/70"
          >
            Working hours & closures
          </Link>
          <Link
            to="/owner/settings/promotions"
            className="rounded-xl border border-black/10 bg-white/60 px-4 py-3 text-sm hover:bg-white dark:border-white/10 dark:bg-slate-950/40 dark:hover:bg-slate-950/70"
          >
            Promotions
          </Link>
        </div>
      </Card>

      <Card>
        <div className="text-sm font-medium">Next</div>
        <div className="mt-2 text-sm text-slate-600 dark:text-white/70">
          Appointments list is available via <span className="font-mono text-xs">/api/owner/appointments/</span>. I’ll wire
          a full calendar view next.
        </div>
      </Card>
    </div>
  )
}
