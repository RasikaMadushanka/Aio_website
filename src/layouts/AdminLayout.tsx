import { AnimatePresence, motion } from 'framer-motion'
import { Bell, Boxes, ExternalLink, LayoutDashboard, Layers, LogOut, Mail, Menu, Settings, ShieldCheck, ShoppingCart, Tags, Truck, Users, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Logo, Spinner } from '../components/ui/controls'
import { Toasts } from '../components/layout/Overlays'
import { useAdminAuth } from '../store/auth'
import { useSettings } from '../store/settings'

const LINKS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Boxes },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/collections', label: 'Collections', icon: Layers },
  { to: '/admin/notifications', label: 'Notifications', icon: Bell },
  { to: '/admin/subscribers', label: 'Subscribers', icon: Mail },
  { to: '/admin/shipping', label: 'Delivery Fees', icon: Truck },
  { to: '/admin/admins', label: 'Admin Team', icon: ShieldCheck },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
]

/** Admin shell. Only reachable after signing in at /loginadmin with an admin account. */
export default function AdminLayout() {
  const { user, ready, bootstrap, logout } = useAdminAuth()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  const loadSettings = useSettings((s) => s.load)
  useEffect(() => {
    if (!ready) bootstrap()
    loadSettings()
  }, [ready, bootstrap, loadSettings])
  useEffect(() => setOpen(false), [pathname])

  if (!ready)
    return (
      <div className="grid min-h-screen place-items-center bg-ink text-bone">
        <Spinner />
      </div>
    )
  if (!user) return <Navigate to="/loginadmin" replace state={{ from: pathname }} />

  const nav = (
    <nav className="flex flex-col gap-1">
      {LINKS.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            `relative flex items-center gap-3 px-3 py-2.5 text-sm transition-colors ${
              isActive ? 'text-ink' : 'text-bone/60 hover:bg-white/5 hover:text-bone'
            }`
          }
        >
          {({ isActive }) => (
            <>
              {isActive && <motion.span layoutId="admin-nav" className="absolute inset-0 bg-bone" transition={{ duration: 0.35 }} />}
              <Icon size={16} strokeWidth={1.75} className="relative" />
              <span className="relative">{label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )

  const footer = (
    <div className="space-y-1 border-t border-line pt-4">
      <Link to="/" target="_blank" className="flex items-center gap-3 px-3 py-2 text-sm text-bone/60 hover:text-bone">
        <ExternalLink size={15} /> View storefront
      </Link>
      <button onClick={logout} className="flex w-full items-center gap-3 px-3 py-2 text-sm text-bone/60 hover:text-signal">
        <LogOut size={15} /> Sign out
      </button>
      <div className="px-3 pt-3">
        <p className="text-sm">{user.name}</p>
        <p className="text-xs text-mute">{user.email}</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-ink text-bone">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col justify-between border-r border-line bg-char/60 p-5 lg:flex">
        <div>
          <Link to="/admin" className="mb-10 block">
            <Logo className="text-base" />
            <span className="label mt-1 block text-[9px] text-sand">Admin Console</span>
          </Link>
          {nav}
        </div>
        {footer}
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-ink/90 px-4 backdrop-blur lg:hidden">
        <Logo className="text-sm" />
        <button onClick={() => setOpen(true)} aria-label="Open admin menu" className="grid h-9 w-9 place-items-center">
          <Menu size={18} />
        </button>
      </header>
      <AnimatePresence>
        {open && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-black/60 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 left-0 z-50 flex w-64 flex-col justify-between border-r border-line bg-char p-5 lg:hidden"
            >
              <div>
                <div className="mb-8 flex items-center justify-between">
                  <Logo className="text-sm" />
                  <button onClick={() => setOpen(false)} aria-label="Close admin menu">
                    <X size={18} />
                  </button>
                </div>
                {nav}
              </div>
              {footer}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <main className="lg:pl-60">
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-7xl p-4 md:p-8"
        >
          <Outlet />
        </motion.div>
      </main>
      <Toasts />
    </div>
  )
}
