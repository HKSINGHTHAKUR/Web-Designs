import type Lenis from 'lenis'
import { gsap, ScrollTrigger, prefersReducedMotion } from '../animations/gsap'

let lenis: Lenis | null = null
let tickerHandler: ((time: number) => void) | null = null
let loadHandler: (() => void) | null = null
let fontsHandler: (() => void) | null = null
let lockCount = 0

export async function startSmoothScroll(): Promise<() => void> {
  if (typeof window === 'undefined' || prefersReducedMotion()) return () => {}
  if (lenis) return cleanupSmoothScroll

  const { default: LenisCtor } = await import('lenis')
  lenis = new LenisCtor({
    lerp: 0.09,
    wheelMultiplier: 0.92,
    touchMultiplier: 1.25,
    smoothWheel: true,
    syncTouch: false,
    autoRaf: false,
  })

  lenis.on('scroll', ScrollTrigger.update)
  tickerHandler = (time: number) => lenis?.raf(time * 1000)
  gsap.ticker.add(tickerHandler)
  gsap.ticker.lagSmoothing(0)

  loadHandler = () => ScrollTrigger.refresh()
  fontsHandler = () => ScrollTrigger.refresh()
  window.addEventListener('load', loadHandler, { once: true })
  document.fonts?.ready.then(() => ScrollTrigger.refresh()).catch(() => undefined)

  if (lockCount > 0) lenis.stop()

  return cleanupSmoothScroll
}

export function cleanupSmoothScroll(): void {
  if (tickerHandler) gsap.ticker.remove(tickerHandler)
  if (loadHandler) window.removeEventListener('load', loadHandler)
  tickerHandler = null
  loadHandler = null
  fontsHandler = null
  lenis?.destroy()
  lenis = null
}

export function getLenis(): Lenis | null {
  return lenis
}

export function refreshScroll(): void {
  ScrollTrigger.refresh()
}

export function scrollToId(id: string, options: { immediate?: boolean } = {}): void {
  const target = document.getElementById(id)
  if (!target) return
  const reduced = prefersReducedMotion()
  if (lenis) {
    lenis.scrollTo(target, {
      offset: 0,
      duration: options.immediate || reduced ? 0 : 1.35,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      force: true,
    })
    return
  }
  const top = target.getBoundingClientRect().top + window.scrollY
  window.scrollTo({ top, behavior: options.immediate || reduced ? 'auto' : 'smooth' })
}

export function scrollToTop(): void {
  if (lenis) {
    lenis.scrollTo(0, { duration: prefersReducedMotion() ? 0 : 1.4, force: true })
  } else {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }
}

/** Stop page scroll while a modal, menu or the ignition overlay is open. */
export function lockScroll(locked: boolean): void {
  if (typeof document === 'undefined') return
  lockCount = Math.max(0, lockCount + (locked ? 1 : -1))
  const shouldLock = lockCount > 0
  document.documentElement.classList.toggle('scroll-locked', shouldLock)
  if (shouldLock) lenis?.stop()
  else lenis?.start()
}

/** Keep the page behind an overlay from scrolling when Lenis is not active. */
export function resetScrollLock(): void {
  lockCount = 0
  document.documentElement.classList.remove('scroll-locked')
  lenis?.start()
}
