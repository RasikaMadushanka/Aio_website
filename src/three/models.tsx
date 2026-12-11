import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { disposeObject, fitToSize } from './utils'

export const MODEL_URLS = {
  shirt: '/models/shirt.glb',
} as const

/** Smoothly lerp a material's colour toward `hex` every frame. */
function useColorLerp(materials: THREE.Material[], hex: string | undefined, speed = 6) {
  const target = useMemo(() => new THREE.Color(hex ?? '#ffffff'), [hex])
  useFrame((_, dt) => {
    for (const m of materials) {
      const mat = m as THREE.MeshStandardMaterial
      if (mat.color) mat.color.lerp(target, 1 - Math.exp(-speed * dt))
    }
  })
}

/* ------------------------------------------------------------------ */
/* T-shirt GLB (baked AO texture, recolourable)                        */
/* ------------------------------------------------------------------ */

export function ShirtModel({ color, size = 1.6 }: { color?: string; size?: number }) {
  const { scene } = useGLTF(MODEL_URLS.shirt)
  const { object, materials } = useMemo(() => {
    const c = scene.clone(true)
    const mats: THREE.Material[] = []
    c.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (!mesh.isMesh) return
      mesh.castShadow = true
      const mat = (mesh.material as THREE.MeshStandardMaterial).clone()
      mat.roughness = 0.9
      mesh.material = mat
      mats.push(mat)
    })
    fitToSize(c, size)
    return { object: c, materials: mats }
  }, [scene, size])

  useColorLerp(materials, color)
  useEffect(() => () => disposeObject(object), [object])

  return <primitive object={object} />
}

/* ------------------------------------------------------------------ */
/* Any GLB/GLTF by URL — admins can attach their own product models     */
/* ------------------------------------------------------------------ */

export function GenericModel({ url, size = 1.6 }: { url: string; size?: number }) {
  const { scene } = useGLTF(url)
  const object = useMemo(() => {
    const c = scene.clone(true)
    c.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (mesh.isMesh) mesh.castShadow = true
    })
    fitToSize(c, size)
    return c
  }, [scene, size])

  return <primitive object={object} />
}

export const isGlbUrl = (key: string | null | undefined): key is string => !!key && /\.(glb|gltf)(\?.*)?$/i.test(key)
