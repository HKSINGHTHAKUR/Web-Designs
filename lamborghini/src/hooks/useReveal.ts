import { useLayoutEffect, useRef, type RefObject } from 'react'
import { gsap, prefersReducedMotion } from '../animations/gsap'

type RevealOptions = {
  /** Elements to reveal, relative to the returned root ref. Default: [data-reveal] */
  selector?: string
  y?: number
  stagger?: number
  start?: string
}

/**
 * Lightweight editorial reveal: each matched element rises into place once when
 * it enters the viewport. Reduced-motion visitors see static content.
 */
export function useReveal<T extends HTMLElement>(options: RevealOptions = {}): RefObject<T | null> {
  const { selector = '[data-reveal]', y = 34, start = 'top 88%' } = options
  const root = useRef<T | null>(null)

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const rootEl = root.current
    if (!rootEl) return
    const ctx = gsap.context(() => {
      const elements = gsap.utils.toArray<HTMLElement>(selector)
      elements.forEach((el) => {
        gsap.fromTo(
          el,
          { y, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.95,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start, once: true },
          },
        )
      })
    }, rootEl)
    return () => ctx.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return root
}
