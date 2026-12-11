import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion'
import { ArrowDown, ArrowUpRight, ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { SplitText } from '../../animations/Reveal'
import { img, money } from '../../data/format'
import { hasWebGL, useFinePointer, useIsMobile, useReducedMotion } from '../../hooks/useMedia'
import { useUi } from '../../store/ui'
import { MagneticButton } from '../ui/MagneticButton'

const HeroScene = lazy(() => import('../../three/HeroScene'))
const ease = [0.22, 1, 0.36, 1] as const
const LOOK_MS = 6500

/** Campaign looks: real models wearing pieces from the catalog. `spot` marks the garment (percent of frame). */
const LOOKS = [
  {
    src: 'https://images.unsplash.com/photo-1612336307429-8a898d10e223?auto=format&fit=crop&w=1600&q=80',
    product: { name: 'Scarlet Column Gown', slug: 'scarlet-column-gown', price: 380 },
    collection: 'Evening Edit',
    position: '50% 30%',
    spot: { x: 52, y: 46 },
  },
  {
    src: 'https://images.unsplash.com/photo-1485462537746-965f33f7f6a7?auto=format&fit=crop&w=1600&q=80',
    product: { name: 'Camel Wool Coat', slug: 'camel-wool-coat', price: 450 },
    collection: 'Urban Nomad',
    position: '50% 35%',
    spot: { x: 50, y: 52 },
  },
  {
    src: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=1600&q=80',
    product: { name: 'Violet Off-Shoulder Dress', slug: 'violet-off-shoulder-dress', price: 310 },
    collection: 'Evening Edit',
    position: '40% 30%',
    spot: { x: 45, y: 62 },
  },
  {
    src: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1600&q=80',
    product: { name: 'Lounge Jogger', slug: 'lounge-jogger', price: 95 },
    collection: 'Studio Essentials',
    position: '50% 40%',
    spot: { x: 50, y: 70 },
  },
]

export function Hero() {
  const mobile = useIsMobile()
  const reduced = useReducedMotion()
  const fine = useFinePointer()
  const { introDone, setHeroReady } = useUi()
  const [index, setIndex] = useState(0)
  const [spotOpen, setSpotOpen] = useState(false)
  const section = useRef<HTMLElement>(null)
  const look = LOOKS[index]

  // Scroll: headline lifts, photo zooms slightly
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end start'] })
  const titleY = useTransform(scrollYProgress, [0, 1], ['0%', '-40%'])
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0])
  const photoScale = useTransform(scrollYProgress, [0, 1], [1, 1.12])

  // Pointer: 3D tilt on the photo frame
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rotY = useSpring(useTransform(mx, [-1, 1], [-6, 6]), { stiffness: 80, damping: 18 })
  const rotX = useSpring(useTransform(my, [-1, 1], [4, -4]), { stiffness: 80, damping: 18 })
  const panX = useSpring(useTransform(mx, [-1, 1], ['-2%', '2%']), { stiffness: 60, damping: 20 })

  const onMove = (e: React.MouseEvent) => {
    if (!fine || reduced) return
    mx.set((e.clientX / window.innerWidth) * 2 - 1)
    my.set((e.clientY / window.innerHeight) * 2 - 1)
  }

  const go = useCallback((dir: 1 | -1) => {
    setSpotOpen(false)
    setIndex((i) => (i + dir + LOOKS.length) % LOOKS.length)
  }, [])

  // Auto-advance once the intro has finished; pauses while the shop-the-look card is open.
  useEffect(() => {
    if (!introDone || reduced || spotOpen) return
    const id = setTimeout(() => go(1), LOOK_MS)
    return () => clearTimeout(id)
  }, [index, introDone, reduced, spotOpen, go])

  // Preload the next look so the wipe never reveals a blank frame.
  useEffect(() => {
    const next = new Image()
    next.src = img(LOOKS[(index + 1) % LOOKS.length].src, mobile ? 900 : 1400)
  }, [index, mobile])

  const show = (delay = 0) => ({
    initial: { opacity: 0, y: 24 },
    animate: introDone ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: 1.1, ease, delay },
  })

  return (
    <section ref={section} onMouseMove={onMove} className="relative h-[100svh] min-h-[640px] overflow-hidden bg-ink">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_60%_at_20%_40%,rgba(200,184,160,0.10),transparent_70%)]" />

      {/* Thin editorial grid lines */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-0 hidden md:block">
        <span className="absolute inset-y-0 left-[28%] w-px bg-line/70" />
        <span className="absolute inset-x-0 top-[22%] h-px bg-line/50" />
      </div>

      {/* ---------- Campaign photograph (real model) ---------- */}
      <div className="absolute inset-0 z-10 md:inset-y-0 md:left-auto md:right-[6%] md:w-[42%] lg:right-[7%] lg:w-[36%]" style={{ perspective: 1400 }}>
        <motion.div
          style={{ rotateY: rotY, rotateX: rotX }}
          initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
          animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          transition={{ duration: 1.6, ease: [0.76, 0, 0.24, 1], delay: 0.2 }}
          className="relative h-full w-full overflow-hidden bg-char md:top-[9%] md:h-[82%]"
        >
          <AnimatePresence initial={false}>
            <motion.div
              key={look.src}
              className="absolute inset-0"
              initial={{ clipPath: 'inset(0% 0% 0% 100%)' }}
              animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
              exit={{ opacity: 0.6, transition: { duration: 1.2 } }}
              transition={{ duration: 1.3, ease: [0.76, 0, 0.24, 1] }}
            >
              <motion.div className="absolute inset-0" style={{ scale: photoScale, x: panX }}>
                <motion.img
                  src={img(look.src, mobile ? 900 : 1400)}
                  alt={`Model wearing the ${look.product.name}`}
                  onLoad={setHeroReady}
                  onError={setHeroReady}
                  style={{ objectPosition: look.position }}
                  className="absolute inset-0 h-full w-full object-cover"
                  initial={{ scale: reduced ? 1.05 : 1.18 }}
                  animate={{ scale: 1.05 }}
                  transition={{ duration: LOOK_MS / 1000 + 1.5, ease: 'linear' }}
                />
              </motion.div>
            </motion.div>
          </AnimatePresence>

          {/* Grade: keeps varied shoots cohesive with the dark site */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-ink/20" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink/85 via-ink/30 to-ink/70 md:hidden" />

          {/* Shop-the-look hotspot on the garment */}
          <div className="absolute z-10 hidden md:block" style={{ left: `${look.spot.x}%`, top: `${look.spot.y}%` }}>
            <button
              onClick={() => setSpotOpen((v) => !v)}
              aria-label={`Shop the look: ${look.product.name}`}
              aria-expanded={spotOpen}
              className="relative -translate-x-1/2 -translate-y-1/2"
            >
              <span className="absolute inset-0 animate-ping rounded-full bg-bone/60" />
              <span className="relative grid h-9 w-9 place-items-center rounded-full bg-bone text-ink shadow-xl">
                <Plus size={15} className={`transition-transform duration-300 ${spotOpen ? 'rotate-45' : ''}`} />
              </span>
            </button>
            <AnimatePresence>
              {spotOpen && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.35, ease }}
                  className="absolute left-8 top-1/2 w-56 -translate-y-1/2 border border-line bg-ink/90 p-4 backdrop-blur-md"
                >
                  <p className="label text-[9px] text-mute">{look.collection}</p>
                  <p className="mt-1 text-sm">{look.product.name}</p>
                  <p className="mt-1 text-sm text-sand">{money(look.product.price)}</p>
                  <Link to={`/product/${look.product.slug}`} className="label mt-3 inline-flex items-center gap-1 text-[10px] hover:text-sand">
                    Shop this piece <ArrowUpRight size={12} />
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Look counter + progress */}
          <div className="absolute inset-x-0 bottom-0 z-10 hidden items-end justify-between p-5 md:flex">
            <div>
              <p className="label text-[10px] text-bone/70">Look {String(index + 1).padStart(2, '0')} / {String(LOOKS.length).padStart(2, '0')}</p>
              <p className="mt-1 font-serif text-xl italic">{look.product.name}</p>
            </div>
            <div className="flex gap-1">
              <button onClick={() => go(-1)} aria-label="Previous look" className="grid h-9 w-9 place-items-center border border-bone/30 bg-ink/40 backdrop-blur hover:bg-bone hover:text-ink">
                <ChevronLeft size={15} />
              </button>
              <button onClick={() => go(1)} aria-label="Next look" className="grid h-9 w-9 place-items-center border border-bone/30 bg-ink/40 backdrop-blur hover:bg-bone hover:text-ink">
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
          <div className="absolute inset-x-0 top-0 z-10 hidden gap-1 p-3 md:flex">
            {LOOKS.map((l, i) => (
              <span key={l.src} className="h-px flex-1 overflow-hidden bg-bone/25">
                {i === index && introDone && !reduced && !spotOpen ? (
                  <motion.span
                    key={index}
                    className="block h-full bg-bone"
                    initial={{ width: '0%' }}
                    animate={{ width: '100%' }}
                    transition={{ duration: LOOK_MS / 1000, ease: 'linear' }}
                  />
                ) : (
                  <span className={`block h-full ${i < index || i === index ? 'w-full bg-bone' : 'w-0'}`} />
                )}
              </span>
            ))}
          </div>
        </motion.div>
      </div>

      {/* 3D atmosphere: floating fabric dust */}
      {hasWebGL() && (
        <div className="pointer-events-none absolute inset-0 z-20">
          <Suspense fallback={null}>
            <HeroScene mobile={mobile} reduced={reduced} />
          </Suspense>
        </div>
      )}

      {/* ---------- Headline: crosses the photo, inverting over it ---------- */}
      <motion.div style={{ y: titleY }} className="pointer-events-none absolute inset-x-0 top-[14%] z-30 md:top-[22%] md:mix-blend-difference">
        <h1 className="display container-x text-[24vw] text-bone md:text-[15vw]" aria-label="Beyond Fabric">
          <SplitText text="Beyond" immediate play={introDone} delay={0.15} />
          <span className="block md:pl-[24vw]">
            <SplitText text="Fabric" immediate play={introDone} delay={0.3} />
          </span>
        </h1>
      </motion.div>

      {/* Left editorial note (ref: "Built with precision") */}
      <motion.p {...show(0.4)} className="label absolute left-[3%] top-[12.5%] z-30 hidden max-w-[22%] text-[10px] leading-relaxed text-mute lg:block">
        Luxury streetwear for those who refuse to conform. Crafted with precision, worn with attitude.
      </motion.p>

      {/* Left rail indicator */}
      <motion.div {...show(0.6)} className="absolute left-0 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-3 lg:flex">
        {LOOKS.map((l, i) => (
          <button
            key={l.src}
            onClick={() => setIndex(i)}
            aria-label={`Show look ${i + 1}`}
            className={`block h-px transition-all duration-500 ${i === index ? 'w-12 bg-bone' : 'w-7 bg-bone/40 hover:bg-bone/70'}`}
          />
        ))}
      </motion.div>

      {/* Copy + CTAs */}
      <motion.div style={{ opacity: fade }} className="container-x absolute inset-x-0 bottom-0 z-30 pb-8 md:pb-12">
        <div className="flex items-end justify-between gap-8">
          <div className="max-w-md">
            <motion.p {...show(0.5)} className="label mb-4 flex items-center gap-3 text-sand">
              <span className="h-px w-8 bg-sand" /> SS26 — Collection 04
            </motion.p>
            <motion.p {...show(0.6)} className="font-serif text-2xl italic leading-snug text-bone/90 md:text-3xl">
              Built with precision. Worn without permission.
            </motion.p>
            <motion.div {...show(0.75)} className="mt-7 flex flex-wrap gap-3">
              <MagneticButton to="/collections">
                Explore Collection <ArrowUpRight size={14} />
              </MagneticButton>
              <MagneticButton to="/shop" variant="outline">
                Shop Now
              </MagneticButton>
            </motion.div>
          </div>
          <motion.div {...show(1)} className="hidden items-center gap-2 md:flex lg:hidden xl:flex">
            <ArrowDown size={14} className="animate-bounce text-mute" />
            <span className="label text-mute">Scroll</span>
          </motion.div>
        </div>
      </motion.div>

      {/* Right vertical pill (ref: "New Limited Collection 2026") */}
      <motion.div
        initial={{ opacity: 0, x: 30 }}
        animate={introDone ? { opacity: 1, x: 0 } : undefined}
        transition={{ duration: 1.1, ease, delay: 0.8 }}
        className="absolute right-4 top-1/2 z-30 hidden -translate-y-1/2 lg:block"
      >
        <Link
          to="/collections"
          className="group flex flex-col items-center gap-5 rounded-full border border-bone/25 bg-ink/40 p-2 backdrop-blur-md transition-colors hover:border-bone/60"
        >
          <span className="h-11 w-11 overflow-hidden rounded-full">
            <img src={img(look.src, 120)} alt="" className="h-full w-full object-cover" style={{ objectPosition: look.position }} />
          </span>
          <span className="label py-2 text-[10px] text-bone/80 [writing-mode:vertical-rl] rotate-180">New Limited Collection 2026</span>
          <span className="grid h-11 w-11 place-items-center rounded-full bg-bone/10 transition-colors group-hover:bg-bone group-hover:text-ink">
            <ArrowUpRight size={15} />
          </span>
        </Link>
      </motion.div>
    </section>
  )
}
