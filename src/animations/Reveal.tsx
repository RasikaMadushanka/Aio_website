import { motion, type Variants } from 'framer-motion'
import type { ReactNode } from 'react'

const ease = [0.22, 1, 0.36, 1] as const

interface RevealProps {
  children: ReactNode
  delay?: number
  y?: number
  className?: string
  as?: 'div' | 'section' | 'li' | 'span'
}

/** Fade-and-rise when the element scrolls into view. */
export function Reveal({ children, delay = 0, y = 40, className, as = 'div' }: RevealProps) {
  const Comp = motion[as]
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ duration: 1, delay, ease }}
    >
      {children}
    </Comp>
  )
}

export const staggerParent: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
}

export const staggerChild: Variants = {
  hidden: { opacity: 0, y: 50 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease } },
}

interface SplitTextProps {
  text: string
  className?: string
  /** Animate on mount/when `play` turns true (hero) instead of on scroll. */
  immediate?: boolean
  play?: boolean
  delay?: number
  stagger?: number
}

/** Masked line-by-line word reveal for editorial headlines. */
export function SplitText({ text, className, immediate, play = true, delay = 0, stagger = 0.06 }: SplitTextProps) {
  const lines = text.split('\n')
  let wordIndex = 0
  return (
    <span className={className} aria-label={text.replace(/\n/g, ' ')}>
      {lines.map((line, li) => (
        <span key={li} className="block overflow-hidden pb-[0.06em]" aria-hidden>
          {line.split(' ').map((word, wi) => {
            const i = wordIndex++
            const animate = { y: '0%', rotate: 0 }
            return (
              <motion.span
                key={wi}
                className="inline-block will-change-transform"
                initial={{ y: '110%', rotate: 4 }}
                {...(immediate
                  ? { animate: play ? animate : undefined }
                  : { whileInView: animate, viewport: { once: true, margin: '-5% 0px' } })}
                transition={{ duration: 1.1, ease, delay: delay + i * stagger }}
              >
                {word}
                {wi < line.split(' ').length - 1 ? ' ' : ''}
              </motion.span>
            )
          })}
        </span>
      ))}
    </span>
  )
}
