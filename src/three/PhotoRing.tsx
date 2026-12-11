import { useTexture } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { img } from '../data/format'

interface Props {
  images: string[]
  radius?: number
  panelHeight?: number
  /** Minimum panels around the ring; images repeat to fill it. */
  minPanels?: number
  autoSpin?: boolean
}

/**
 * A ring of curved photo panels — real product photography wrapped into 3D space,
 * so every product has a 360° lookbook even without a dedicated GLB.
 */
export function PhotoRing({ images, radius = 2.6, panelHeight = 2.3, minPanels = 8, autoSpin = true }: Props) {
  const urls = useMemo(() => {
    const src = images.length ? images : []
    const list: string[] = []
    while (list.length < Math.max(minPanels, src.length)) list.push(img(src[list.length % src.length], 700))
    return list
  }, [images, minPanels])

  const textures = useTexture(urls)
  const group = useRef<THREE.Group>(null)
  const count = urls.length
  const gap = 0.05
  const theta = (Math.PI * 2) / count

  const panels = useMemo(
    () =>
      textures.map((tex, i) => {
        tex.colorSpace = THREE.SRGBColorSpace
        tex.anisotropy = 4
        // Cover-fit the photo onto a 4:5 panel.
        const image = tex.image as { width: number; height: number } | undefined
        const arc = (theta - gap) * radius
        const panelAspect = arc / panelHeight
        const imgAspect = image ? image.width / image.height : panelAspect
        if (imgAspect > panelAspect) {
          tex.repeat.set(panelAspect / imgAspect, 1)
          tex.offset.set((1 - tex.repeat.x) / 2, 0)
        } else {
          tex.repeat.set(1, imgAspect / panelAspect)
          tex.offset.set(0, (1 - tex.repeat.y) / 2)
        }
        const geometry = new THREE.CylinderGeometry(radius, radius, panelHeight, 24, 1, true, i * theta, theta - gap)
        return { geometry, tex }
      }),
    [textures, theta, radius, panelHeight],
  )

  useFrame((_, dt) => {
    if (autoSpin && group.current) group.current.rotation.y += dt * 0.12
  })

  return (
    <group ref={group} rotation={[0.04, 0, -0.05]}>
      {panels.map(({ geometry, tex }, i) => (
        <mesh key={i} geometry={geometry} scale={[-1, 1, 1]}>
          {/* Mirrored on X so images read correctly from outside the ring */}
          <meshBasicMaterial map={tex} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}
