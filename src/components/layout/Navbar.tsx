import { AnimatePresence, motion } from 'framer-motion'
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { cartCount, useCart } from '../../store/cart'
import { useUi } from '../../store/ui'
import { useWishlist } from '../../store/wishlist'
import { Logo } from '../ui/controls'
import { NotificationBell } from './NotificationBell'

export const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/men', label: 'Men' },
  { to: '/women', label: 'Women' },
  { to: '/kids', label: 'Kids' },
  { to: '/collections', label: 'Collections' },
  { to: '/about', label: 'About' },
]

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const { pathname } = useLocation()
  const count = useCart((s) => cartCount(s.items))
  const wishCount = useWishlist((s) => s.items.length)
  const { setCartOpen, setSearchOpen, setMenuOpen, menuOpen } = useUi()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const solid = scrolled || pathname !== '/'

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter,border-color] duration-500 ${
          solid ? 'border-b border-line bg-ink/85 backdrop-blur-xl' : 'border-b border-transparent bg-transparent'
        }`}
      >
        <div className="container-x flex h-16 items-center justify-between md:h-20">
          <Link to="/" aria-label="aio clothing home" className="text-bone">
            <Logo className="text-lg" />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.to === '/'} className="label relative px-4 py-2">
                {({ isActive }) => (
                  <>
                    <span className={isActive ? 'text-bone' : 'text-bone/60 transition-colors hover:text-bone'}>{l.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="nav-indicator"
                        className="absolute inset-x-4 -bottom-0.5 h-px bg-bone"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-1 md:gap-2">
            <IconButton label="Search" onClick={() => setSearchOpen(true)}>
              <Search size={17} strokeWidth={1.5} />
            </IconButton>
            <NotificationBell />
            <Link to="/account" aria-label="Account" className="hidden h-10 w-10 place-items-center text-bone/80 hover:text-bone sm:grid">
              <User size={17} strokeWidth={1.5} />
            </Link>
            <Link to="/wishlist" aria-label="Wishlist" className="relative hidden h-10 w-10 place-items-center text-bone/80 hover:text-bone sm:grid">
              <Heart size={17} strokeWidth={1.5} />
              {wishCount > 0 && <Dot n={wishCount} />}
            </Link>
            <button
              onClick={() => setCartOpen(true)}
              className="label relative ml-1 flex h-10 items-center gap-2 bg-bone px-3 text-ink transition-colors hover:bg-sand md:px-4"
              aria-label={`Shopping bag, ${count} items`}
            >
              <ShoppingBag size={15} strokeWidth={1.75} />
              <span className="hidden sm:inline">Bag</span>
              <span className="tabular-nums">{String(count).padStart(2, '0')}</span>
            </button>
            <IconButton label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen(!menuOpen)} className="lg:hidden">
              {menuOpen ? <X size={19} /> : <Menu size={19} strokeWidth={1.5} />}
            </IconButton>
          </div>
        </div>
      </motion.header>
      <MobileMenu />
    </>
  )
}

function IconButton({
  children,
  label,
  onClick,
  className = '',
}: {
  children: React.ReactNode
  label: string
  onClick: () => void
  className?: string
}) {
  return (
    <button aria-label={label} onClick={onClick} className={`grid h-10 w-10 place-items-center text-bone/80 hover:text-bone ${className}`}>
      {children}
    </button>
  )
}

function Dot({ n }: { n: number }) {
  return (
    <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-sand px-1 text-[9px] font-semibold text-ink">
      {n}
    </span>
  )
}

function MobileMenu() {
  const { menuOpen, setMenuOpen } = useUi()
  const { pathname } = useLocation()

  useEffect(() => setMenuOpen(false), [pathname, setMenuOpen])

  return (
    <AnimatePresence>
      {menuOpen && (
        <motion.div
          initial={{ clipPath: 'inset(0 0 100% 0)' }}
          animate={{ clipPath: 'inset(0 0 0% 0)' }}
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-40 flex flex-col justify-between bg-ink px-4 pb-10 pt-24 lg:hidden"
        >
          <nav className="flex flex-col">
            {[...NAV_LINKS, { to: '/wishlist', label: 'Wishlist' }, { to: '/track', label: 'Track Order' }, { to: '/account', label: 'Account' }].map((l, i) => (
              <motion.div
                key={l.to}
                initial={{ y: 40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.25 + i * 0.05, duration: 0.6 }}
                className="border-b border-line"
              >
                <NavLink to={l.to} end className="display flex items-center justify-between py-3 text-5xl">
                  {({ isActive }) => (
                    <>
                      <span className={isActive ? 'text-bone' : 'text-bone/50'}>{l.label}</span>
                      <span className="label text-mute">0{i + 1}</span>
                    </>
                  )}
                </NavLink>
              </motion.div>
            ))}
          </nav>
          <p className="label text-mute">Free shipping over $150 · 30-day returns</p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
