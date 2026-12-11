import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, Check, Heart, Ruler, Truck } from 'lucide-react'
import { lazy, Suspense, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from '../../animations/gsap'
import { Reveal, SplitText, staggerChild, staggerParent } from '../../animations/Reveal'
import { img, isAvailable, money } from '../../data/format'
import { categoryName } from '../../store/settings'
import { useAsync } from '../../hooks/useAsync'
import { useReducedMotion } from '../../hooks/useMedia'
import { fetchProducts, subscribeNewsletter } from '../../services/catalog'
import { useCart } from '../../store/cart'
import { useUi } from '../../store/ui'
import { useWishlist } from '../../store/wishlist'
import type { Product } from '../../types'
import { ProductCard, ProductCardSkeleton } from '../shop/ProductCard'
import { Badge, ColorSwatches, PriceTag, Rating, SectionHeading, SizeSelector, Spinner } from '../ui/controls'
import { ImageReveal } from '../ui/ImageReveal'
import { MagneticButton } from '../ui/MagneticButton'

const ProductViewer = lazy(() => import('../../three/ProductViewer'))
const ease = [0.22, 1, 0.36, 1] as const

/* ------------------------------ Marquee ------------------------------ */

export function Marquee() {
  const words = ['Heavyweight Cotton', 'Japanese Selvedge', 'Italian Merino', 'Vegetable-Tanned Leather', 'Made to Last', 'Free Shipping over $150']
  const row = [...words, ...words]
  return (
    <div className="relative z-10 overflow-hidden border-y border-line bg-ink py-5">
      <div className="animate-marquee flex w-max gap-10 whitespace-nowrap">
        {row.map((w, i) => (
          <span key={i} className="flex items-center gap-10">
            <span className="display text-3xl text-bone/90 md:text-4xl">{w}</span>
            <span className="text-sand">✦</span>
          </span>
        ))}
      </div>
    </div>
  )
}

/* ------------------------ Featured collection ------------------------ */

export function FeaturedCollection() {
  const { data, loading } = useAsync(() => fetchProducts({ featured: true }), [])
  return (
    <section className="container-x py-24 md:py-36">
      <SectionHeading eyebrow="01 — Featured Collection" title="The Signature Edit">
        <div className="max-w-sm">
          <p className="mb-6 text-sm leading-relaxed text-mute">
            Pieces our studio is proudest of this season. Hover to tilt, open Quick View to turn each one in 3D.
          </p>
          <Link to="/shop" className="label inline-flex items-center gap-2 border-b border-bone pb-1 hover:text-sand">
            View all <ArrowRight size={13} />
          </Link>
        </div>
      </SectionHeading>

      <motion.div
        variants={staggerParent}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-10%' }}
        className="grid grid-cols-2 gap-x-4 gap-y-12 md:gap-x-6 lg:grid-cols-4"
      >
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
          : data?.slice(0, 8).map((p, i) => (
              <motion.div key={p.id} variants={staggerChild} className={i % 4 === 1 || i % 4 === 3 ? 'lg:mt-16' : ''}>
                <ProductCard product={p} priority={i < 4} />
              </motion.div>
            ))}
      </motion.div>
    </section>
  )
}

/* --------------------- Interactive 3D showcase ----------------------- */

const SHOWCASE_SLUGS = ['essential-heavyweight-tee', 'cloud-fleece-hoodie', 'field-utility-jacket', 'selvedge-straight-jean']
const SHOWCASE_TABS = ['T-Shirt', 'Hoodie', 'Jacket', 'Trousers']

export function Showcase() {
  const { data } = useAsync(() => fetchProducts(), [])
  const products = useMemo(
    () => SHOWCASE_SLUGS.map((s) => data?.find((p) => p.slug === s)).filter(Boolean) as Product[],
    [data],
  )
  const [index, setIndex] = useState(0)
  const product = products[index]

  return (
    <section className="relative border-y border-line bg-char/40 py-24 md:py-32">
      <div className="container-x">
        <SectionHeading eyebrow="02 — 3D Fitting Room" title="Turn it. Zoom it.">
          <div className="flex flex-wrap gap-1" role="tablist" aria-label="Choose a garment">
            {SHOWCASE_TABS.map((t, i) => (
              <button
                key={t}
                role="tab"
                aria-selected={i === index}
                onClick={() => setIndex(i)}
                className={`label relative px-4 py-2.5 transition-colors ${i === index ? 'text-ink' : 'text-bone/60 hover:text-bone'}`}
              >
                {i === index && <motion.span layoutId="showcase-tab" className="absolute inset-0 bg-bone" transition={{ duration: 0.5, ease }} />}
                <span className="relative">{t}</span>
              </button>
            ))}
          </div>
        </SectionHeading>

        {product ? <ShowcaseStage key={product.id} product={product} /> : <div className="aspect-[16/9] animate-pulse bg-char" />}
      </div>
    </section>
  )
}

