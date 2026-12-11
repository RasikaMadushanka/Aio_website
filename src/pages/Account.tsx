import { ArrowRight, LogOut, Package } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AuthPanel, type AuthMode } from '../components/shop/AuthPanel'
import { STATUS_LABEL, STEPS } from '../components/shop/OrderTracker'
import { SplitText } from '../animations/Reveal'
import { Spinner } from '../components/ui/controls'
import { img, money } from '../data/format'
import { useAsync } from '../hooks/useAsync'
import * as auth from '../services/auth'
import { useCustomerAuth } from '../store/auth'

export default function Account() {
  const { user, ready } = useCustomerAuth()
  if (!ready)
    return (
      <div className="grid min-h-[70vh] place-items-center">
        <Spinner />
      </div>
    )
  return user ? <Dashboard /> : <AuthForms />
}

const FLOW = STEPS.map((s) => s.status)

function Dashboard() {
  const { user, logout } = useCustomerAuth()
  const { data: orders, loading } = useAsync(auth.myOrders, [])

  return (
    <div className="container-x pb-24 pt-28 md:pt-36">
      <div className="flex flex-col justify-between gap-6 border-b border-line pb-10 md:flex-row md:items-end">
        <div>
          <p className="label mb-4 text-mute">My account</p>
          <h1 className="display text-6xl md:text-8xl">Hello, {user?.name.split(' ')[0]}</h1>
          <p className="mt-3 text-sm text-mute">{user?.email}</p>
        </div>
        <button onClick={logout} className="label inline-flex items-center gap-2 border border-line px-4 py-3 hover:border-bone">
          <LogOut size={13} /> Sign out
        </button>
      </div>

      <h2 className="label mb-6 mt-12 text-mute">Order history</h2>
      {loading ? (
        <Spinner />
      ) : orders && orders.length > 0 ? (
        <ul className="divide-y divide-line border-y border-line">
          {orders.map((o) => {
            const step = FLOW.indexOf(o.status)
            return (
              <li key={o.id}>
                <Link to={`/account/orders/${o.number}`} className="group grid gap-4 py-6 transition-colors hover:bg-white/[0.02] md:grid-cols-12 md:items-center">
                  <div className="md:col-span-3">
                    <p className="text-sm">{o.number}</p>
                    <p className="label mt-1 text-[10px] text-mute">{new Date(o.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="flex gap-2 md:col-span-3">
                    {o.items?.slice(0, 4).map((i) => (
                      <img key={i.id} src={img(i.image ?? '', 120)} alt={i.name} className="h-16 w-12 object-cover" />
                    ))}
                  </div>
                  <div className="md:col-span-3">
                    <p className={`text-sm ${o.status === 'cancelled' ? 'text-signal' : ''}`}>{STATUS_LABEL[o.status]}</p>
                    {o.status !== 'cancelled' && (
                      <div className="mt-2 flex gap-1" aria-hidden>
                        {FLOW.map((s, i) => (
                          <span key={s} className={`h-1 flex-1 ${i <= step ? 'bg-sand' : 'bg-graphite'}`} />
                        ))}
                      </div>
                    )}
                  </div>
                  <p className="md:col-span-2 md:text-right">{money(o.total)}</p>
                  <span className="label hidden items-center justify-end gap-1 text-[10px] text-mute group-hover:text-bone md:col-span-1 md:flex">
                    Track <ArrowRight size={12} />
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      ) : (
        <div className="flex items-center gap-3 border border-line p-8 text-mute">
          <Package size={18} /> You have not placed any orders yet.
        </div>
      )}
    </div>
  )
}

function AuthForms() {
  const [mode, setMode] = useState<AuthMode>('login')

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        <img
          src={img('https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1400&q=80', 1400)}
          alt=""
          className="absolute inset-0 h-full w-full object-cover grayscale"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
        <p className="absolute bottom-12 left-10 max-w-sm font-serif text-4xl italic leading-tight">Members receive early access to every drop.</p>
      </div>

      <div className="flex items-center px-4 pb-16 pt-28 md:px-16">
        <div className="mx-auto w-full max-w-md">
          <h1 className="display mb-10 text-6xl md:text-7xl">
            <SplitText key={mode} text={mode === 'login' ? 'Sign in' : 'Create account'} immediate />
          </h1>
          <AuthPanel mode={mode} onModeChange={setMode} />
        </div>
      </div>
    </div>
  )
}
