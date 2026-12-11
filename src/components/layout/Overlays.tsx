import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Search, ShoppingBag, Trash2, X } from 'lucide-react'
import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { stopScroll } from '../../animations/SmoothScroll'
import { img, isAvailable, money } from '../../data/format'
import { fetchProducts } from '../../services/catalog'
import { cartSubtotal, useCart } from '../../store/cart'
import { useCustomerAuth } from '../../store/auth'
import { categoryName, useSettings } from '../../store/settings'
import { useUi } from '../../store/ui'
import type { Product } from '../../types'
import { ColorSwatches, PriceTag, QuantityControl, Rating, SizeSelector } from '../ui/controls'
import { MagneticButton } from '../ui/MagneticButton'

const ProductViewer = lazy(() => import('../../three/ProductViewer'))
const ease = [0.22, 1, 0.36, 1] as const

function useLockScroll(locked: boolean) {
  useEffect(() => {
    stopScroll(locked)
    document.body.style.overflow = locked ? 'hidden' : ''
    return () => {
      stopScroll(false)
      document.body.style.overflow = ''
    }
  }, [locked])
}

function useEscape(open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, close])
}

function Backdrop({ onClick }: { onClick: () => void }) {
  return (
    <motion.div
      className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClick}
    />
  )
}

/* ------------------------------- Cart -------------------------------- */

