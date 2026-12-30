import { useEffect, useRef } from 'react'
import { gsap } from '../animations/gsap'
import { INTRO_SESSION_KEY, INTRO_STORAGE_KEY } from '../config/site'
import { lockScroll } from '../utils/scroll'
import SmartImage from './SmartImage'

type IgnitionProps = {
  onFinish: () => void
}

const CLIPS = [
  'polygon(0 0, 100% 0, 100% 34%, 0 44%)',
  'polygon(0 44%, 100% 34%, 100% 66%, 0 76%)',
  'polygon(0 76%, 100% 66%, 100% 100%, 0 100%)',
]

/**
 * Cinematic arrival: architecture light → silhouette → headlights → typography → reveal.
 * Brief (≈4.3 s), skippable with Escape or the button, shown once per visitor.
 */
export default function Ignition({ onFinish }: IgnitionProps) {
  const root = useRef<HTMLDivElement>(null)
  const finished = useRef(false)
  const skipRef = useRef<HTMLButtonElement>(null)
  const finishRef = useRef<() => void>(() => undefined)

  useEffect(() => {
    const rootEl = root.current
    if (!rootEl) return
    lockScroll(true)

    const finish = () => {
      if (finished.current) return
      finished.current = true
      try {
        localStorage.setItem(INTRO_STORAGE_KEY, '1')
        sessionStorage.setItem(INTRO_SESSION_KEY, '1')
      } catch {
        /* storage can be blocked — the intro simply shows again */
      }
      onFinish()
    }
    finishRef.current = finish

    const ctx = gsap.context(() => {
      const slabs = gsap.utils.toArray<HTMLElement>('.ig-slab')
      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        onComplete: finish,
      })

      gsap.set('.ig-line > span', { yPercent: 112 })
      gsap.set('.ig-meta', { autoAlpha: 0, y: 12 })

      // 1 — architectural line of light
      tl.fromTo('.ig-rule', { scaleX: 0 }, { scaleX: 1, duration: 1.05, ease: 'expo.out' }, 0)
      tl.fromTo('.ig-slit', { opacity: 0, scaleY: 0.2 }, { opacity: 1, scaleY: 1, duration: 1.2, ease: 'power2.out' }, 0.1)

      // 2 — silhouette emerges from black
      tl.fromTo(
        '.ig-car',
        { opacity: 0, scale: 1.06, filter: 'brightness(0.08) saturate(0.25) contrast(1.08)' },
        { opacity: 1, scale: 1, filter: 'brightness(0.34) saturate(0.5) contrast(1.08)', duration: 1.45, ease: 'power2.out' },
        0.35,
      )

      // 3 — headlights wake
      tl.to('.ig-car', { filter: 'brightness(0.98) saturate(0.94) contrast(1.04)', duration: 0.75, ease: 'power2.inOut' }, 1.35)
      tl.fromTo('.ig-flash', { opacity: 0, scale: 0.8 }, { opacity: 0.9, scale: 1.1, duration: 0.28, ease: 'power2.out' }, 1.42)
      tl.to('.ig-flash', { opacity: 0.16, duration: 0.5, ease: 'power2.inOut' }, 1.72)

      // 4 — title arrives, line by line
      tl.to('.ig-line > span', { yPercent: 0, duration: 0.95, stagger: 0.12, ease: 'expo.out' }, 1.72)
      tl.to('.ig-meta', { autoAlpha: 1, y: 0, duration: 0.55, ease: 'power2.out' }, 2.25)

      // 5 — hold, then cut the panels away
      tl.to('.ig-content', { opacity: 0, y: -22, duration: 0.55, ease: 'power2.in' }, 3.38)
      tl.to(slabs[0], { yPercent: -118, duration: 0.95, ease: 'expo.inOut' }, 3.55)
      tl.to(slabs[1], { xPercent: 118, duration: 0.95, ease: 'expo.inOut' }, 3.6)
      tl.to(slabs[2], { yPercent: 118, duration: 0.95, ease: 'expo.inOut' }, 3.65)
    }, rootEl)

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        finishRef.current()
      }
    }
    window.addEventListener('keydown', onKey)

    return () => {
      window.removeEventListener('keydown', onKey)
      ctx.revert()
      lockScroll(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[120] overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Ignition — introduction to The Art of Aggression"
    >
      {/* Cinematic slabs that close the page and cut away at the end */}
      <div aria-hidden className="absolute inset-0 z-0">
        {CLIPS.map((clip, i) => (
          <div key={clip} className="ig-slab absolute inset-0 will-change-transform" style={{ clipPath: clip }}>
            <div
              className="absolute inset-0"
              style={{
                background:
                  i === 1
                    ? 'linear-gradient(100deg, #0a0b0c 0%, #131416 48%, #0b0c0d 100%)'
                    : 'linear-gradient(180deg, #050505 0%, #0b0c0d 100%)',
              }}
            />
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
              {i === 0 && <line x1="0" y1="44" x2="100" y2="34" stroke="#e9bd28" strokeOpacity="0.55" strokeWidth="1" vectorEffect="non-scaling-stroke" />}
              {i === 1 && (
                <>
                  <line x1="0" y1="44" x2="100" y2="34" stroke="#efeee9" strokeOpacity="0.16" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                  <line x1="0" y1="76" x2="100" y2="66" stroke="#e9bd28" strokeOpacity="0.55" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                </>
              )}
              {i === 2 && <line x1="0" y1="76" x2="100" y2="66" stroke="#efeee9" strokeOpacity="0.16" strokeWidth="1" vectorEffect="non-scaling-stroke" />}
            </svg>
          </div>
        ))}
      </div>

      <div className="ig-content absolute inset-0 z-10">
        {/* Architectural slit of light */}
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="ig-slit beam-drift absolute left-[58%] top-[-30%] h-[165%] w-[16vw] origin-center rotate-[24deg] bg-[linear-gradient(90deg,transparent,rgba(239,238,233,0.04)_30%,rgba(233,189,40,0.13)_50%,rgba(239,238,233,0.05)_66%,transparent)] md:left-[36%]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_62%_48%,rgba(233,189,40,0.08),transparent_46%)]" />
        </div>

        {/* The car wakes */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="ig-car absolute left-1/2 top-[43%] w-[168vw] max-w-none -translate-x-1/2 -translate-y-1/2 will-change-transform md:left-[61%] md:top-[47%] md:w-[92vw] lg:w-[78vw]">
            <div
              className="relative aspect-[3133/2350] overflow-hidden"
              style={{ clipPath: 'polygon(13% 0, 100% 0, 100% 80%, 87% 100%, 0 100%, 0 62%)' }}
            >
              <SmartImage
                name="hero-revuelto"
                alt=""
                sizes="(min-width: 768px) 90vw, 170vw"
                loading="eager"
                fetchPriority="high"
                decoding="sync"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-[linear-gradient(90deg,#080808_0%,rgba(8,8,8,0.72)_14%,transparent_55%)]" />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,8,0.5)_0%,transparent_26%,transparent_74%,rgba(8,8,8,0.88)_100%)]" />
            </div>
          </div>
          <div
            className="ig-flash pointer-events-none absolute inset-0 opacity-0 will-change-transform"
            style={{
              background:
                'radial-gradient(ellipse 34% 26% at 67% 49%, rgba(255,236,178,0.8) 0%, rgba(233,189,40,0.3) 34%, transparent 72%)',
              mixBlendMode: 'screen',
            }}
          />
        </div>

        {/* Top bar */}
        <div className="absolute inset-x-0 top-0 z-30 flex items-start justify-between px-5 pt-5 md:px-10 md:pt-8">
          <div className="flex items-center gap-3">
            <svg viewBox="0 0 42 24" className="h-4 w-7 text-giallo" fill="none" aria-hidden>
              <path d="M6 1h30l5 11-5 11H6L1 12z" stroke="currentColor" strokeWidth="1.3" />
              <path d="M13 12h8l3-5 3 5h5" stroke="currentColor" strokeWidth="1.3" />
            </svg>
            <div className="kicker text-ivory/70">
              Automobili Lamborghini
              <span className="block text-ivory/35">Concept exhibition — MMXXVI</span>
            </div>
          </div>
          <button
            ref={skipRef}
            type="button"
            onClick={() => finishRef.current()}
            className="kicker group flex items-center gap-3 border border-ivory/20 px-3 py-2 text-ivory/80 transition-colors hover:border-giallo hover:text-giallo md:px-4 md:py-2.5"
          >
            Skip ignition
            <span className="flex h-5 w-5 items-center justify-center border border-ivory/25 transition-colors group-hover:border-giallo">
              <svg viewBox="0 0 10 10" className="h-2.5 w-2.5" aria-hidden>
                <path d="M1 1l8 8M9 1L1 9" stroke="currentColor" strokeWidth="1.2" fill="none" />
              </svg>
            </span>
          </button>
        </div>

        {/* Title */}
        <div className="absolute inset-x-0 bottom-[8svh] z-20 px-5 md:bottom-[9svh] md:px-[5vw]">
          <div className="kicker mb-4 flex items-center gap-3 text-giallo md:mb-6">
            <span className="inline-block h-1.5 w-1.5 rotate-45 bg-giallo" />
            The exhibition is about to begin
          </div>
          <h1 className="display text-ivory">
            <span className="ig-line block overflow-hidden pb-[0.03em] text-[13.5vw] md:text-[8.6vw]">
              <span className="block">The Art of</span>
            </span>
            <span className="ig-line block overflow-hidden pb-[0.03em] pl-[7vw] text-[18.5vw] md:pl-[13vw] md:text-[12.4vw]">
              <span className="block">
                <span className="type-outline">Aggression</span>
                <span className="text-giallo">.</span>
              </span>
            </span>
          </h1>
          <div className="ig-meta mt-5 flex items-end justify-between gap-6 md:mt-7">
            <div className="ig-rule h-px flex-1 origin-left bg-ivory/25" />
            <p className="kicker max-w-[34ch] text-right text-[9px] text-ivory/55 md:text-[10px]">
              Six chapters · Three machines · One bloodline
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
