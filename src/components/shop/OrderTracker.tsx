import { motion } from 'framer-motion'
import { ClipboardCheck, Handshake, Package, PackageCheck, Truck, XCircle, type LucideIcon } from 'lucide-react'
import { img, money } from '../../data/format'
import type { Order, OrderStatus } from '../../types'

const ease = [0.22, 1, 0.36, 1] as const

export const STEPS: { status: OrderStatus; label: string; detail: string; icon: LucideIcon }[] = [
  { status: 'pending', label: 'Order placed', detail: 'We have received your order', icon: ClipboardCheck },
  { status: 'processing', label: 'Processing', detail: 'Confirming and preparing your items', icon: PackageCheck },
  { status: 'packing', label: 'Packing', detail: 'Quality checked and packed with care', icon: Package },
  { status: 'delivering', label: 'Out for delivery', detail: 'With our courier, on the way to you', icon: Truck },
  { status: 'handed_over', label: 'Handed over', detail: 'Delivered into your hands', icon: Handshake },
]

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Order placed',
  processing: 'Processing',
  packing: 'Packing',
  delivering: 'Out for delivery',
  handed_over: 'Handed over',
  cancelled: 'Cancelled',
}

const fmt = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

/** Visual fulfilment tracker: stage stepper, event history, items and totals. */
export function OrderTracker({ order }: { order: Order }) {
  const events = order.events ?? []
  const cancelled = order.status === 'cancelled'
  const reached = cancelled
    ? Math.max(0, ...events.filter((e) => e.status !== 'cancelled').map((e) => STEPS.findIndex((s) => s.status === e.status)))
    : STEPS.findIndex((s) => s.status === order.status)
  const eventFor = (status: OrderStatus) => [...events].reverse().find((e) => e.status === status)
  const progress = (Math.max(0, reached) / (STEPS.length - 1)) * 100

  return (
    <div className="space-y-8">
      {/* Headline status */}
      <div className="frame flex flex-col justify-between gap-4 bg-char/40 p-6 md:flex-row md:items-center">
        <div>
          <p className="label text-[10px] text-mute">Order {order.number}</p>
          <p className={`display mt-2 text-4xl md:text-5xl ${cancelled ? 'text-signal' : ''}`}>{STATUS_LABEL[order.status]}</p>
          <p className="mt-2 text-sm text-mute">
            {cancelled
              ? 'This order was cancelled. Contact support if you have any questions.'
              : order.status === 'handed_over'
                ? 'Your order has been delivered. Enjoy wearing it.'
                : STEPS[reached]?.detail}
          </p>
        </div>
        <div className="text-sm md:text-right">
          <p className="text-mute">Delivering to</p>
          <p>{order.customer_name}</p>
          <p className="text-mute">
            {order.shipping_address}, {order.city}
            {order.district && order.district !== order.city ? `, ${order.district}` : ''}
          </p>
        </div>
      </div>

      {/* Stepper */}
      <div className="relative">
        {/* track (desktop: horizontal, mobile: vertical) */}
        <div className="absolute left-[19px] top-5 bottom-5 w-px bg-line md:left-[10%] md:right-[10%] md:top-[19px] md:bottom-auto md:h-px md:w-auto" />
        {/* filled portion */}
        <motion.div
          className={`absolute bottom-5 left-[19px] top-5 w-px origin-top md:hidden ${cancelled ? 'bg-signal' : 'bg-sand'}`}
          initial={{ scaleY: 0 }}
          whileInView={{ scaleY: progress / 100 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease, delay: 0.2 }}
        />
        <motion.div
          className={`absolute left-[10%] right-[10%] top-[19px] hidden h-px origin-left md:block ${cancelled ? 'bg-signal' : 'bg-sand'}`}
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: progress / 100 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease, delay: 0.2 }}
        />

        <ol className="relative grid gap-6 md:grid-cols-5 md:gap-2">
          {STEPS.map((step, i) => {
            const done = i <= reached
            const current = i === reached && !cancelled && order.status !== 'handed_over'
            const ev = eventFor(step.status)
            const Icon = step.icon
            return (
              <motion.li
                key={step.status}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, ease, delay: 0.15 + i * 0.12 }}
                className="flex items-start gap-4 md:flex-col md:items-center md:text-center"
              >
                <span
                  className={`relative grid h-10 w-10 shrink-0 place-items-center rounded-full border transition-colors ${
                    done ? (cancelled ? 'border-signal bg-signal text-bone' : 'border-sand bg-sand text-ink') : 'border-line bg-ink text-mute'
                  }`}
                >
                  {current && <span className="absolute inset-0 animate-ping rounded-full bg-sand/40" />}
                  <Icon size={17} strokeWidth={1.75} className="relative" />
                </span>
                <div className="md:mt-3">
                  <p className={`text-sm ${done ? 'text-bone' : 'text-mute'}`}>{step.label}</p>
                  <p className="mt-0.5 text-xs text-mute">{ev ? fmt(ev.created_at) : done ? '—' : 'Pending'}</p>
                </div>
              </motion.li>
            )
          })}
        </ol>
      </div>

      {cancelled && (
        <p className="flex items-center gap-2 border border-signal/40 bg-signal/5 px-4 py-3 text-sm text-signal">
          <XCircle size={16} /> Cancelled {eventFor('cancelled') ? `on ${fmt(eventFor('cancelled')!.created_at)}` : ''}
          {eventFor('cancelled')?.note ? ` — ${eventFor('cancelled')!.note}` : ''}
        </p>
      )}

      {(order.courier || order.tracking_number || order.expected_delivery || order.received_by || order.handed_over_at) && (
        <section className="frame grid gap-5 p-6 sm:grid-cols-2 lg:grid-cols-5">
          <p className="label text-mute sm:col-span-2 lg:col-span-5">Delivery details</p>
          <Detail label="Courier" value={order.courier} />
          <Detail label="Tracking number" value={order.tracking_number} />
          <Detail
            label="Expected delivery"
            value={order.expected_delivery && new Date(`${order.expected_delivery}T00:00`).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
          />
          <Detail label="Received by" value={order.received_by} />
          <Detail label="Handed over" value={order.handed_over_at && fmt(order.handed_over_at)} />
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* History */}
        <section className="frame p-6">
          <p className="label mb-5 text-mute">Tracking history</p>
          <ol className="relative space-y-5 border-l border-line pl-6">
            {[...events].reverse().map((e, i) => (
              <li key={e.id} className="relative">
                <span className={`absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full ${i === 0 ? 'bg-sand' : 'bg-graphite'}`} />
                <p className="text-sm">{STATUS_LABEL[e.status]}</p>
                {e.note && <p className="text-sm text-mute">{e.note}</p>}
                <p className="mt-0.5 text-xs text-mute">{fmt(e.created_at)}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Items */}
        <section className="frame p-6">
          <p className="label mb-5 text-mute">Items</p>
          <ul className="space-y-4">
            {order.items?.map((i) => (
              <li key={i.id} className="flex items-center gap-4">
                {i.image && <img src={img(i.image, 160)} alt="" className="h-16 w-12 object-cover" />}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm">{i.name}</p>
                  <p className="label text-[10px] text-mute">
                    {i.color} · {i.size} · ×{i.quantity}
                  </p>
                </div>
                <p className="text-sm">{money(i.price * i.quantity)}</p>
              </li>
            ))}
          </ul>
          <div className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
            <div className="flex justify-between text-mute">
              <span>Subtotal</span>
              <span>{money(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-mute">
              <span>Delivery{order.district ? ` · ${order.district}` : ''}</span>
              <span>{order.shipping ? money(order.shipping) : 'Free'}</span>
            </div>
            <div className="flex justify-between border-t border-line pt-2 text-base">
              <span>Total {order.payment_method === 'cod' ? '(cash on delivery)' : '(card on delivery)'}</span>
              <span>{money(order.total)}</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

function Detail({ label, value }: { label: string; value?: string | null | false }) {
  return (
    <div>
      <p className="label mb-1 text-[9px] text-mute">{label}</p>
      <p className="text-sm">{value || '—'}</p>
    </div>
  )
}
