import { AnimatePresence, motion } from 'framer-motion'
import { ChevronRight, Heart, Minus, Plus, RotateCcw, Ruler, ShieldCheck, Truck } from 'lucide-react'
import { lazy, Suspense, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ProductCard } from '../components/shop/ProductCard'
import { Badge, ColorSwatches, PriceTag, QuantityControl, Rating, SizeSelector, Spinner } from '../components/ui/controls'
import { img, isAvailable, money } from '../data/format'
import { categoryName } from '../store/settings'
import { useAsync } from '../hooks/useAsync'
import { fetchProduct, fetchProducts } from '../services/catalog'
import { useCart } from '../store/cart'
import { useUi } from '../store/ui'
import { useWishlist } from '../store/wishlist'
import NotFound from './NotFound'

const ProductViewer = lazy(() => import('../three/ProductViewer'))
const ease = [0.22, 1, 0.36, 1] as const

export default function ProductDetail() {
  const { slug = '' } = useParams()
  const { data: product, loading, error } = useAsync(() => fetchProduct(slug), [slug])
  const { data: related } = useAsync(
    async () => (product ? (await fetchProducts({ category: product.category })).filter((p) => p.id !== product.id).slice(0, 4) : []),
    [product?.id],
  )

  const [color, setColor] = useState('')
  const [size, setSize] = useState('')
  const [qty, setQty] = useState(1)
  const [sizeError, setSizeError] = useState(false)
  const [openPanel, setOpenPanel] = useState<string | null>('description')
  const add = useCart((s) => s.add)
  const { toast, setCartOpen } = useUi()
  const toggleWish = useWishlist((s) => s.toggle)
  const wished = useWishlist((s) => !!product && s.items.some((p) => p.id === product.id))

  useEffect(() => {
    if (product) {
      setColor(product.colors[0]?.name ?? '')
      setSize('')
      setQty(1)
    }
  }, [product])

  if (loading)
    return (
      <div className="grid min-h-screen place-items-center">
        <Spinner />
      </div>
    )
  if (error || !product) return <NotFound />

  const hex = product.colors.find((c) => c.name === color)?.hex
  const inStock = isAvailable(product)

  const addToBag = () => {
    if (!size) {
      setSizeError(true)
      return
    }
    add(product, { color, size, quantity: qty })
    toast(`${product.name} added to bag`)
    setCartOpen(true)
  }

  const panels = [
    { id: 'description', title: 'Description', body: product.description },
    { id: 'materials', title: 'Materials & Care', body: `${product.materials ?? ''} Cool wash inside out. Do not tumble dry. Iron on low.` },
    { id: 'size', title: 'Size Guide', body: 'Fits true to size with a relaxed cut. Model is 185cm and wears size M. Size down for a closer fit.' },
    { id: 'shipping', title: 'Shipping & Returns', body: 'Delivered to all 25 districts in Sri Lanka — the charge for your district is shown at checkout. Track your order from processing to hand-over. Free returns within 30 days.' },
  ]

  return (
    <div className="pt-20 md:pt-24">
      <nav className="container-x label flex items-center gap-2 py-4 text-[10px] text-mute" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-bone">Home</Link>
        <ChevronRight size={10} />
        <Link to="/shop" className="hover:text-bone">Shop</Link>
        <ChevronRight size={10} />
        <Link to={`/shop?category=${product.category}`} className="hover:text-bone">
          {categoryName(product.category)}
        </Link>
        <ChevronRight size={10} />
        <span className="truncate text-bone">{product.name}</span>
      </nav>

      <div className="container-x grid gap-8 pb-24 lg:grid-cols-12 lg:gap-10">
        {/* Viewer + gallery */}
        <div className="lg:col-span-7">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease }}
            className="display mb-6 text-5xl text-sand/90 md:text-7xl lg:hidden"
          >
            {product.name}
          </motion.h1>
          <div className="lg:sticky lg:top-24">
            <Suspense fallback={<div className="aspect-[4/5] bg-char md:aspect-square" />}>
              <ProductViewer product={product} color={hex} className="aspect-[4/5] md:aspect-square" />
            </Suspense>
            <div className="mt-3 grid grid-cols-4 gap-3">
              {product.images.slice(0, 4).map((src, i) => (
                <div key={src} className="aspect-[4/5] overflow-hidden bg-char">
                  <motion.img
                    initial={{ opacity: 0, scale: 1.1 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.9, delay: 0.2 + i * 0.08, ease }}
                    src={img(src, 400)}
                    alt={`${product.name} view ${i + 1}`}
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-24">
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease, delay: 0.1 }}>
              <div className="mb-4 flex items-center gap-3">
                <Badge badge={product.badge} />
                {product.collection && (
                  <Link to={`/shop?collection=${product.collection.slug}`} className="label text-[10px] text-mute hover:text-bone">
                    {product.collection.name}
                  </Link>
                )}
              </div>
              <h1 className="display hidden text-6xl leading-[0.9] lg:block xl:text-7xl">{product.name}</h1>
              <div className="mt-5">
                <PriceTag price={product.price} compare={product.compare_price} size="lg" />
                {product.compare_price && product.compare_price > product.price && (
                  <p className="mt-1.5 text-xs text-signal">You save {money(product.compare_price - product.price)}</p>
                )}
              </div>
              <div className="mt-3">
                <Rating value={product.rating} count={product.reviews_count} />
              </div>
            </motion.div>

            <div className="frame mt-8 space-y-7 p-5 md:p-6">
              <div>
                <p className="label mb-3 text-mute">
                  Colour — <span className="text-bone">{color}</span>
                </p>
                <ColorSwatches colors={product.colors} value={color} onChange={setColor} />
              </div>
              <div>
                <p className="label mb-3 flex items-center justify-between text-mute">
                  <span className={sizeError ? 'text-signal' : ''}>{sizeError ? 'Please select a size' : 'Select size'}</span>
                  <button onClick={() => setOpenPanel('size')} className="inline-flex items-center gap-1 underline-offset-4 hover:text-bone hover:underline">
                    <Ruler size={12} /> Size guide
                  </button>
                </p>
                <SizeSelector
                  sizes={product.sizes}
                  value={size}
                  onChange={(s) => {
                    setSize(s)
                    setSizeError(false)
                  }}
                />
              </div>
              <div className="flex gap-2">
                <QuantityControl value={qty} onChange={setQty} max={Math.max(1, product.stock)} />
                <button
                  onClick={addToBag}
                  disabled={!inStock}
                  className="label flex h-12 flex-1 items-center justify-between bg-bone px-5 text-ink transition-colors hover:bg-sand disabled:bg-graphite disabled:text-mute"
                >
                  <span>{inStock ? 'Add to bag' : 'Out of stock'}</span>
                  <span>{money(product.price * qty)}</span>
                </button>
                <button
                  onClick={() => {
                    toggleWish(product)
                    toast(wished ? 'Removed from wishlist' : 'Saved to wishlist')
                  }}
                  aria-label="Save to wishlist"
                  className="grid h-12 w-12 shrink-0 place-items-center border border-line hover:border-bone"
                >
                  <Heart size={16} className={wished ? 'fill-current' : ''} />
                </button>
              </div>
              <p className={`label text-[10px] ${product.stock < 10 ? 'text-signal' : 'text-mute'}`}>
                {inStock ? (product.stock < 10 ? `Only ${product.stock} left` : 'In stock — ships in 24h') : 'Out of stock — check back soon'}
              </p>
            </div>

            <div className="mt-6 divide-y divide-line border-y border-line">
              {panels.map((p) => (
                <div key={p.id}>
                  <button
                    onClick={() => setOpenPanel(openPanel === p.id ? null : p.id)}
                    className="label flex w-full items-center justify-between py-4"
                    aria-expanded={openPanel === p.id}
                  >
                    {p.title}
                    {openPanel === p.id ? <Minus size={13} /> : <Plus size={13} />}
                  </button>
                  <AnimatePresence initial={false}>
                    {openPanel === p.id && (
                      <motion.p
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.4, ease }}
                        className="overflow-hidden pb-4 font-serif text-lg leading-relaxed text-bone/80"
                      >
                        {p.body}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>

            <div className="label mt-6 grid grid-cols-3 gap-3 text-center text-[9px] text-mute">
              <span className="flex flex-col items-center gap-2"><Truck size={16} strokeWidth={1.25} /> Express delivery</span>
              <span className="flex flex-col items-center gap-2"><RotateCcw size={16} strokeWidth={1.25} /> 30-day returns</span>
              <span className="flex flex-col items-center gap-2"><ShieldCheck size={16} strokeWidth={1.25} /> Secure checkout</span>
            </div>
          </div>
        </div>
      </div>

      {related && related.length > 0 && (
        <section className="container-x border-t border-line py-20">
          <h2 className="display mb-10 text-5xl md:text-7xl">You may also like</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