function ShowcaseStage({ product }: { product: Product }) {
  const [color, setColor] = useState(product.colors[0].name)
  const [size, setSize] = useState('')
  const add = useCart((s) => s.add)
  const { toast, setCartOpen } = useUi()
  const toggleWish = useWishlist((s) => s.toggle)
  const wished = useWishlist((s) => s.items.some((p) => p.id === product.id))
  const hex = product.colors.find((c) => c.name === color)?.hex

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="grid gap-6 lg:grid-cols-12"
    >
      <div className="relative lg:col-span-8">
        <Suspense fallback={<div className="aspect-[4/5] bg-char md:aspect-[16/11]" />}>
          <ProductViewer product={product} color={hex} className="aspect-[4/5] md:aspect-[16/11]" />
        </Suspense>
      </div>

      <div className="flex flex-col gap-4 lg:col-span-4">
        <div className="frame bg-ink p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="label mb-2 text-[10px] text-mute">{categoryName(product.category)}</p>
              <h3 className="display text-4xl">{product.name}</h3>
            </div>
            <Badge badge={product.badge} />
          </div>
          <div className="mt-4 flex items-center justify-between">
            <PriceTag price={product.price} compare={product.compare_price} />
            <Rating value={product.rating} count={product.reviews_count} />
          </div>
          <p className="mt-4 text-sm leading-relaxed text-mute">{product.description}</p>
        </div>

        <div className="frame bg-ink p-6">
          <p className="label mb-3 text-mute">
            Colour — <span className="text-bone">{color}</span>
          </p>
          <ColorSwatches colors={product.colors} value={color} onChange={setColor} />
          <p className="label mb-3 mt-6 flex justify-between text-mute">
            Size <span className="inline-flex items-center gap-1"><Ruler size={12} /> Model wears M</span>
          </p>
          <SizeSelector sizes={product.sizes} value={size} onChange={setSize} />
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => {
              toggleWish(product)
              toast(wished ? 'Removed from wishlist' : 'Saved to wishlist')
            }}
            aria-label="Save to wishlist"
            className="label grid h-14 w-14 shrink-0 place-items-center border border-line hover:border-bone"
          >
            <Heart size={16} className={wished ? 'fill-current' : ''} />
          </button>
          <button
            disabled={!size || !isAvailable(product)}
            onClick={() => {
              add(product, { color, size })
              toast(`${product.name} added to bag`)
              setCartOpen(true)
            }}
            className="label flex h-14 flex-1 items-center justify-between bg-signal px-5 text-bone transition-colors hover:bg-bone hover:text-ink disabled:bg-graphite disabled:text-mute"
          >
            <span>{!isAvailable(product) ? 'Out of stock' : size ? 'Add to cart' : 'Select size'}</span>
            <span>—</span>
            <span>{money(product.price)}</span>
          </button>
        </div>
        <p className="label flex items-center gap-2 text-[10px] text-mute">
          <Truck size={13} /> Ships in 24h · Free returns within 30 days
        </p>
        <Link to={`/product/${product.slug}`} className="label inline-flex items-center gap-2 text-mute hover:text-bone">
          Full product details <ArrowUpRight size={13} />
        </Link>
      </div>
    </motion.div>
  )
}

/* ---------------------------- New arrivals --------------------------- */