export function CartDrawer() {
  const open = useUi((s) => s.cartOpen)
  const setOpen = useUi((s) => s.setCartOpen)
  const { items, setQuantity, remove } = useCart()
  const subtotal = cartSubtotal(items)
  const freeFrom = useSettings((s) => s.free_shipping_from)
  const freeUnlocked = freeFrom > 0 && subtotal >= freeFrom
  const signedIn = useCustomerAuth((s) => !!s.user)
  const navigate = useNavigate()
  const close = () => setOpen(false)
  useLockScroll(open)
  useEscape(open, close)

  const progress = freeFrom > 0 ? Math.min(100, (subtotal / freeFrom) * 100) : 0

  return (
    <AnimatePresence>
      {open && (
        <>
          <Backdrop onClick={close} />
          <motion.aside
            className="fixed inset-y-0 right-0 z-[80] flex w-full max-w-md flex-col border-l border-line bg-ink"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.7, ease }}
            aria-label="Shopping bag"
            data-lenis-prevent
          >
            <div className="flex items-center justify-between border-b border-line p-5">
              <p className="label">Your bag ({items.length})</p>
              <button onClick={close} aria-label="Close bag" className="grid h-9 w-9 place-items-center hover:bg-white/5">
                <X size={18} />
              </button>
            </div>

            <div className="border-b border-line px-5 py-4">
              <p className="label mb-2 text-[10px] text-mute">
                {freeFrom <= 0
                  ? 'Delivery priced by district at checkout'
                  : freeUnlocked
                    ? 'You have unlocked free island-wide delivery'
                    : `${money(freeFrom - subtotal)} away from free delivery`}
              </p>
              <div className="h-px bg-line">
                <motion.div className="h-px bg-sand" animate={{ width: `${progress}%` }} transition={{ duration: 0.8, ease }} />
              </div>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-6 p-8 text-center">
                <ShoppingBag size={40} strokeWidth={1} className="text-mute" />
                <p className="font-serif text-3xl italic">Your bag is empty.</p>
                <MagneticButton
                  onClick={() => {
                    close()
                    navigate('/shop')
                  }}
                >
                  Explore the shop <ArrowRight size={14} />
                </MagneticButton>
              </div>
            ) : (
              <ul className="flex-1 divide-y divide-line overflow-y-auto">
                <AnimatePresence initial={false}>
                  {items.map((item) => (
                    <motion.li
                      key={item.key}
                      layout
                      initial={{ opacity: 0, x: 40 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 40, height: 0 }}
                      transition={{ duration: 0.5, ease }}
                      className="flex gap-4 p-5"
                    >
                      <Link to={`/product/${item.slug}`} onClick={close} className="h-28 w-22 shrink-0 overflow-hidden bg-char">
                        <img src={img(item.image, 240)} alt={item.name} className="h-full w-full object-cover" />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex justify-between gap-3">
                          <p className="truncate text-sm">{item.name}</p>
                          <p className="text-sm">{money(item.price * item.quantity)}</p>
                        </div>
                        <p className="label mt-1 text-[10px] text-mute">
                          {item.color} · {item.size}
                        </p>
                        <div className="mt-auto flex items-center justify-between">
                          <QuantityControl small value={item.quantity} max={item.stock} onChange={(n) => setQuantity(item.key, n)} />
                          <button
                            onClick={() => remove(item.key)}
                            aria-label={`Remove ${item.name}`}
                            className="grid h-8 w-8 place-items-center text-mute hover:text-signal"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}

            {items.length > 0 && (
              <div className="space-y-3 border-t border-line p-5">
                <Row label="Delivery" value={freeUnlocked ? 'Free' : 'By district at checkout'} />
                <Row label="Subtotal" value={money(subtotal)} strong />
                <button
                  onClick={() => {
                    close()
                    navigate('/checkout')
                  }}
                  className="label mt-2 flex w-full items-center justify-between bg-bone px-5 py-4 text-ink transition-colors hover:bg-sand"
                >
                  <span>{signedIn ? 'Checkout' : 'Sign in & checkout'}</span> <span>{money(subtotal)}</span>
                </button>
                <Link to="/cart" onClick={close} className="label block text-center text-mute hover:text-bone">
                  View full bag
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between text-sm ${strong ? 'border-t border-line pt-3 font-medium' : 'text-mute'}`}>
      <span>{label}</span>
      <span className={strong ? 'text-bone' : ''}>{value}</span>
    </div>
  )
}

/* ------------------------------ Search ------------------------------- */

export function SearchOverlay() {
  const open = useUi((s) => s.searchOpen)
  const setOpen = useUi((s) => s.setSearchOpen)
  const [query, setQuery] = useState('')
  const [all, setAll] = useState<Product[]>([])
  const navigate = useNavigate()
  const close = () => setOpen(false)
  useLockScroll(open)
  useEscape(open, close)

  useEffect(() => {
    if (open && all.length === 0) fetchProducts().then(setAll).catch(() => undefined)
    if (!open) setQuery('')
  }, [open, all.length])

  const results = useMemo(() => {
    const q = query.toLowerCase().trim()
    if (!q) return []
    return all
      .filter((p) => `${p.name} ${p.category} ${categoryName(p.category)} ${p.gender}`.toLowerCase().includes(q))
      .slice(0, 6)
  }, [query, all])

  return (
    <AnimatePresence>
      {open && (
        <>
          <Backdrop onClick={close} />
          <motion.div
            className="fixed inset-x-0 top-0 z-[80] border-b border-line bg-ink"
            initial={{ y: '-100%' }}
            animate={{ y: 0 }}
            exit={{ y: '-100%' }}
            transition={{ duration: 0.7, ease }}
            data-lenis-prevent
          >
            <div className="container-x py-8 md:py-12">
              <div className="flex items-center justify-between">
                <p className="label text-mute">Search the store</p>
                <button onClick={close} aria-label="Close search" className="grid h-9 w-9 place-items-center hover:bg-white/5">
                  <X size={18} />
                </button>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  if (!query.trim()) return
                  close()
                  navigate(`/shop?search=${encodeURIComponent(query.trim())}`)
                }}
                className="mt-6 flex items-center gap-4 border-b border-bone/30 pb-3"
              >
                <Search size={22} strokeWidth={1.25} className="text-mute" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Hoodies, leather, denim…"
                  className="w-full bg-transparent font-serif text-3xl italic outline-none placeholder:text-graphite md:text-5xl"
                />
              </form>

              <div className="mt-6 flex flex-wrap gap-2">
                {['Hoodie', 'Jacket', 'Tee', 'Denim', 'Dress', 'Knit'].map((s) => (
                  <button key={s} onClick={() => setQuery(s)} className="label border border-line px-3 py-1.5 text-mute hover:border-bone hover:text-bone">
                    {s}
                  </button>
                ))}
              </div>

              {results.length > 0 && (
                <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-6">
                  {results.map((p, i) => (
                    <motion.li key={p.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                      <Link to={`/product/${p.slug}`} onClick={close} className="group block">
                        <div className="aspect-[4/5] overflow-hidden bg-char">
                          <img src={img(p.images[0], 400)} alt={p.name} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                        </div>
                        <p className="mt-2 truncate text-sm">{p.name}</p>
                        <p className="text-xs text-mute">{money(p.price)}</p>
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              )}
              {query && results.length === 0 && <p className="mt-8 text-mute">No pieces match “{query}”.</p>}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

/* ---------------------------- Quick view ----------------------------- */

export function QuickView() {
  const product = useUi((s) => s.quickView)
  const setQuickView = useUi((s) => s.setQuickView)
  const close = () => setQuickView(null)
  useLockScroll(!!product)
  useEscape(!!product, close)

  return (
    <AnimatePresence>
      {product && (
        <>
          <Backdrop onClick={close} />
          <motion.div
            className="fixed inset-x-4 top-1/2 z-[80] mx-auto grid max-h-[90vh] max-w-5xl overflow-y-auto border border-line bg-ink md:grid-cols-2"
            initial={{ opacity: 0, scale: 0.96, y: '-46%' }}
            animate={{ opacity: 1, scale: 1, y: '-50%' }}
            exit={{ opacity: 0, scale: 0.96, y: '-46%' }}
            transition={{ duration: 0.5, ease }}
            role="dialog"
            aria-label={`Quick view: ${product.name}`}
            data-lenis-prevent
          >
            <QuickViewBody product={product} close={close} />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

function QuickViewBody({ product, close }: { product: Product; close: () => void }) {
  const [color, setColor] = useState(product.colors[0]?.name ?? '')
  const [size, setSize] = useState('')
  const [qty, setQty] = useState(1)
  const add = useCart((s) => s.add)
  const { toast, setCartOpen } = useUi()
  const hex = product.colors.find((c) => c.name === color)?.hex

  return (
    <>
      <Suspense fallback={<div className="aspect-square bg-char" />}>
        <ProductViewer product={product} color={hex} compact className="aspect-square md:aspect-auto md:min-h-[540px]" />
      </Suspense>
      <div className="relative flex flex-col gap-6 p-6 md:p-10">
        <button onClick={close} aria-label="Close quick view" className="absolute right-4 top-4 grid h-9 w-9 place-items-center hover:bg-white/5">
          <X size={18} />
        </button>
        <div>
          <p className="label mb-3 text-mute">{categoryName(product.category)}</p>
          <h3 className="display text-4xl md:text-5xl">{product.name}</h3>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <PriceTag price={product.price} compare={product.compare_price} />
            <Rating value={product.rating} count={product.reviews_count} />
          </div>
        </div>
        <p className="text-sm leading-relaxed text-mute">{product.description}</p>
        <div>
          <p className="label mb-3 text-mute">
            Colour — <span className="text-bone">{color}</span>
          </p>
          <ColorSwatches colors={product.colors} value={color} onChange={setColor} />
        </div>
        <div>
          <p className="label mb-3 text-mute">Size</p>
          <SizeSelector sizes={product.sizes} value={size} onChange={setSize} />
        </div>
        <div className="mt-auto flex gap-3">
          <QuantityControl value={qty} onChange={setQty} max={product.stock} />
          <button
            disabled={!size || !isAvailable(product)}
            onClick={() => {
              add(product, { color, size, quantity: qty })
              toast(`${product.name} added to bag`)
              close()
              setCartOpen(true)
            }}
            className="label flex flex-1 items-center justify-between bg-bone px-5 text-ink transition-colors hover:bg-sand disabled:opacity-40"
          >
            {!isAvailable(product) ? 'Out of stock' : size ? 'Add to bag' : 'Select a size'} <span>{money(product.price * qty)}</span>
          </button>
        </div>
        <Link to={`/product/${product.slug}`} onClick={close} className="label text-mute underline-offset-4 hover:text-bone hover:underline">
          View full details
        </Link>
      </div>
    </>
  )
}

/* ------------------------------ Toasts ------------------------------- */

export function Toasts() {
  const toasts = useUi((s) => s.toasts)
  return (
    <div className="pointer-events-none fixed bottom-6 left-1/2 z-[95] flex -translate-x-1/2 flex-col items-center gap-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10 }}
            className="label border border-line bg-char px-5 py-3 text-bone shadow-2xl"
          >
            {t.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
