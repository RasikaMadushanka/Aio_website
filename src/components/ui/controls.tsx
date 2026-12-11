import { Minus, Plus, Star } from 'lucide-react'
import { discountPercent, money } from '../../data/format'
import { useSettings } from '../../store/settings'
import { BrandMark } from './BrandMark'
import type { Badge as BadgeType, ProductColor } from '../../types'

/** Uploaded brand logo when set in Admin → Settings, otherwise the typographic wordmark. */
export function Logo({ className = '' }: { className?: string }) {
  const { store_name, logo_url } = useSettings()
  if (logo_url) {
    return <img src={logo_url} alt={store_name} className={`h-9 w-auto max-w-[160px] object-contain md:h-10 ${className}`} />
  }
  // The "aio" brand mark, sized from the surrounding font size (pass text-* classes to scale it).
  return (
    <span className={`inline-flex items-center leading-none ${className}`}>
      <BrandMark className="h-[1.55em] w-auto" title={store_name} />
    </span>
  )
}

export function ColorSwatches({
  colors,
  value,
  onChange,
  size = 'md',
}: {
  colors: ProductColor[]
  value: string
  onChange: (name: string) => void
  size?: 'sm' | 'md'
}) {
  const dim = size === 'sm' ? 'h-5 w-5' : 'h-9 w-9'
  return (
    <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-label="Colour">
      {colors.map((c) => {
        const active = c.name === value
        return (
          <button
            key={c.name}
            role="radio"
            aria-checked={active}
            aria-label={c.name}
            title={c.name}
            onClick={() => onChange(c.name)}
            className={`relative rounded-full p-[3px] transition-all duration-300 ${
              active ? 'ring-1 ring-bone' : 'ring-1 ring-transparent hover:ring-bone/40'
            }`}
          >
            <span className={`block rounded-full ${dim}`} style={{ background: c.hex, boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.12)' }} />
          </button>
        )
      })}
    </div>
  )
}

export function SizeSelector({ sizes, value, onChange }: { sizes: string[]; value: string; onChange: (s: string) => void }) {
  return (
    <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6" role="radiogroup" aria-label="Size">
      {sizes.map((s) => (
        <button
          key={s}
          role="radio"
          aria-checked={s === value}
          onClick={() => onChange(s)}
          className={`label py-3 transition-colors duration-300 ${
            s === value ? 'bg-bone text-ink' : 'border border-line text-bone hover:border-bone/60'
          }`}
        >
          {s}
        </button>
      ))}
    </div>
  )
}

export function QuantityControl({
  value,
  onChange,
  max = 99,
  small,
}: {
  value: number
  onChange: (n: number) => void
  max?: number
  small?: boolean
}) {
  const h = small ? 'h-8' : 'h-12'
  return (
    <div className={`inline-flex items-center border border-line ${h}`}>
      <button aria-label="Decrease quantity" onClick={() => onChange(Math.max(1, value - 1))} className={`grid ${h} w-9 place-items-center hover:bg-white/5`}>
        <Minus size={12} />
      </button>
      <span className="label w-8 text-center">{value}</span>
      <button
        aria-label="Increase quantity"
        onClick={() => onChange(Math.min(max, value + 1))}
        className={`grid ${h} w-9 place-items-center hover:bg-white/5 disabled:opacity-30`}
        disabled={value >= max}
      >
        <Plus size={12} />
      </button>
    </div>
  )
}

export function Rating({ value, count }: { value: number; count?: number }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-mute">
      <span className="inline-flex">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star key={i} size={11} className={i <= Math.round(value) ? 'fill-sand text-sand' : 'text-graphite'} />
        ))}
      </span>
      <span>{value.toFixed(1)}</span>
      {count !== undefined && <span className="opacity-60">({count})</span>}
    </span>
  )
}

export function Badge({ badge }: { badge: BadgeType }) {
  if (!badge) return null
  const style = {
    new: 'bg-bone text-ink',
    sale: 'bg-signal text-bone',
    limited: 'border border-bone/60 text-bone backdrop-blur',
  }[badge]
  const text = { new: 'New Arrival', sale: 'Sale', limited: 'Limited' }[badge]
  return <span className={`label px-2 py-1 text-[9px] ${style}`}>{text}</span>
}

export function Spinner({ className = '' }: { className?: string }) {
  return <span className={`inline-block h-4 w-4 animate-spin rounded-full border border-current border-t-transparent ${className}`} />
}

export function SectionHeading({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-10 flex flex-col justify-between gap-6 md:mb-16 md:flex-row md:items-end">
      <div>
        <p className="label mb-4 text-mute">{eyebrow}</p>
        <h2 className="display text-5xl md:text-7xl lg:text-8xl">{title}</h2>
      </div>
      {children}
    </div>
  )
}

/** Sale-aware price: current price, original struck through and the discount, or just the price. */
export function PriceTag({
  price,
  compare,
  size = 'sm',
  align = 'left',
}: {
  price: number
  compare?: number | null
  size?: 'sm' | 'lg'
  align?: 'left' | 'right'
}) {
  const off = discountPercent({ price, compare_price: compare ?? null })
  const big = size === 'lg'
  return (
    <div className={`flex flex-wrap items-baseline gap-x-2.5 gap-y-1 ${align === 'right' ? 'justify-end' : ''}`}>
      <span className={`${big ? 'text-2xl' : 'text-sm'} ${off ? 'font-medium text-signal' : ''}`}>{money(price)}</span>
      {off > 0 && (
        <>
          <span className={`${big ? 'text-base' : 'text-xs'} text-mute line-through`} aria-label={`was ${money(compare!)}`}>
            {money(compare!)}
          </span>
          <span className={`label bg-signal px-1.5 py-0.5 text-bone ${big ? 'text-[10px]' : 'text-[8px]'}`}>−{off}% off</span>
        </>
      )}
    </div>
  )
}
