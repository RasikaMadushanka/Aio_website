import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Save, Search, Send, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Spinner } from '../../components/ui/controls'
import { img, money } from '../../data/format'
import { useAsync } from '../../hooks/useAsync'
import { errorText } from '../../services/api'
import { adminApi } from '../../services/admin'
import { useUi } from '../../store/ui'
import type { Order, OrderStatus } from '../../types'
import { ErrorNote, PageHeader, Panel, StatusPill, statusLabel, td, th } from './shared'

const FLOW: OrderStatus[] = ['pending', 'processing', 'packing', 'delivering', 'handed_over']
const STATUSES: OrderStatus[] = [...FLOW, 'cancelled']

export default function Orders() {
  const [params, setParams] = useSearchParams()
  const [status, setStatus] = useState('')
  const [query, setQuery] = useState('')
  const { data, loading, error, reload, setData } = useAsync(() => adminApi.orders({ status }), [status])
  const openId = Number(params.get('open')) || null

  const list = useMemo(() => {
    const q = query.toLowerCase().trim()
    return (data ?? []).filter((o) => !q || `${o.number} ${o.customer_name} ${o.customer_email}`.toLowerCase().includes(q))
  }, [data, query])

  const open = (id: number | null) => {
    const next = new URLSearchParams(params)
    if (id) next.set('open', String(id))
    else next.delete('open')
    setParams(next, { replace: true })
  }

  return (
    <>
      <PageHeader title="Orders" sub={`${data?.length ?? 0} orders`} />

      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center">
        <div className="flex flex-1 items-center border border-line focus-within:border-bone md:max-w-sm">
          <Search size={14} className="ml-3 text-mute" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search number, name or email"
            className="w-full bg-transparent px-3 py-2.5 text-sm outline-none"
          />
        </div>
        <div className="no-scrollbar flex gap-1 overflow-x-auto">
          {['', ...STATUSES].map((s) => (
            <button
              key={s || 'all'}
              onClick={() => setStatus(s)}
              className={`label shrink-0 px-3 py-2 text-[10px] ${status === s ? 'bg-bone text-ink' : 'border border-line text-mute hover:text-bone'}`}
            >
              {s ? statusLabel(s as OrderStatus) : 'All'}
            </button>
          ))}
        </div>
      </div>

      {error && <ErrorNote message={errorText(error)} onRetry={reload} />}
      {loading ? (
        <Spinner />
      ) : (
        <Panel>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px]">
              <thead className="border-b border-line">
                <tr>
                  <th className={th}>Order</th>
                  <th className={th}>Customer</th>
                  <th className={th}>Date</th>
                  <th className={th}>District</th>
                  <th className={th}>Payment</th>
                  <th className={th}>Status</th>
                  <th className={`${th} text-right`}>Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {list.map((o) => (
                  <tr key={o.id} onClick={() => open(o.id)} className="cursor-pointer hover:bg-white/[0.03]">
                    <td className={td}>{o.number}</td>
                    <td className={td}>
                      <p>{o.customer_name}</p>
                      <p className="text-xs text-mute">{o.customer_email}</p>
                    </td>
                    <td className={`${td} text-mute`}>{new Date(o.created_at).toLocaleString()}</td>
                    <td className={`${td} text-mute`}>{o.district ?? '—'}</td>
                    <td className={`${td} uppercase text-mute`}>{o.payment_method}</td>
                    <td className={td}>
                      <StatusPill status={o.status} />
                    </td>
                    <td className={`${td} text-right tabular-nums`}>{money(o.total)}</td>
                  </tr>
                ))}
                {list.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-sm text-mute">
                      No orders match.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      <OrderDrawer
        id={openId}
        onClose={() => open(null)}
        onUpdated={(o) => setData((d) => d?.map((x) => (x.id === o.id ? { ...x, status: o.status } : x)) ?? null)}
      />
    </>
  )
}

function OrderDrawer({ id, onClose, onUpdated }: { id: number | null; onClose: () => void; onUpdated: (o: Order) => void }) {
  const { data: order, loading, setData } = useAsync(async () => (id ? adminApi.order(id) : null), [id])
  const [saving, setSaving] = useState(false)
  const [note, setNote] = useState('')
  const toast = useUi((s) => s.toast)

  const closed = order?.status === 'handed_over' || order?.status === 'cancelled'
  const stage = order ? FLOW.indexOf(order.status) : -1
  const next = stage >= 0 && stage < FLOW.length - 1 ? FLOW[stage + 1] : null

  const changeStatus = async (status: OrderStatus) => {
    if (!order) return
    if (status === 'cancelled' && !confirm(`Cancel order ${order.number}?`)) return
    setSaving(true)
    try {
      const updated = await adminApi.updateOrderStatus(order.id, status, note.trim())
      setData(updated)
      onUpdated(updated)
      setNote('')
      toast(`${order.number} → ${statusLabel(status)}`)
    } catch (e) {
      toast(errorText(e))
    } finally {
      setSaving(false)
    }
  }

  return (
    <AnimatePresence>
      {id && (
        <>
          <motion.div className="fixed inset-0 z-40 bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-y-0 right-0 z-50 w-full max-w-lg overflow-y-auto border-l border-line bg-ink"
          >
            <div className="flex items-center justify-between border-b border-line p-5">
              <div>
                <p className="label">{order?.number ?? 'Order'}</p>
                {order && <p className="mt-1 text-xs text-mute">{new Date(order.created_at).toLocaleString()}</p>}
              </div>
              <button onClick={onClose} aria-label="Close" className="grid h-8 w-8 place-items-center hover:bg-white/5">
                <X size={16} />
              </button>
            </div>
            {loading || !order ? (
              <div className="p-5">
                <Spinner />
              </div>
            ) : (
              <div className="space-y-6 p-5">
                {/* Fulfilment pipeline */}
                <div>
                  <p className="label mb-3 text-[10px] text-mute">Fulfilment</p>
                  <ol className="grid grid-cols-5 gap-1">
                    {FLOW.map((s, i) => (
                      <li key={s} className="text-center">
                        <span
                          className={`block h-1 ${
                            order.status === 'cancelled' ? (i <= Math.max(0, stage) ? 'bg-signal/60' : 'bg-graphite') : i <= stage ? 'bg-sand' : 'bg-graphite'
                          }`}
                        />
                        <span className={`mt-2 block text-[10px] leading-tight ${i === stage ? 'text-bone' : 'text-mute'}`}>{statusLabel(s)}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                {closed ? (
                  <p className={`border px-4 py-3 text-sm ${order.status === 'cancelled' ? 'border-signal/40 text-signal' : 'border-emerald-400/30 text-emerald-200'}`}>
                    {order.status === 'cancelled' ? 'This order was cancelled.' : 'Delivered and handed over — order complete.'}
                  </p>
                ) : (
                  <div className="space-y-3 border border-line p-4">
                    <input
                      className="input"
                      placeholder="Note for the customer (optional) — e.g. courier tracking no."
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      maxLength={255}
                    />
                    {next && (
                      <button
                        disabled={saving}
                        onClick={() => changeStatus(next)}
                        className="label flex w-full items-center justify-between bg-bone px-4 py-3 text-ink hover:bg-sand disabled:opacity-60"
                      >
                        <span>Move to: {statusLabel(next)}</span>
                        {saving ? <Spinner /> : <ArrowRight size={14} />}
                      </button>
                    )}
                    <div className="flex flex-wrap gap-1">
                      {FLOW.filter((s) => s !== order.status).map((s) => (
                        <button
                          key={s}
                          disabled={saving}
                          onClick={() => changeStatus(s)}
                          className="label border border-line px-2.5 py-1.5 text-[9px] text-mute hover:border-bone hover:text-bone"
                        >
                          {statusLabel(s)}
                        </button>
                      ))}
                      <button
                        disabled={saving}
                        onClick={() => changeStatus('cancelled')}
                        className="label ml-auto border border-signal/40 px-2.5 py-1.5 text-[9px] text-signal hover:bg-signal hover:text-bone"
                      >
                        Cancel order
                      </button>
                    </div>
                  </div>
                )}

                <DeliveryForm
                  order={order}
                  onSaved={(o) => {
                    setData(o)
                    onUpdated(o)
                  }}
                />

                <MessageCustomer order={order} />

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <Info label="Customer" value={order.customer_name} />
                  <Info label="Phone" value={order.customer_phone ?? '—'} />
                  <Info label="Email" value={order.customer_email} wide />
                  <Info label="Address" value={`${order.shipping_address}, ${order.city}`} wide />
                  <Info label="District" value={order.district ?? '—'} />
                  <Info label="Payment" value={order.payment_method === 'cod' ? 'Cash on delivery' : 'Card on delivery'} />
                  {order.notes && <Info label="Customer note" value={order.notes} wide />}
                </div>

                <ul className="divide-y divide-line border-y border-line">
                  {order.items?.map((i) => (
                    <li key={i.id} className="flex items-center gap-3 py-3">
                      {i.image && <img src={img(i.image, 100)} alt="" className="h-14 w-11 object-cover" />}
                      <div className="flex-1">
                        <p className="text-sm">{i.name}</p>
                        <p className="text-xs text-mute">
                          {i.color} · {i.size} · ×{i.quantity}
                        </p>
                      </div>
                      <p className="text-sm tabular-nums">{money(i.price * i.quantity)}</p>
                    </li>
                  ))}
                </ul>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-mute">
                    <span>Subtotal</span>
                    <span>{money(order.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-mute">
                    <span>Delivery{order.district ? ` · ${order.district}` : ''}</span>
                    <span>{order.shipping ? money(order.shipping) : 'Free'}</span>
                  </div>
                  <div className="flex justify-between border-t border-line pt-2 text-base">
                    <span>Total</span>
                    <span>{money(order.total)}</span>
                  </div>
                </div>

                <div>
                  <p className="label mb-3 text-[10px] text-mute">Timeline</p>
                  <ol className="space-y-4 border-l border-line pl-5">
                    {[...(order.events ?? [])].reverse().map((e, i) => (
                      <li key={e.id} className="relative">
                        <span className={`absolute -left-[25px] top-1.5 h-2 w-2 rounded-full ${i === 0 ? 'bg-sand' : 'bg-graphite'}`} />
                        <StatusPill status={e.status} />
                        {e.note && <p className="mt-1 text-sm text-mute">{e.note}</p>}
                        <p className="text-xs text-mute">{new Date(e.created_at).toLocaleString()}</p>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}

/** Send a one-off notification to the customer who placed this order. */
function MessageCustomer({ order }: { order: Order }) {
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const toast = useUi((s) => s.toast)

  if (!order.has_account) {
    return <p className="border border-line px-4 py-3 text-xs text-mute">Placed without an account — this customer can’t receive notifications. Contact them by phone or email.</p>
  }

  const send = async () => {
    setSending(true)
    try {
      await adminApi.notifyOrderCustomer(order.id, message.trim())
      setMessage('')
      toast(`Message sent to ${order.customer_name}`)
    } catch (e) {
      toast(errorText(e))
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="border border-line p-4">
      <p className="label mb-3 text-[10px] text-mute">Message the customer</p>
      <textarea
        className="input min-h-20"
        value={message}
        maxLength={500}
        onChange={(e) => setMessage(e.target.value)}
        placeholder={`e.g. Hi ${order.customer_name.split(' ')[0]}, your parcel will arrive tomorrow before noon.`}
      />
      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="text-xs text-mute">Appears in {order.customer_name.split(' ')[0]}’s notification bell.</p>
        <button
          onClick={send}
          disabled={sending || !message.trim()}
          className="label inline-flex items-center gap-2 bg-bone px-4 py-2.5 text-[10px] text-ink hover:bg-sand disabled:opacity-50"
        >
          {sending ? <Spinner /> : <Send size={12} />} Send
        </button>
      </div>
    </section>
  )
}

/** ISO timestamp → value for <input type="datetime-local"> in the admin's local time. */
const toLocalInput = (iso?: string | null) => {
  if (!iso) return ''
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** Courier and hand-over record for an order. Shown to the customer on their tracking page. */
function DeliveryForm({ order, onSaved }: { order: Order; onSaved: (o: Order) => void }) {
  const initial = () => ({
    courier: order.courier ?? '',
    tracking_number: order.tracking_number ?? '',
    expected_delivery: order.expected_delivery ?? '',
    received_by: order.received_by ?? '',
    handed_over_at: toLocalInput(order.handed_over_at),
  })
  const [form, setForm] = useState(initial)
  const [saving, setSaving] = useState(false)
  const toast = useUi((s) => s.toast)

  useEffect(() => setForm(initial()), [order.id, order.status]) // eslint-disable-line react-hooks/exhaustive-deps

  const save = async () => {
    setSaving(true)
    try {
      const o = await adminApi.updateDelivery(order.id, {
        courier: form.courier.trim() || null,
        tracking_number: form.tracking_number.trim() || null,
        expected_delivery: form.expected_delivery || null,
        received_by: form.received_by.trim() || null,
        handed_over_at: form.handed_over_at ? form.handed_over_at.replace('T', ' ') : null,
      })
      onSaved(o)
      toast('Delivery details saved')
    } catch (e) {
      toast(errorText(e))
    } finally {
      setSaving(false)
    }
  }

  const field = (key: keyof ReturnType<typeof initial>, label: string, type = 'text', placeholder = '') => (
    <label className="block">
      <span className="label mb-1.5 block text-[9px] text-mute">{label}</span>
      <input
        className="input py-2.5 [color-scheme:dark]"
        type={type}
        value={form[key]}
        placeholder={placeholder}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
      />
    </label>
  )

  return (
    <section className="border border-line p-4">
      <p className="label mb-3 text-[10px] text-mute">Delivery & hand-over</p>
      <div className="grid grid-cols-2 gap-3">
        {field('courier', 'Courier', 'text', 'e.g. Pronto, Koombiyo')}
        {field('tracking_number', 'Tracking number', 'text', 'e.g. PX-55821')}
        {field('expected_delivery', 'Expected delivery', 'date')}
        {field('received_by', 'Received by', 'text', 'Name of person')}
        <div className="col-span-2">{field('handed_over_at', 'Handed over at', 'datetime-local')}</div>
      </div>
      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="text-xs text-mute">The customer sees these on their tracking page.</p>
        <button onClick={save} disabled={saving} className="label inline-flex items-center gap-2 bg-bone px-4 py-2.5 text-[10px] text-ink hover:bg-sand disabled:opacity-60">
          {saving ? <Spinner /> : <Save size={12} />} Save details
        </button>
      </div>
    </section>
  )
}

function Info({ label, value, wide }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={wide ? 'col-span-2' : ''}>
      <p className="label mb-1 text-[10px] text-mute">{label}</p>
      <p className="break-words">{value}</p>
    </div>
  )
}
