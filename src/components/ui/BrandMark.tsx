/**
 * The "aio" logo as vector shapes, traced from the brand artwork (public/brand/logo-original.jpeg).
 * Uses currentColor, so it is white on the dark theme and can be tinted anywhere.
 * Geometry: two rings (outer r155 / counter r67), the "a" stem and the two-part "i".
 */
export function BrandMark({ className = '', title = 'aio' }: { className?: string; title?: string }) {
  return (
    <svg viewBox="150 343 780 393" className={className} role="img" aria-label={title} fill="currentColor">
      <title>{title}</title>
      {/* a */}
      <path fillRule="evenodd" d="M305 426a155 155 0 1 0 0 310a155 155 0 1 0 0-310Zm0 88a67 67 0 1 1 0 134a67 67 0 1 1 0-134Z" />
      <rect x="372" y="581" width="88" height="150" />
      {/* i */}
      <rect x="496" y="343" width="88" height="73" />
      <rect x="496" y="449" width="88" height="282" />
      {/* o */}
      <path fillRule="evenodd" d="M775 426a155 155 0 1 0 0 310a155 155 0 1 0 0-310Zm0 88a67 67 0 1 1 0 134a67 67 0 1 1 0-134Z" />
    </svg>
  )
}
