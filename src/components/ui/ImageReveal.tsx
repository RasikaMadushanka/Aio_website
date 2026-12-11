import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from '../../animations/gsap'
import { img } from '../../data/format'

interface Props {
  src: string
  alt: string
  className?: string
  width?: number
  /** Parallax strength in percent of the frame height. */
  parallax?: number
}

/** Clip-path wipe on scroll + gentle inner parallax, used for editorial imagery. */
export function ImageReveal({ src, alt, className = '', width = 1400, parallax = 12 }: Props) {
  const wrap = useRef<HTMLDivElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const [loaded, setLoaded] = useState(false)

  // Layout effect: animations are reverted before React removes the DOM on navigation.
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        wrap.current,
        { clipPath: 'inset(100% 0% 0% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 1.6,
          ease: 'expo.inOut',
          scrollTrigger: { trigger: wrap.current, start: 'top 85%' },
        },
      )
      gsap.fromTo(
        image.current,
        { yPercent: -parallax, scale: 1.18 },
        {
          yPercent: parallax,
          scale: 1.05,
          ease: 'none',
          scrollTrigger: { trigger: wrap.current, start: 'top bottom', end: 'bottom top', scrub: true },
        },
      )
    })
    return () => ctx.revert()
  }, [parallax])

  return (
    <div ref={wrap} className={`relative overflow-hidden bg-char ${className}`}>
      <img
        ref={image}
        src={img(src, width)}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        className={`h-full w-full object-cover transition-opacity duration-700 ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  )
}