export function NewArrivals() {
  const { data, loading } = useAsync(() => fetchProducts(), [])
  const [tab, setTab] = useState<'all' | 'men' | 'women'>('all')
  const list = useMemo(() => {
    const items = (data ?? []).filter((p) => p.badge === 'new' || p.badge === 'sale')
    return items.filter((p) => tab === 'all' || p.gender === tab || p.gender === 'unisex').slice(0, 8)
  }, [data, tab])

  return (
    <section className="container-x py-24 md:py-36">
      <SectionHeading eyebrow="03 — Just Landed" title="New Arrivals">
        <div className="flex gap-6">
          {(['all', 'men', 'women'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`label relative pb-1 transition-colors ${tab === t ? 'text-bone' : 'text-mute hover:text-bone'}`}
            >
              {t}
              {tab === t && <motion.span layoutId="arrivals-tab" className="absolute inset-x-0 bottom-0 h-px bg-bone" />}
            </button>
          ))}
        </div>
      </SectionHeading>

      <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
        {loading && Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
        <AnimatePresence mode="popLayout">
          {list.map((p, i) => (
            <motion.div
              key={p.id}
              layout
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.7, ease, delay: i * 0.05 }}
            >
              <ProductCard product={p} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </section>
  )
}

/* ------------------------ Full-screen campaign ----------------------- */

export function Campaign() {
  const root = useRef<HTMLElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  useLayoutEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: 'top top', end: '+=140%', scrub: 1, pin: true },
      })
      tl.fromTo(frame.current, { clipPath: 'inset(18% 30% 18% 30%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none' })
        .fromTo('.campaign-img', { scale: 1.35 }, { scale: 1, ease: 'none' }, 0)
        .fromTo('.campaign-line', { yPercent: 110 }, { yPercent: 0, stagger: 0.08, ease: 'power2.out' }, 0.35)
        .fromTo('.campaign-copy', { opacity: 0, y: 30 }, { opacity: 1, y: 0 }, 0.6)
    }, root)
    return () => ctx.revert()
  }, [reduced])

  return (
    // Plain wrapper owned by React: GSAP inserts its pin-spacer inside it, never between React nodes.
    <div>
    <section ref={root} className="relative h-[100svh] overflow-hidden bg-ink">
      <div ref={frame} className="absolute inset-0 overflow-hidden">
        <img
          src={img('https://images.unsplash.com/photo-1520975954732-35dd22299614?auto=format&fit=crop&w=2000&q=80', 1600)}
          alt="Campaign: the Rider leather jacket on the streets at night"
          className="campaign-img h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-ink/40" />
      </div>

      <div className="container-x relative z-10 flex h-full flex-col justify-end pb-14 md:pb-20">
        <p className="label mb-6 text-sand">Campaign — Noir Atelier</p>
        <h2 className="display text-[19vw] leading-[0.82] md:text-[11vw]">
          {['After', 'Midnight'].map((w) => (
            <span key={w} className="block overflow-hidden">
              <span className="campaign-line block">{w}</span>
            </span>
          ))}
        </h2>
        <div className="campaign-copy mt-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <p className="max-w-md font-serif text-xl italic text-bone/80 md:text-2xl">
            Shot after dark across Colombo’s old port, the Noir Atelier collection is built for the hours the city belongs to you.
          </p>
          <MagneticButton to="/collections" variant="outline">
            Discover the film <ArrowUpRight size={14} />
          </MagneticButton>
        </div>
      </div>
    </section>
    </div>
  )
}

export function CampaignGrid() {
  return (
    <section className="container-x grid gap-4 py-24 md:grid-cols-12 md:gap-6 md:py-36">
      <div className="md:col-span-5 md:pt-40">
        <ImageReveal
          src="https://images.unsplash.com/photo-1609505848912-b7c3b8b4beda?auto=format&fit=crop&w=1400&q=80"
          alt="Editorial portrait in an off-shoulder blouse"
          className="aspect-[3/4]"
        />
        <p className="label mt-4 text-mute">Look 07 — Evening Edit</p>
      </div>
      <div className="md:col-span-7">
        <Reveal>
          <p className="mb-8 font-serif text-4xl italic leading-tight md:text-6xl">
            “Clothes should feel like a second skin, and look like a statement.”
          </p>
        </Reveal>
        <ImageReveal
          src="https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?auto=format&fit=crop&w=1600&q=80"
          alt="Noir Evening Blazer editorial"
          className="aspect-[4/3]"
        />
        <div className="mt-4 flex justify-between">
          <p className="label text-mute">Look 11 — Noir Evening Blazer</p>
          <Link to="/product/noir-evening-blazer" className="label inline-flex items-center gap-1 hover:text-sand">
            Shop the look <ArrowUpRight size={12} />
          </Link>
        </div>
      </div>
    </section>
  )
}

