import { useEffect, useState } from 'react'

/** Returns the id of the section crossing the upper-middle of the viewport, plus page-scrolled state. */
export function useActiveSection(ids: readonly string[]): { active: string; scrolled: boolean } {
  const [active, setActive] = useState(ids[0] ?? '')
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    let raf = 0
    const measure = () => {
      raf = 0
      const doc = document.documentElement
      const probe = window.innerHeight * 0.38
      let current = ids[0] ?? ''
      for (const id of ids) {
        const el = document.getElementById(id)
        if (!el) continue
        const rect = el.getBoundingClientRect()
        if (rect.top <= probe) current = id
      }
      // If the bottom of the page is reached, mark the last section active.
      if (window.innerHeight + window.scrollY >= doc.scrollHeight - 4) {
        current = ids[ids.length - 1] ?? current
      }
      setActive((prev) => (prev === current ? prev : current))
      setScrolled((prev) => {
        const next = window.scrollY > 48
        return prev === next ? prev : next
      })
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure)
    }
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      if (raf) cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [ids])

  return { active, scrolled }
}
