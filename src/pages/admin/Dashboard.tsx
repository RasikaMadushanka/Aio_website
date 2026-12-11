import { AlertTriangle, ArrowUpRight, Boxes, DollarSign, Mail, ShoppingCart, Users } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Spinner } from '../../components/ui/controls'
import { img, money } from '../../data/format'
import { useAsync } from '../../hooks/useAsync'
import { errorText } from '../../services/api'
import { adminApi } from '../../services/admin'
import type { DashboardData } from '../../types'
import { ErrorNote, PageHeader, Panel, StatusPill, td, th } from './shared'

export default function Dashboard() {
  const { data, loading, error, reload } = useAsync(adminApi.dashboard, [])

  if (loading) return <Spinner />
  if (error || !data) return <ErrorNote message={errorText(error)} onRetry={reload} />

  const s = data.stats
  const tiles = [
    { label: 'Revenue', value: money(s.revenue), icon: DollarSign, hint: 'Excl. cancelled orders' },
    { label: 'Orders', value: s.orders, icon: ShoppingCart, hint: `${s.pending_orders} pending` },
    { label: 'Customers', value: s.customers, icon: Users, hint: 'Registered accounts' },
    { label: 'Products', value: s.products, icon: Boxes, hint: `${s.low_stock} low on stock` },
    { label: 'Subscribers', value: s.subscribers, icon: Mail, hint: 'Newsletter list' },
  ]

  return (
    <>
      <PageHeader title="Dashboard" sub="A live view of the store over the last two weeks." />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {tiles.map(({ label, value, icon: Icon, hint }) => (
          <div key={label} className="frame bg-char/40 p-5">
            <div className="flex items-center justify-between text-mute">
              <span className="label text-[10px]">{label}</span>
              <Icon size={15} strokeWidth={1.5} />
            </div>
            <p className="display mt-4 text-4xl tabular-nums">{value}</p>
            <p className="mt-1 text-xs text-mute">{hint}</p>
          </div>
        ))}
      </div>

      {s.low_stock > 0 && (
        <Link
          to="/admin/products"
          className="mt-3 flex items-center gap-3 border border-amber-400/30 bg-amber-400/5 px-4 py-3 text-sm text-amber-200 hover:border-amber-400/60"
        >
          <AlertTriangle size={15} /> {s.low_stock} product{s.low_stock > 1 ? 's are' : ' is'} below 10 units — review stock
          <ArrowUpRight size={14} className="ml-auto" />
        </Link>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Panel title="Revenue · last 14 days" className="xl:col-span-2">
          <RevenueChart data={data.revenue_by_day} />
        </Panel>

        <Panel title="Top products">
          {data.top_products.length === 0 ? (
            <p className="p-5 text-sm text-mute">No sales yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {data.top_products.map((p) => (
                <li key={p.name} className="flex items-center gap-3 px-5 py-3">
                  {p.image && <img src={img(p.image, 100)} alt="" className="h-11 w-9 object-cover" />}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm">{p.name}</p>
                    <p className="text-xs text-mute">{p.sold} sold</p>
                  </div>
                  <p className="text-sm tabular-nums">{money(Number(p.revenue))}</p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel
        title="Recent orders"
        className="mt-6"
        action={
          <Link to="/admin/orders" className="label text-[10px] text-mute hover:text-bone">
            View all →
          </Link>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead className="border-b border-line">
              <tr>
                <th className={th}>Order</th>
                <th className={th}>Customer</th>
                <th className={th}>Date</th>
                <th className={th}>Status</th>
                <th className={`${th} text-right`}>Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.recent_orders.map((o) => (
                <tr key={o.id} className="hover:bg-white/[0.02]">
                  <td className={td}>
                    <Link to={`/admin/orders?open=${o.id}`} className="hover:text-sand">
                      {o.number}
                    </Link>
                  </td>
                  <td className={td}>{o.customer_name}</td>
                  <td className={`${td} text-mute`}>{new Date(o.created_at).toLocaleDateString()}</td>
                  <td className={td}>
                    <StatusPill status={o.status} />
                  </td>
                  <td className={`${td} text-right tabular-nums`}>{money(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  )
}

/** Single-series bar chart: one hue, rounded data-ends on the baseline, recessive grid, per-bar tooltip. */
function RevenueChart({ data }: { data: DashboardData['revenue_by_day'] }) {
  const [hover, setHover] = useState<number | null>(null)
  const W = 720
  const H = 260
  const pad = { t: 16, r: 8, b: 28, l: 52 }
  const max = Math.max(...data.map((d) => d.revenue), 1)
  const niceMax = Math.ceil(max / 500) * 500 || 500
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * niceMax)
  const iw = W - pad.l - pad.r
  const ih = H - pad.t - pad.b
  const slot = iw / data.length
  const bw = Math.min(28, slot - 6)
  const y = (v: number) => pad.t + ih - (v / niceMax) * ih
  const total = data.reduce((n, d) => n + d.revenue, 0)

  return (
    <div className="p-5">
      <p className="display text-3xl tabular-nums">{money(total)}</p>
      <p className="mb-4 text-xs text-mute">Total revenue in this period</p>
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Daily revenue bar chart for the last 14 days">
          {ticks.map((t) => (
            <g key={t}>
              <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="#2a2a2a" strokeWidth={1} />
              <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" fontSize={10} fill="#a3a3a3" fontFamily="JetBrains Mono">
                {t >= 1000 ? `$${t / 1000}k` : `$${t}`}
              </text>
            </g>
          ))}
          {data.map((d, i) => {
            const x = pad.l + i * slot + (slot - bw) / 2
            const h = Math.max(0, pad.t + ih - y(d.revenue))
            const r = Math.min(4, h)
            const top = pad.t + ih - h
            return (
              <g key={d.date} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
                {/* generous hit target */}
                <rect x={pad.l + i * slot} y={pad.t} width={slot} height={ih} fill="transparent" />
                {h > 0 && (
                  <path
                    d={`M${x},${pad.t + ih} V${top + r} Q${x},${top} ${x + r},${top} H${x + bw - r} Q${x + bw},${top} ${x + bw},${top + r} V${pad.t + ih} Z`}
                    fill="#c8b8a0"
                    opacity={hover === null || hover === i ? 1 : 0.45}
                    style={{ transition: 'opacity .2s' }}
                  />
                )}
                {(i % 2 === 0 || data.length <= 7) && (
                  <text x={pad.l + i * slot + slot / 2} y={H - 8} textAnchor="middle" fontSize={10} fill="#a3a3a3" fontFamily="JetBrains Mono">
                    {d.date}
                  </text>
                )}
              </g>
            )
          })}
        </svg>
        {hover !== null && (
          <div
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-full border border-line bg-ink px-3 py-2 text-xs shadow-xl"
            style={{
              left: `${((pad.l + hover * slot + slot / 2) / W) * 100}%`,
              top: `${(y(data[hover].revenue) / H) * 100}%`,
            }}
          >
            <p className="text-mute">{data[hover].date}</p>
            <p className="tabular-nums text-bone">{money(data[hover].revenue)}</p>
          </div>
        )}
      </div>
    </div>
  )
}
