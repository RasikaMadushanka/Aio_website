import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useLocation, useOutlet } from 'react-router-dom'
import { SmoothScroll } from '../animations/SmoothScroll'
import { Cursor } from '../components/layout/Cursor'
import { Footer } from '../components/layout/Footer'
import { Loader } from '../components/layout/Loader'
import { Navbar } from '../components/layout/Navbar'
import { CartDrawer, QuickView, SearchOverlay, Toasts } from '../components/layout/Overlays'
import { useCustomerAuth } from '../store/auth'
import { useSettings } from '../store/settings'
import { useUi } from '../store/ui'

/**
 * Keeps rendering the page this transition slot was created for. Without it, the
 * exiting page would swap to the *new* route mid-animation (Outlet reads the live
 * location), forcing React to tear the old page apart node by node.
 */
function FrozenOutlet() {
  const outlet = useOutlet()
  const [frozen] = useState(outlet)
  return frozen
}

/** Customer-facing shell: smooth scroll, navigation, overlays and curtain page transitions. */
export default function ShopLayout() {
  const location = useLocation()
  const { heroReady, setIntroDone } = useUi()
  const bootstrap = useCustomerAuth((s) => s.bootstrap)
  const loadSettings = useSettings((s) => s.load)
  const isHome = location.pathname === '/'

  useEffect(() => {
    bootstrap()
    loadSettings()
  }, [bootstrap, loadSettings])

  return (
    <SmoothScroll>
      <div className="grain min-h-screen bg-ink text-bone">
        <Loader ready={!isHome || heroReady} onDone={setIntroDone} />
        <Navbar />
        <AnimatePresence mode="wait">
          <motion.main key={location.pathname} initial="initial" animate="enter" exit="exit">
            {/* Curtain wipe between pages */}
            <motion.div
              aria-hidden
              className="pointer-events-none fixed inset-0 z-[65] origin-bottom bg-char"
              variants={{
                initial: { scaleY: 1, transformOrigin: 'top' },
                enter: { scaleY: 0, transformOrigin: 'top', transition: { duration: 0.75, ease: [0.76, 0, 0.24, 1] } },
                exit: { scaleY: 1, transformOrigin: 'bottom', transition: { duration: 0.55, ease: [0.76, 0, 0.24, 1] } },
              }}
            />
            <motion.div
              variants={{
                initial: { opacity: 0, y: 30 },
                enter: { opacity: 1, y: 0, transition: { duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] } },
                exit: { opacity: 0, transition: { duration: 0.3 } },
              }}
            >
              <FrozenOutlet />
            </motion.div>
          </motion.main>
        </AnimatePresence>
        <Footer />
        <CartDrawer />
        <SearchOverlay />
        <QuickView />
        <Toasts />
        <Cursor />
      </div>
    </SmoothScroll>
  )
}
