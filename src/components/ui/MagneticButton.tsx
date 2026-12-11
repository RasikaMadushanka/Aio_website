import { motion, useMotionValue, useSpring } from 'framer-motion'
import { useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useFinePointer } from '../../hooks/useMedia'

interface Props {
  children: ReactNode
  to?: string
  onClick?: () => void
  variant?: 'solid' | 'outline' | 'ghost'
  className?: string
  type?: 'button' | 'submit'
  disabled?: boolean
}

const styles = {
  solid: 'bg-bone text-ink hover:bg-sand',
  outline: 'border border-bone/40 text-bone hover:border-bone hover:bg-bone hover:text-ink',
  ghost: 'text-bone hover:text-sand',
}

/** CTA that leans toward the cursor — a small, physical-feeling detail. */
export function MagneticButton({ children, to, onClick, variant = 'solid', className = '', type = 'button', disabled }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const fine = useFinePointer()
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 16, mass: 0.4 })
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 16, mass: 0.4 })

  const onMove = (e: React.MouseEvent) => {
    if (!fine || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - (r.left + r.width / 2)) * 0.3)
    y.set((e.clientY - (r.top + r.height / 2)) * 0.4)
  }
  const reset = () => {
    x.set(0)
    y.set(0)
  }

  const cls = `group relative inline-flex items-center justify-center gap-3 px-8 py-4 label transition-colors duration-500 disabled:opacity-40 disabled:pointer-events-none ${styles[variant]} ${className}`
  const inner = <span className="relative z-10 inline-flex items-center gap-3">{children}</span>

  return (
    <motion.div ref={ref} style={{ x, y }} onMouseMove={onMove} onMouseLeave={reset} className="inline-block" data-cursor="hover">
      {to ? (
        <Link to={to} className={cls}>
          {inner}
        </Link>
      ) : (
        <button type={type} onClick={onClick} className={cls} disabled={disabled}>
          {inner}
        </button>
      )}
    </motion.div>
  )
}
