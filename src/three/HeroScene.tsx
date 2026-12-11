import { Sparkles } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect } from 'react'

interface Props {
  mobile: boolean
  reduced: boolean
}

const pointer = { x: 0, y: 0 }

/** Camera drifts with the cursor so the dust field parallaxes in depth. */
function Drift() {
  const { camera } = useThree()
  useFrame((_, dt) => {
    camera.position.x += (pointer.x * 0.6 - camera.position.x) * Math.min(1, dt * 2)
    camera.position.y += (pointer.y * 0.35 - camera.position.y) * Math.min(1, dt * 2)
    camera.lookAt(0, 0, 0)
  })
  return null
}

/**
 * Atmospheric layer for the hero: floating fabric dust in real 3D depth,
 * rendered on a transparent canvas above the campaign photography.
 */
export default function HeroScene({ mobile, reduced }: Props) {
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 6], fov: 45 }} gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}>
      <Sparkles
        count={mobile ? 50 : 140}
        scale={[12, 7, 6]}
        size={mobile ? 2.2 : 3}
        speed={reduced ? 0 : 0.3}
        opacity={0.6}
        color="#e6d9c3"
        noise={1.4}
      />
      <Sparkles count={mobile ? 10 : 30} scale={[10, 6, 2]} position={[0, 0, 2]} size={7} speed={reduced ? 0 : 0.15} opacity={0.25} color="#ffffff" />
      {!reduced && <Drift />}
    </Canvas>
  )
}
