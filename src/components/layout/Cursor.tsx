import { motion, useMotionValue, useSpring } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useFinePointer } from '../../hooks/useMedia'

type CursorMode = 'default' | 'hover' | 'drag' | 'view'

/** Dot + trailing ring. Grows over links, shows "Drag" over 3D viewers and "View" over products. */
export function Cursor() {
  const fine = useFinePointer()
  const [mode, setMode] = useState<CursorMode>('default')
  const [visible, setVisible] = useState(false)
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const rx = useSpring(x, { stiffness: 260, damping: 26, mass: 0.5 })
  const ry = useSpring(y, { stiffness: 260, damping: 26, mass: 0.5 })

  useEffect(() => {
    if (!fine) return
    document.documentElement.classList.add('has-custom-cursor')
    const move = (e: PointerEvent) => {
      x.set(e.clientX)
      y.set(e.clientY)
      setVisible(true)
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-cursor], a, button, input, select, textarea, label')
      const data = el?.dataset.cursor as CursorMode | undefined
      setMode(data ?? (el ? 'hover' : 'default'))
    }
    const leave = () => setVisible(false)
    window.addEventListener('pointermove', move)
    document.addEventListener('pointerleave', leave)
    return () => {
      document.documentElement.classList.remove('has-custom-cursor')
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', leave)
    }
  }, [fine, x, y])

  if (!fine) return null

  const size = { default: 34, hover: 56, drag: 84, view: 84 }[mode]
  const label = mode === 'drag' ? 'Drag' : mode === 'view' ? 'View' : ''

  return (
    <>
      <motion.div
        className="pointer-events-none fixed left-0 top-0 z-[100] h-1.5 w-1.5 rounded-full bg-bone mix-blend-difference"
        style={{ x, y, translateX: '-50%', translateY: '-50%', opacity: visible ? 1 : 0 }}
      />
      <motion.div
        className="pointer-events-none fixed left-0 top-0 z-[100] grid place-items-center rounded-full border border-bone/70 mix-blend-difference"
        style={{ x: rx, y: ry, translateX: '-50%', translateY: '-50%', opacity: visible ? 1 : 0 }}
        animate={{ width: size, height: size, backgroundColor: label ? 'rgba(242,240,235,1)' : 'rgba(242,240,235,0)' }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        {label && <span className="label text-[9px] text-ink">{label}</span>}
      </motion.div>
    </>
  )
}
