import type { ReactNode } from 'react'
import type { OrderStatus } from '../../types'

export function PageHeader({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
      <div>
        <h1 className="display text-4xl md:text-5xl">{title}</h1>
        {sub && <p className="mt-2 text-sm text-mute">{sub}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  )
}

export function Panel({ title, action, children, className = '' }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`frame bg-char/40 ${className}`}>
      {title && (
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <h2 className="label text-mute">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

const STATUS: Record<OrderStatus, { dot: string; text: string; label: string }> = {
  pending: { dot: 'bg-amber-400', text: 'text-amber-200', label: 'New order' },
  processing: { dot: 'bg-sky-400', text: 'text-sky-200', label: 'Processing' },
  packing: { dot: 'bg-indigo-400', text: 'text-indigo-200', label: 'Packing' },
  delivering: { dot: 'bg-violet-400', text: 'text-violet-200', label: 'Out for delivery' },
  handed_over: { dot: 'bg-emerald-400', text: 'text-emerald-200', label: 'Handed over' },
  cancelled: { dot: 'bg-red-400', text: 'text-red-200', label: 'Cancelled' },
}

export const statusLabel = (s: OrderStatus) => STATUS[s].label

/** Status always pairs its colour with a text label — never colour alone. */
export function StatusPill({ status }: { status: OrderStatus }) {
  const s = STATUS[status]
  return (
    <span className={`inline-flex items-center gap-2 whitespace-nowrap text-xs ${s.text}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  )
}

export const btn = {
  primary: 'label inline-flex items-center gap-2 bg-bone px-4 py-2.5 text-ink transition-colors hover:bg-sand disabled:opacity-50',
  ghost: 'label inline-flex items-center gap-2 border border-line px-4 py-2.5 transition-colors hover:border-bone disabled:opacity-50',
  danger: 'label inline-flex items-center gap-2 border border-signal/40 px-4 py-2.5 text-signal transition-colors hover:bg-signal hover:text-bone',
}

export const th = 'label px-4 py-3 text-left text-[10px] font-normal text-mute'
export const td = 'px-4 py-3 text-sm'

export function ErrorNote({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="frame flex items-center justify-between gap-4 border-signal/40 bg-signal/5 p-4 text-sm text-signal">
      <span>{message}</span>
      {onRetry && (
        <button onClick={onRetry} className="label text-bone underline">
          Retry
        </button>
      )}
    </div>
  )
}
