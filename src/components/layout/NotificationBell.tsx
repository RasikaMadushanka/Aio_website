import { AnimatePresence, motion } from 'framer-motion'
import { Bell, Megaphone, Package } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useCustomerAuth } from '../../store/auth'
import { isUnread, useNotifications } from '../../store/notifications'

const ago = (iso: string) => {
  const s = (Date.now() - new Date(iso).getTime()) / 1000
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)}m ago`
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`
  if (s < 604800) return `${Math.floor(s / 86400)}d ago`
  return new Date(iso).toLocaleDateString()
}

/** Navbar bell: shop announcements for everyone + the signed-in customer's own order updates. */
export function NotificationBell() {
  const { items, unread, load, markAllRead } = useNotifications()
  const userId = useCustomerAuth((s) => s.user?.id)
  const [open, setOpen] = useState(false)
  const [snapshot, setSnapshot] = useState<number[]>([]) // unread ids when the panel opened, to keep them highlighted
  const ref = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()

  // Load now, when the customer signs in/out, and every minute.
  useEffect(() => {
    load()
    const id = setInterval(load, 60_000)
    return () => clearInterval(id)
  }, [load, userId])

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', close)
    window.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('mousedown', close)
      window.removeEventListener('keydown', esc)
    }
  }, [open])

  const toggle = () => {
    if (!open) {
      setSnapshot(items.filter((n) => isUnread(n)).map((n) => n.id))
      if (unread) markAllRead()
    }
    setOpen(!open)
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={toggle}
        aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
        aria-expanded={open}
        className="relative grid h-10 w-10 place-items-center text-bone/80 hover:text-bone"
      >
        <Bell size={17} strokeWidth={1.5} />
        {unread > 0 && (
          <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-signal px-1 text-[9px] font-semibold text-bone">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-x-3 top-16 z-[60] max-h-[70vh] overflow-y-auto border border-line bg-ink shadow-2xl md:absolute md:inset-x-auto md:right-0 md:top-12 md:w-96"
            data-lenis-prevent
            role="dialog"
            aria-label="Notifications"
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <p className="label text-mute">Notifications</p>
              {!userId && (
                <Link to="/account" className="label text-[10px] text-mute hover:text-bone">
                  Sign in for order updates
                </Link>
              )}
            </div>
            {items.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-mute">You’re all caught up.</p>
            ) : (
              <ul className="divide-y divide-line">
                {items.map((n) => {
                  const Icon = n.type === 'order' ? Package : Megaphone
                  const fresh = snapshot.includes(n.id)
                  const content = (
                    <div className={`flex gap-3 px-4 py-3.5 transition-colors hover:bg-white/[0.03] ${fresh ? 'bg-sand/[0.06]' : ''}`}>
                      <span className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full ${n.type === 'order' ? 'bg-sand text-ink' : 'bg-graphite text-bone'}`}>
                        <Icon size={14} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm">{n.title}</p>
                        {n.body && <p className="mt-0.5 text-xs leading-relaxed text-mute">{n.body}</p>}
                        <p className="label mt-1.5 text-[9px] text-mute">
                          {n.type === 'order' ? 'Your order' : 'Announcement'} · {ago(n.created_at)}
                        </p>
                      </div>
                      {fresh && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-signal" aria-label="New" />}
                    </div>
                  )
                  return (
                    <li key={`${n.type}-${n.id}`}>
                      {n.link ? (
                        n.link.startsWith('http') ? (
                          <a href={n.link} target="_blank" rel="noreferrer">
                            {content}
                          </a>
                        ) : (
                          <Link to={n.link}>{content}</Link>
                        )
                      ) : (
                        content
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