/* ----------------------------- Brand story --------------------------- */

const STORY =
  'We started aio in a single-room studio with one rule: make fewer things, and make them properly. Every garment is patterned in-house, cut from mill-direct fabric, and finished by hand by people we know by name.'

export function BrandStory() {
  const root = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  useLayoutEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.story-word',
        { opacity: 0.12 },
        { opacity: 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 75%', end: 'bottom 55%', scrub: true } },
      )
    }, root)
    return () => ctx.revert()
  }, [reduced])

  return (
    <section className="border-t border-line py-24 md:py-40">
      <div className="container-x grid gap-12 md:grid-cols-12">
        <div className="md:col-span-3">
          <p className="label text-mute">04 — Our Story</p>
          <div className="mt-10 hidden md:block">
            <ImageReveal
              src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=800&q=80"
              alt="Knitwear in the aio studio"
              className="aspect-[3/4]"
              width={600}
            />
          </div>
        </div>
        <div ref={root} className="md:col-span-8 md:col-start-5">
          <p className="text-3xl font-light leading-[1.25] tracking-tight md:text-5xl">
            {STORY.split(' ').map((w, i) => (
              <span key={i} className="story-word">
                {w}{' '}
              </span>
            ))}
          </p>
          <div className="mt-16 grid grid-cols-3 gap-6 border-t border-line pt-8">
            {[
              ['2014', 'Founded in Colombo'],
              ['38', 'Artisans in our studio'],
              ['100%', 'Traceable fabrics'],
            ].map(([n, l]) => (
              <Reveal key={l}>
                <p className="display text-4xl md:text-6xl">{n}</p>
                <p className="label mt-2 text-[10px] text-mute">{l}</p>
              </Reveal>
            ))}
          </div>
          <div className="mt-12">
            <MagneticButton to="/about" variant="outline">
              Read our story <ArrowRight size={14} />
            </MagneticButton>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ----------------------------- Newsletter ---------------------------- */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function Newsletter() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const [error, setError] = useState('')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!EMAIL_RE.test(email.trim())) {
      setError('Please enter a valid email address.')
      setState('error')
      return
    }
    setState('loading')
    try {
      await subscribeNewsletter(email.trim())
      setState('done')
    } catch {
      setError('We could not subscribe you right now. Please try again.')
      setState('error')
    }
  }

  return (
    <section className="relative overflow-hidden border-t border-line py-24 md:py-36">
      <div className="container-x text-center">
        <p className="label mb-6 text-mute">05 — The List</p>
        <h2 className="display text-6xl md:text-9xl">
          <SplitText text="First to know" />
        </h2>
        <p className="mx-auto mt-6 max-w-md text-sm text-mute">
          Early access to drops, private sales and stories from the studio. One email a fortnight, never more.
        </p>

        <AnimatePresence mode="wait">
          {state === 'done' ? (
            <motion.div
              key="done"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mx-auto mt-12 flex max-w-lg items-center justify-center gap-3 font-serif text-2xl italic"
            >
              <span className="grid h-9 w-9 place-items-center rounded-full bg-bone text-ink">
                <Check size={16} />
              </span>
              Welcome to the list.
            </motion.div>
          ) : (
            <motion.form key="form" onSubmit={submit} noValidate exit={{ opacity: 0, y: -20 }} className="mx-auto mt-12 max-w-lg">
              <div className={`flex border-b transition-colors ${state === 'error' ? 'border-signal' : 'border-bone/40 focus-within:border-bone'}`}>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (state === 'error') setState('idle')
                  }}
                  placeholder="your@email.com"
                  aria-label="Email address"
                  aria-invalid={state === 'error'}
                  className="w-full bg-transparent py-4 text-lg outline-none placeholder:text-graphite"
                />
                <button type="submit" className="label flex items-center gap-2 px-2 hover:text-sand" disabled={state === 'loading'}>
                  {state === 'loading' ? <Spinner /> : <>Subscribe <ArrowRight size={14} /></>}
                </button>
              </div>
              <AnimatePresence>
                {state === 'error' && (
                  <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-3 text-left text-xs text-signal">
                    {error}
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
