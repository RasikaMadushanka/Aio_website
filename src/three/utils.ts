import * as THREE from 'three'

/** Fit an object inside a cube of `size`, centred on the origin. */
export function fitToSize(object: THREE.Object3D, size: number) {
  object.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(object)
  const dims = box.getSize(new THREE.Vector3())
  const scale = size / Math.max(dims.x, dims.y, dims.z, 0.0001)
  object.scale.multiplyScalar(scale)
  object.updateMatrixWorld(true)
  const center = new THREE.Box3().setFromObject(object).getCenter(new THREE.Vector3())
  object.position.sub(center)
}

/** Free GPU memory for a cloned scene when a viewer unmounts. */
export function disposeObject(object: THREE.Object3D) {
  object.traverse((child) => {
    const mesh = child as THREE.Mesh
    if (!mesh.isMesh) return
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    materials.forEach((m) => m?.dispose())
  })
}
