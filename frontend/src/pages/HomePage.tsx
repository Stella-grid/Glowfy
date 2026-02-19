import { Link } from 'react-router-dom'
import { Card } from '../components/Card'
import { Button } from '../components/Button'
import type { Me } from '../lib/auth'

export function HomePage({ me }: { me: Me | null }) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card className="p-6">
        <div className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-white/60">Glowfy</div>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Premium spa booking, simplified.</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-white/70">
          Book appointments in seconds. Spa owners manage services, availability, promotions and booking rules in a calm,
          dashboard-style settings center.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link to="/book">
            <Button>Book an appointment</Button>
          </Link>
          <Link to="/owner">
            <Button className="bg-slate-900 hover:bg-slate-800 active:bg-slate-700">Owner dashboard</Button>
          </Link>
        </div>
        {me ? (
          <div className="mt-4 text-xs text-slate-500 dark:text-white/60">
            Signed in as <span className="font-medium">{me.username}</span> ({me.role})
          </div>
        ) : null}
      </Card>

      <Card className="p-6">
        <div className="text-sm font-medium">What you can manage (Settings / Parameters)</div>
        <div className="mt-3 grid gap-2 text-sm text-slate-600 dark:text-white/70">
          <div>Business info: name, description, contacts, location</div>
          <div>Services: duration, price, category, active toggle</div>
          <div>Working hours: days & opening times</div>
          <div>Closures: holidays & breaks</div>
          <div>Rules: cancellation cutoff, advance booking, buffer</div>
          <div>Promotions: discounts, conditions, featured offers</div>
        </div>
      </Card>
    </div>
  )
}
