import { useEffect } from 'react'
import { startSmoothScroll } from '../utils/scroll'

/**
 * Boots Lenis + GSAP ticking once. The cleanup destroys both when App unmounts.
 * Reduced-motion visitors stay on native scrolling.
 */
export function useSmoothScroll(): void {
  useEffect(() => {
    let cleanup: (() => void) | undefined
    let cancelled = false
    startSmoothScroll().then((fn) => {
      if (cancelled) fn()
      else cleanup = fn
    })
    return () => {
      cancelled = true
      cleanup?.()
    }
  }, [])
}
