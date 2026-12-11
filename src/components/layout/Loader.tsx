import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useSettings } from '../../store/settings'
import { BrandMark } from '../ui/BrandMark'

const ease = [0.76, 0, 0.24, 1] as const
// The last frame is the aio brand mark.
const WORDS = ['Cut', 'Stitch', 'Drape', 'aio']

/**
 * Fashion-inspired intro: a running stitch line measures progress while the
 * atelier's process words flicker past, then the curtain lifts.
 */
export function Loader({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const storeName = useSettings((s) => s.store_name)
  const [progress, setProgress] = useState(0)
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (done) onDone()
  }, [done, onDone])

  useEffect(() => {
    if (done) return
    const started = performance.now()
    let raf = 0
    const tick = () => {
      const elapsed = performance.now() - started
      // Ease toward 90% while assets load; jump to 100 once ready (min 1.6s, max 9s).
      setProgress((p) => {
        const target = ready && elapsed > 1600 ? 100 : Math.min(90, (elapsed / 2600) * 90)
        return Math.min(100, p + (target - p) * 0.08 + 0.15)
      })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    const hardStop = setTimeout(() => setDone(true), 9000)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(hardStop)
    }
  }, [ready, done])

  useEffect(() => {
    if (progress >= 99.5) {
      const id = setTimeout(() => setDone(true), 350)
      return () => clearTimeout(id)
    }
  }, [progress])

  const word = WORDS[Math.min(WORDS.length - 1, Math.floor(progress / 26))]

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          className="fixed inset-0 z-[90] flex flex-col justify-between bg-ink p-6 md:p-10"
          exit={{ clipPath: 'inset(0 0 100% 0)' }}
          initial={{ clipPath: 'inset(0 0 0% 0)' }}
          transition={{ duration: 1.1, ease }}
        >
          <div className="label flex justify-between text-mute">
            <span className="normal-case">{storeName}</span>
            <span>Collection 04 — SS26</span>
          </div>

          <div className="relative">
            <div className="overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.h1
                  key={word}
                  initial={{ y: '100%' }}
                  animate={{ y: '0%' }}
                  exit={{ y: '-100%' }}
                  transition={{ duration: 0.5, ease }}
                  className="display text-[22vw] leading-[0.8] text-bone md:text-[16vw]"
                >
                  {word === 'aio' ? <BrandMark className="h-[0.72em] w-auto" title={storeName} /> : word}
                </motion.h1>
              </AnimatePresence>
            </div>
          </div>

          <div>
            {/* stitch line */}
            <div className="relative mb-4 h-px w-full overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 bg-[repeating-linear-gradient(90deg,#f2f0eb_0_10px,transparent_10px_18px)]"
                style={{ width: `${progress}%`, height: 1 }}
              />
              <span
                className="absolute -top-[5px] h-[11px] w-px bg-sand"
                style={{ left: `${progress}%` }}
                aria-hidden
              />
            </div>
            <div className="label flex justify-between text-mute">
              <span>Preparing the fitting room</span>
              <span className="tabular-nums text-bone">{String(Math.floor(progress)).padStart(3, '0')}</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
