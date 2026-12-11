import { ContactShadows, Environment, Lightformer, OrbitControls, useProgress } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { ChevronLeft, ChevronRight, Minus, Pause, Play, Plus, RotateCcw } from 'lucide-react'
import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { img } from '../data/format'
import { hasWebGL, useIsMobile, useReducedMotion } from '../hooks/useMedia'
import type { Product } from '../types'
import { GenericModel, isGlbUrl, ShirtModel } from './models'
import { PhotoRing } from './PhotoRing'

type Mode = 'model' | 'ring'

interface Props {
  product: Product
  color?: string
  className?: string
  /** Light studio backdrop vs dark campaign backdrop. */
  tone?: 'dark' | 'light'
  compact?: boolean
}

/** Catches GLB/texture failures so a broken asset falls back to photography, never an empty canvas. */
class ViewerBoundary extends Component<{ fallback: ReactNode; children: ReactNode; resetKey: string }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidUpdate(prev: { resetKey: string }) {
    if (prev.resetKey !== this.props.resetKey && this.state.failed) this.setState({ failed: false })
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function hasModel(product: Product) {
  return product.model === 'shirt' || isGlbUrl(product.model)
}

function Model({ product, color }: { product: Product; color?: string }) {
  if (product.model === 'shirt')
    return (
      <group position={[0, 0.15, 0]}>
        <ShirtModel color={color} size={1.3} />
      </group>
    )
  if (isGlbUrl(product.model)) return <GenericModel url={product.model} />
  return null
}

function PhotoFallback({ product }: { product: Product }) {
  return (
    <img src={img(product.images[0], 1000)} alt={product.name} className="absolute inset-0 h-full w-full object-cover" />
  )
}

function LoadingVeil({ product }: { product: Product }) {
  const { progress, active } = useProgress()
  const [done, setDone] = useState(false)
  useEffect(() => {
    if (!active && progress === 100) {
      const id = setTimeout(() => setDone(true), 250)
      return () => clearTimeout(id)
    }
    setDone(false)
  }, [active, progress])

  return (
    <div
      className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${done ? 'opacity-0' : 'opacity-100'}`}
    >
      <PhotoFallback product={product} />
      <div className="absolute inset-0 bg-ink/50 backdrop-blur-sm" />
      <div className="absolute inset-x-8 bottom-8">
        <div className="label mb-2 flex justify-between text-bone/80">
          <span>Loading 3D</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="h-px w-full bg-bone/20">
          <div className="h-px bg-bone transition-[width] duration-300" style={{ width: `${progress}%` }} />
        </div>
      </div>
    </div>
  )
}

const ANGLES = [0, 45, 90, 135, 180, 225, 270, 315]

export default function ProductViewer({ product, color, className = '', tone = 'dark', compact }: Props) {
  const mobile = useIsMobile()
  const reduced = useReducedMotion()
  const modelAvailable = hasModel(product)
  const [mode, setMode] = useState<Mode>(modelAvailable ? 'model' : 'ring')
  const [autoRotate, setAutoRotate] = useState(!reduced)
  const [zoom, setZoom] = useState(100)
  const [angle, setAngle] = useState(0)
  const controls = useRef<OrbitControlsImpl>(null)

  useEffect(() => {
    setMode(modelAvailable ? 'model' : 'ring')
    setZoom(100)
  }, [product.id, product.model, modelAvailable])

  const baseDistance = mode === 'ring' ? 7.4 : 3.2

  // Slider → camera distance (skipped when the change came from wheel/pinch on the canvas)
  const zoomFromControls = useRef(false)
  useEffect(() => {
    const c = controls.current
    if (!c) return
    if (zoomFromControls.current) {
      zoomFromControls.current = false
      return
    }
    const cam = c.object as THREE.PerspectiveCamera
    const dir = cam.position.clone().sub(c.target).normalize()
    cam.position.copy(c.target.clone().add(dir.multiplyScalar(baseDistance / (zoom / 100))))
    c.update()
  }, [zoom, baseDistance])

  const rotateTo = (deg: number) => {
    const c = controls.current
    if (!c) return
    setAutoRotate(false)
    setAngle(((deg % 360) + 360) % 360)
    c.setAzimuthalAngle(THREE.MathUtils.degToRad(-deg))
    c.update()
  }

  const reset = () => {
    setZoom(100)
    rotateTo(0)
  }

  if (!hasWebGL()) {
    return (
      <div className={`relative overflow-hidden bg-char ${className}`}>
        <PhotoFallback product={product} />
      </div>
    )
  }

  const bg = tone === 'light' ? 'bg-[#e9e6e0]' : 'bg-[radial-gradient(ellipse_at_50%_35%,#262626_0%,#0a0a0a_70%)]'
  const ink = tone === 'light' ? 'text-ink' : 'text-bone'

  return (
    <div className={`relative select-none overflow-hidden ${bg} ${className}`} data-cursor="drag">
      <ViewerBoundary fallback={<PhotoFallback product={product} />} resetKey={`${product.id}-${mode}`}>
        <Canvas
          dpr={mobile ? [1, 1.5] : [1, 2]}
          camera={{ position: [0, 0.2, baseDistance], fov: 35 }}
          gl={{ antialias: true, alpha: true }}
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping
          }}
        >
          <ambientLight intensity={0.5} />
          <directionalLight position={[3, 4, 5]} intensity={1.6} />
          <directionalLight position={[-4, 2, -3]} intensity={0.8} color="#cfe3ff" />
          <Environment resolution={128} frames={1}>
            <Lightformer form="rect" intensity={2} position={[0, 3, 4]} scale={[6, 3, 1]} />
            <Lightformer form="rect" intensity={1.2} position={[-4, 1, 0]} rotation-y={Math.PI / 2} scale={[3, 4, 1]} />
            <Lightformer form="rect" intensity={1.2} position={[4, 1, 0]} rotation-y={-Math.PI / 2} scale={[3, 4, 1]} />
          </Environment>

          <Suspense fallback={null}>
            {mode === 'ring' ? (
              <PhotoRing images={product.images} autoSpin={false} />
            ) : (
              <>
                <Model product={product} color={color} />
                <ContactShadows position={[0, -1, 0]} opacity={tone === 'light' ? 0.35 : 0.6} scale={5} blur={2.4} far={2} />
              </>
            )}
          </Suspense>

          <OrbitControls
            ref={controls}
            makeDefault
            enablePan={false}
            enableDamping
            dampingFactor={0.08}
            autoRotate={autoRotate}
            autoRotateSpeed={mode === 'ring' ? 0.8 : 1.6}
            minDistance={baseDistance * 0.5}
            maxDistance={baseDistance * 2}
            minPolarAngle={Math.PI * 0.3}
            maxPolarAngle={Math.PI * 0.62}
            onChange={(e) => {
              const c = e?.target as OrbitControlsImpl | undefined
              if (!c) return
              const dist = c.object.position.distanceTo(c.target)
              const next = Math.round((baseDistance / dist) * 100)
              setZoom((prev) => {
                if (prev !== next) zoomFromControls.current = true
                return next
              })
              setAngle(Math.round(((-THREE.MathUtils.radToDeg(c.getAzimuthalAngle()) % 360) + 360) % 360))
            }}
          />
        </Canvas>
        <LoadingVeil product={product} />
      </ViewerBoundary>

      {/* HUD */}
      <div className={`pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-4 ${ink}`}>
        <span className="label opacity-70">Zoom {zoom}%</span>
        <span className="label text-right opacity-70">
          {angle === 0 ? 'Front' : angle === 180 ? 'Back' : 'View'} · {angle}°
        </span>
      </div>

      {modelAvailable && (
        <div className="absolute left-1/2 top-4 flex -translate-x-1/2 border border-current/20 text-[10px]">
          {(['model', 'ring'] as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`label px-3 py-1.5 transition-colors ${
                mode === m ? (tone === 'light' ? 'bg-ink text-bone' : 'bg-bone text-ink') : `${ink} opacity-70 hover:opacity-100`
              }`}
            >
              {m === 'model' ? '3D Model' : 'Lookbook 360'}
            </button>
          ))}
        </div>
      )}

      <div className={`absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 p-4 ${ink}`}>
        {!compact && (
          <div className="hidden gap-px md:flex">
            {ANGLES.map((a) => (
              <button
                key={a}
                onClick={() => rotateTo(a)}
                className={`label px-2.5 py-1.5 backdrop-blur transition-colors ${
                  angle === a
                    ? tone === 'light'
                      ? 'bg-ink text-bone'
                      : 'bg-bone text-ink'
                    : tone === 'light'
                      ? 'bg-bone/70 hover:bg-bone'
                      : 'bg-ink/70 hover:bg-graphite'
                }`}
              >
                {a}°
              </button>
            ))}
          </div>
        )}
        <div className="flex items-center gap-1">
          <IconBtn label="Rotate left 45°" onClick={() => rotateTo(angle - 45)}>
            <ChevronLeft size={14} />
          </IconBtn>
          <IconBtn label={autoRotate ? 'Pause rotation' : 'Auto rotate'} onClick={() => setAutoRotate((v) => !v)}>
            {autoRotate ? <Pause size={13} /> : <Play size={13} />}
          </IconBtn>
          <IconBtn label="Rotate right 45°" onClick={() => rotateTo(angle + 45)}>
            <ChevronRight size={14} />
          </IconBtn>
          <span className="mx-1 h-4 w-px bg-current/20" />
          <IconBtn label="Zoom out" onClick={() => setZoom((z) => Math.max(50, z - 25))}>
            <Minus size={13} />
          </IconBtn>
          <input
            type="range"
            min={50}
            max={200}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            aria-label="Zoom"
            className="hidden w-24 accent-current sm:block"
          />
          <IconBtn label="Zoom in" onClick={() => setZoom((z) => Math.min(200, z + 25))}>
            <Plus size={13} />
          </IconBtn>
          <IconBtn label="Reset view" onClick={reset}>
            <RotateCcw size={13} />
          </IconBtn>
        </div>
        {!compact && <p className="label hidden opacity-50 sm:block">Drag to rotate · Scroll or pinch to zoom</p>}
      </div>
    </div>
  )
}

function IconBtn({ children, label, onClick }: { children: ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className="grid h-8 w-8 place-items-center border border-current/20 bg-ink/50 backdrop-blur transition-colors hover:bg-graphite"
    >
      {children}
    </button>
  )
}
