import { Megaphone, Package, Send, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Spinner } from '../../components/ui/controls'
import { useAsync } from '../../hooks/useAsync'
import { ApiError, errorText } from '../../services/api'
import { adminApi } from '../../services/admin'
import { useUi } from '../../store/ui'
import { btn, ErrorNote, PageHeader, Panel } from './shared'

const LINK_PRESETS = [
  { label: 'No link', value: '' },
  { label: 'Sale items', value: '/shop?badge=sale' },
  { label: 'New arrivals', value: '/shop?badge=new' },
  { label: 'Men', value: '/men' },
  { label: 'Women', value: '/women' },
  { label: 'Kids', value: '/kids' },
  { label: 'Collections', value: '/collections' },
]

/** Admin → Notifications: announcements every visitor sees in the bell. Order updates are sent automatically. */
export default function Notifications() {
  const { data, loading, error, reload } = useAsync(adminApi.notifications, [])
  const [form, setForm] = useState({ title: '', body: '', link: '' })
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [sending, setSending] = useState(false)
  const toast = useUi((s) => s.toast)

  const send = async (e: React.FormEvent) => {
    e.preventDefault()
    setSending(true)
    setErrors({})
    try {
      await adminApi.createNotification({ title: form.title.trim(), body: form.body.trim() || undefined, link: form.link.trim() || undefined })
      toast('Announcement sent to everyone')
      setForm({ title: '', body: '', link: '' })
      reload()
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.errors)
      toast(errorText(err))
    } finally {
      setSending(false)
    }
  }

  const remove = async (id: number, title: string) => {
    if (!confirm(`Delete “${title}”? It will disappear from everyone's notifications.`)) return
    try {
      await adminApi.deleteNotification(id)
      toast('Announcement deleted')
      reload()
    } catch (e) {
      toast(errorText(e))
    }
  }

  return (
    <>
      <PageHeader title="Notifications" sub="Send announcements to every visitor. Customers also get automatic updates about their own orders." />

      <div className="grid gap-6 xl:grid-cols-5">
        <Panel title="New announcement" className="xl:col-span-2">
          <form onSubmit={send} className="space-y-4 p-5">
            <label className="block">
              <span className="label mb-2 block text-[10px] text-mute">Title</span>
              <input
                className="input"
                value={form.title}
                maxLength={120}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Weekend sale — up to 30% off"
                required
              />
              {errors.title && <span className="mt-1 block text-xs text-signal">{errors.title[0]}</span>}
            </label>
            <label className="block">
              <span className="label mb-2 block text-[10px] text-mute">Message (optional)</span>
              <textarea
                className="input min-h-24"
                value={form.body}
                maxLength={1000}
                onChange={(e) => setForm({ ...form, body: e.target.value })}
                placeholder="Details customers will read in the notification panel"
              />
            </label>
            <div>
              <span className="label mb-2 block text-[10px] text-mute">Opens when clicked</span>
              <div className="mb-2 flex flex-wrap gap-1">
                {LINK_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setForm({ ...form, link: p.value })}
                    className={`label px-2.5 py-1.5 text-[9px] ${form.link === p.value ? 'bg-bone text-ink' : 'border border-line text-mute hover:text-bone'}`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <input className="input" value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} placeholder="/shop?badge=sale or https://…" />
            </div>

            {/* Preview */}
            {form.title && (
              <div className="border border-dashed border-line p-3">
                <p className="label mb-2 text-[9px] text-mute">Preview</p>
                <div className="flex gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-graphite">
                    <Megaphone size={14} />
                  </span>
                  <div>
                    <p className="text-sm">{form.title}</p>
                    {form.body && <p className="mt-0.5 text-xs text-mute">{form.body}</p>}
                  </div>
                </div>
              </div>
            )}

            <button type="submit" disabled={sending || !form.title.trim()} className={`${btn.primary} w-full justify-center`}>
              {sending ? <Spinner /> : <Send size={14} />} Send to everyone
            </button>
          </form>
        </Panel>

        <div className="space-y-6 xl:col-span-3">
          <div className="frame flex items-center gap-4 bg-char/40 p-5">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-sand text-ink">
              <Package size={16} />
            </span>
            <div className="text-sm">
              <p>Order updates are automatic</p>
              <p className="text-xs text-mute">
                When you change an order’s stage, delivery details, or send a message from the order panel, only that customer is notified.
                {data && ` ${data.order_updates_sent} order updates sent so far.`}
              </p>
            </div>
          </div>

          <Panel title={`Sent announcements${data ? ` · ${data.data.length}` : ''}`}>
            {!!error && (
              <div className="p-5">
                <ErrorNote message={errorText(error)} onRetry={reload} />
              </div>
            )}
            {loading ? (
              <div className="p-5">
                <Spinner />
              </div>
            ) : data && data.data.length > 0 ? (
              <ul className="divide-y divide-line">
                {data.data.map((n) => (
                  <li key={n.id} className="flex items-start gap-4 px-5 py-4">
                    <Megaphone size={15} className="mt-1 shrink-0 text-mute" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm">{n.title}</p>
                      {n.body && <p className="mt-0.5 text-sm text-mute">{n.body}</p>}
                      <p className="mt-1 text-xs text-mute">
                        {new Date(n.created_at).toLocaleString()}
                        {n.link && <> · opens {n.link}</>}
                      </p>
                    </div>
                    <button
                      onClick={() => remove(n.id, n.title)}
                      aria-label={`Delete ${n.title}`}
                      className="grid h-8 w-8 shrink-0 place-items-center border border-line text-mute hover:border-signal hover:text-signal"
                    >
                      <Trash2 size={13} />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="p-5 text-sm text-mute">No announcements yet.</p>
            )}
          </Panel>
        </div>
      </div>
    </>
  )
}
