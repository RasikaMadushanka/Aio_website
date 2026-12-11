import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { Check, Eye, Heart, ShoppingBag, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { discountPercent, img, isAvailable, money } from '../../data/format'
import { categoryName } from '../../store/settings'
import { useFinePointer } from '../../hooks/useMedia'
import { useCart } from '../../store/cart'
import { useUi } from '../../store/ui'
import { useWishlist } from '../../store/wishlist'
import type { Product } from '../../types'
import { Badge, Rating } from '../ui/controls'

/** Editorial product card with a 3D tilt preview, image swap and quick actions. */
export function ProductCard({ product, priority }: { product: Product; priority?: boolean }) {
  const fine = useFinePointer()
  const [hover, setHover] = useState(false)
  const [color, setColor] = useState(product.colors[0]?.name)
  const add = useCart((s) => s.add)
  const { setCartOpen, setQuickView, toast } = useUi()
  const toggleWish = useWishlist((s) => s.toggle)
  const wished = useWishlist((s) => s.items.some((p) => p.id === product.id))

  const mx = useMotionValue(0.5)
  const my = useMotionValue(0.5)
  const rotateX = useSpring(useTransform(my, [0, 1], [7, -7]), { stiffness: 160, damping: 18 })
  const rotateY = useSpring(useTransform(mx, [0, 1], [-9, 9]), { stiffness: 160, damping: 18 })
  const glare = useTransform(mx, (x) => `radial-gradient(circle at ${x * 100}% 30%, rgba(255,255,255,.18), transparent 55%)`)

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!fine) return
    const r = e.currentTarget.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width)
    my.set((e.clientY - r.top) / r.height)
  }
  const onLeave = () => {
    setHover(false)
    mx.set(0.5)
    my.set(0.5)
  }

  const [picking, setPicking] = useState(false)
  const [added, setAdded] = useState<string | null>(null)
  const soldOut = !isAvailable(product)
  const off = discountPercent(product)

  const addSize = (size: string) => {
    add(product, { color: color ?? '', size })
    setAdded(size)
    toast(`${product.name} · ${size} added to bag`)
    setTimeout(() => {
      setAdded(null)
      setPicking(false)
      setCartOpen(true)
    }, 900)
  }

  const startAdd = () => {
    if (soldOut) return
    if (product.sizes.length === 1) addSize(product.sizes[0])
    else setPicking(true)
  }

  const second = product.images[1]

  return (
    <div className="group" style={{ perspective: 1000 }}>
      <motion.div
        onMouseMove={onMove}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={onLeave}
        style={{ rotateX, rotateY }}
        className="relative overflow-hidden"
      >
        <Link
          to={`/product/${product.slug}`}
          className="relative block aspect-[4/5] overflow-hidden bg-char"
          data-cursor="view"
        >
          <img
            src={img(product.images[0], 700)}
            alt={product.name}
            loading={priority ? 'eager' : 'lazy'}
            className={`absolute inset-0 h-full w-full object-cover transition-all duration-[1.2s] ease-luxe ${
              hover ? 'scale-110' : 'scale-100'
            } ${hover && second ? 'opacity-0' : 'opacity-100'}`}
          />
          {second && (
            <img
              src={img(second, 700)}
              alt=""
              loading="lazy"
              className={`absolute inset-0 h-full w-full object-cover transition-all duration-[1.2s] ease-luxe ${
                hover ? 'scale-105 opacity-100' : 'scale-115 opacity-0'
              }`}
            />
          )}
          {/* moving glare for the 3D tilt */}
          <motion.span
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            style={{ background: glare }}
          />
          <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
            {soldOut ? (
              <span className="label bg-ink/80 px-2 py-1 text-[9px] text-bone backdrop-blur">Out of stock</span>
            ) : (
              <>
                {off > 0 && <span className="label bg-signal px-2 py-1 text-[10px] text-bone">−{off}%</span>}
                {product.badge && !(off > 0 && product.badge === 'sale') && <Badge badge={product.badge} />}
              </>
            )}
          </div>
          {soldOut && <span className="absolute inset-0 bg-ink/35" aria-hidden />}
        </Link>

        <div className="absolute right-3 top-3 flex flex-col gap-2">
          <button
            aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
            onClick={() => {
              toggleWish(product)
              toast(wished ? 'Removed from wishlist' : 'Saved to wishlist')
            }}
            className="grid h-9 w-9 place-items-center bg-ink/60 backdrop-blur transition-colors hover:bg-bone hover:text-ink"
          >
            <Heart size={14} className={wished ? 'fill-current' : ''} />
          </button>
          <button
            aria-label="Quick view"
            onClick={() => setQuickView(product)}
            className="grid h-9 w-9 place-items-center bg-ink/60 backdrop-blur transition-colors hover:bg-bone hover:text-ink"
          >
            <Eye size={14} />
          </button>
        </div>

        {/* Quick add: always visible, size chosen explicitly */}
        <AnimatePresence initial={false}>
          {!picking && (
            <motion.button
              key="add"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              onClick={startAdd}
              disabled={soldOut}
              aria-label={soldOut ? `${product.name} is sold out` : `Add ${product.name} to bag`}
              className="label absolute bottom-3 right-3 flex h-10 items-center gap-2 bg-bone px-3.5 text-[10px] text-ink shadow-lg transition-colors hover:bg-sand disabled:bg-graphite disabled:text-mute"
            >
              {soldOut ? 'Out of stock' : (<><ShoppingBag size={14} strokeWidth={1.75} /> Add</>)}
            </motion.button>
          )}
          {picking && (
            <motion.div
              key="sizes"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-0 bottom-0 border-t border-line bg-ink/95 p-3 backdrop-blur-md"
              role="dialog"
              aria-label={`Choose a size for ${product.name}`}
            >
              {added ? (
                <p className="label flex h-[72px] items-center justify-center gap-2 text-sand">
                  <Check size={15} /> Added · size {added}
                </p>
              ) : (
                <>
                  <div className="mb-2 flex items-center justify-between">
                    <p className="label text-[10px] text-mute">
                      Select size{color ? ` · ${color}` : ''}
                    </p>
                    <button onClick={() => setPicking(false)} aria-label="Close size picker" className="grid h-6 w-6 place-items-center text-mute hover:text-bone">
                      <X size={14} />
                    </button>
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    {product.sizes.map((s) => (
                      <button
                        key={s}
                        onClick={() => addSize(s)}
                        className="label border border-line py-2.5 text-[10px] transition-colors hover:border-bone hover:bg-bone hover:text-ink"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="label mb-1.5 text-[10px] text-mute">{categoryName(product.category)}</p>
          <Link to={`/product/${product.slug}`} className="block truncate text-sm font-medium hover:text-sand">
            {product.name}
          </Link>
          <div className="mt-1.5">
            <Rating value={product.rating} count={product.reviews_count} />
          </div>
        </div>
        <div className="shrink-0 text-right">
          <p className={`text-sm ${off ? 'font-medium text-signal' : ''}`}>{money(product.price)}</p>
          {off > 0 && <p className="text-xs text-mute line-through">{money(product.compare_price!)}</p>}
        </div>
      </div>
      <div className="mt-3 flex gap-1.5">
        {product.colors.map((c) => (
          <button
            key={c.name}
            aria-label={c.name}
            title={c.name}
            onClick={() => setColor(c.name)}
            className={`h-3 w-3 rounded-full ring-offset-2 ring-offset-ink transition ${color === c.name ? 'ring-1 ring-bone' : ''}`}
            style={{ background: c.hex }}
          />
        ))}
      </div>
    </div>
  )
}

export function ProductCardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[4/5] bg-char" />
      <div className="mt-4 h-3 w-2/3 bg-char" />
      <div className="mt-2 h-3 w-1/3 bg-char" />
    </div>
  )
}
