import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { gsap, ScrollTrigger, prefersReducedMotion } from '../animations/gsap'
import { HERITAGE, HERITAGE_GRADES, type HeritageCar } from '../data/heritage'
import { useIsDesktop, useReducedMotion } from '../hooks/useMediaQuery'
import { useReveal } from '../hooks/useReveal'
import SmartImage from '../components/SmartImage'
import { cn } from '../utils/cn'
import { getLenis, scrollToId } from '../utils/scroll'

type LayoutSpec = { frame: string; name: string; year: string; copy: string; clip: string }

/** Every panel composes the same three elements differently, following the car's era. */
const LAYOUTS: Record<HeritageCar['layout'], LayoutSpec> = {
  left: {
    frame: 'left-[3vw] top-[26vh] h-[51vh] w-[42vw]',
    name: 'left-[3vw] top-[15vh] text-[10.5vw]',
    year: 'right-[1vw] top-[12.5vh] text-[15vw]',
    copy: 'left-[48vw] top-[33vh] w-[18.5vw]',
    clip: 'polygon(0 0, 100% 0, 100% 84%, 91% 100%, 0 100%)',
  },
  right: {
    frame: 'right-[3vw] top-[26vh] h-[51vh] w-[42vw]',
    name: 'right-[3vw] top-[15vh] text-[9.8vw]',
    year: 'left-[1vw] top-[13vh] text-[15vw]',
    copy: 'left-[4vw] top-[34vh] w-[18.5vw]',
    clip: 'polygon(9% 0, 100% 0, 100% 100%, 0 100%, 0 14%)',
  },
  low: {
    frame: 'left-[9vw] top-[17vh] h-[43vh] w-[41vw]',
    name: 'left-[3vw] bottom-[10vh] text-[10.5vw]',
    year: 'right-[2vw] top-[13vh] text-[14vw]',
    copy: 'right-[3vw] top-[36vh] w-[17.5vw]',
    clip: 'polygon(0 10%, 100% 0, 100% 90%, 0 100%)',
  },
  wide: {
    frame: 'left-[3vw] top-[26vh] h-[51vh] w-[43vw]',
    name: 'right-[2vw] top-[16vh] text-[10vw]',
    year: 'left-[2vw] bottom-[11vh] text-[14vw]',
    copy: 'right-[3vw] top-[37vh] w-[19vw]',
    clip: 'polygon(0 0, 100% 0, 100% 90%, 94% 100%, 0 100%)',
  },
}

function nameClassFor(car: HeritageCar): string {
  if (car.id === 'aventador-svj') return 'left-[3vw] top-[16vh] text-[8vw]'
  return LAYOUTS[car.layout].name
}

function eraLabel(year: string): string {
  return HERITAGE_GRADES.find((grade) => grade.from === year)?.label ?? 'Era grade'
}

/* ─────────────────────────  Vertical journey (mobile, tablet, reduced motion)  ───────────────────────── */

function VerticalHeritage() {
  return (
    <div className="relative px-5 pb-20 md:px-8 md:pb-24">
      <ol className="border-t border-ivory/12">
        {HERITAGE.map((car, i) => {
          const layout = LAYOUTS[car.layout]
          return (
            <li key={car.id} className="border-b border-ivory/12 py-12 md:py-16">
              <article className="relative">
                <div className="kicker flex items-center justify-between gap-3 text-[9px]">
                  <span className="flex items-center gap-2 text-ivory/50">
                    <span style={{ color: car.accent }}>{String(i + 1).padStart(2, '0')}</span>
                    <span className="h-px w-5 bg-ivory/25" />
                    {car.span}
                  </span>
                  <span className="text-ivory/30">{eraLabel(car.year)}</span>
                </div>

                <div className="mt-3 flex items-end justify-between gap-4">
                  <h3 className="display text-[17vw] leading-[0.84] text-ivory sm:text-[12vw] lg:text-[7.5vw]">
                    {car.model}
                    <span style={{ color: car.accent }}>.</span>
                  </h3>
                  <span className="display hidden shrink-0 text-[9vw] leading-none text-ivory/10 sm:block lg:hidden" aria-hidden>
                    {car.year}
                  </span>
                </div>

                <div
                  className="relative mt-5 aspect-[4/3] w-full overflow-hidden bg-[#0d0e10] sm:aspect-[16/10] lg:aspect-[16/9]"
                  style={{ clipPath: layout.clip }}
                >
                  <SmartImage
                    name={car.image}
                    alt={car.imageAlt}
                    sizes="(min-width: 1024px) 80vw, 100vw"
                    className={cn('h-full w-full object-cover brightness-[0.9]', car.grade)}
                    style={{ objectPosition: car.imagePosition }}
                  />
                  <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,8,0.35)_0%,transparent_30%,transparent_72%,rgba(8,8,8,0.62)_100%)]" />
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 mix-blend-soft-light"
                    style={{ background: `radial-gradient(ellipse at 28% 36%, ${car.accent}55, transparent 62%)` }}
                  />
                  <span className="kicker absolute left-4 top-4 z-10 border border-ivory/15 bg-obsidian/70 px-2.5 py-1.5 text-[8px] text-ivory/70 backdrop-blur-sm">
                    Archive plate · H{String(i + 1).padStart(2, '0')}
                  </span>
                </div>

                <div className="mt-5 grid gap-5 lg:grid-cols-12 lg:items-end lg:gap-10">
                  <div className="lg:col-span-7">
                    <p className="display-soft text-[22px] leading-[1.05] text-ivory md:text-[26px]">{car.subtitle}</p>
                    <p className="mt-3 max-w-[52ch] text-[14px] leading-[1.7] text-ivory/65 md:text-[15px]">{car.story}</p>
                  </div>
                  <div className="lg:col-span-5 lg:text-right">
                    <p className="kicker text-[9px] leading-relaxed" style={{ color: car.accent }}>
                      {car.spec}
                    </p>
                    <p className="kicker mt-2 text-[8px] text-ivory/35">Source: official Lamborghini milestones</p>
                  </div>
                </div>
              </article>
            </li>
          )
        })}
      </ol>

      <div className="mt-10 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
        <p className="display text-[9vw] leading-[0.86] text-ivory sm:text-[5vw] lg:text-[4vw]">
          The argument <span className="type-outline">continues.</span>
        </p>
        <button
          type="button"
          onClick={() => scrollToId('configure')}
          className="group inline-flex min-h-12 items-center gap-3 border border-giallo bg-giallo px-5 py-3 text-obsidian transition-colors hover:border-ivory hover:bg-ivory"
        >
          <span className="kicker text-[10px] font-medium">Enter the atelier</span>
          <ArrowRight size={15} strokeWidth={1.6} className="transition-transform group-hover:translate-x-1" aria-hidden />
        </button>
      </div>
    </div>
  )
}

/* ─────────────────────────  Horizontal gallery (desktop, pinned)  ───────────────────────── */

type TrackInfo = { panels: HTMLElement[]; getDistance: () => number }
type TriggerInfo = { getStart: () => number; getEnd: () => number }

function PinnedHeritage() {
  const pinRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const trackInfo = useRef<TrackInfo | null>(null)
  const triggerInfo = useRef<TriggerInfo | null>(null)
  const [activeIndex, setActiveIndex] = useState(0)

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const pin = pinRef.current
    const track = trackRef.current
    if (!pin || !track) return
    let refreshTimer = 0

    const ctx = gsap.context(() => {
      const panels = gsap.utils.toArray<HTMLElement>('.heritage-panel', track)
      const getDistance = () => Math.max(0, track.scrollWidth - window.innerWidth)
      trackInfo.current = { panels, getDistance }

      const tween = gsap.to(track, {
        x: () => -getDistance(),
        ease: 'none',
        scrollTrigger: {
          trigger: pin,
          start: 'top top',
          end: () => `+=${getDistance() + window.innerHeight * 0.3}`,
          pin: true,
          scrub: 0.65,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressRef.current) progressRef.current.style.transform = `scaleX(${self.progress})`
            const max = getDistance()
            const x = self.progress * max
            const probe = x + window.innerWidth * 0.34
            let idx = 0
            for (let i = 0; i < panels.length; i += 1) {
              if (panels[i].offsetLeft <= probe) idx = i
            }
            const next = Math.min(panels.length - 1, idx)
            setActiveIndex((prev) => (prev === next ? prev : next))
          },
        },
      })

      const st = tween.scrollTrigger
      triggerInfo.current = {
        getStart: () => st?.start ?? 0,
        getEnd: () => st?.end ?? 0,
      }
    }, pin)

    refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 80)
    return () => {
      window.clearTimeout(refreshTimer)
      trackInfo.current = null
      triggerInfo.current = null
      ctx.revert()
    }
  }, [])

  const jumpTo = useCallback((panelIndex: number) => {
    const info = trackInfo.current
    const trigger = triggerInfo.current
    if (!info || !trigger) return
    const panel = info.panels[panelIndex]
    if (!panel) return
    const vw = window.innerWidth
    const max = info.getDistance()
    const targetX = Math.max(0, Math.min(max, panel.offsetLeft - vw * 0.05))
    const progress = max > 0 ? targetX / max : 0
    const top = trigger.getStart() + progress * (trigger.getEnd() - trigger.getStart())
    const reduced = prefersReducedMotion()
    const lenis = getLenis()
    if (lenis) {
      lenis.scrollTo(top, { duration: reduced ? 0 : 1.25, force: true })
    } else {
      window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' })
    }
  }, [])

  const currentCar = HERITAGE[activeIndex]
  const isFinalPanel = activeIndex >= HERITAGE.length

  return (
    <div ref={pinRef} className="relative hidden h-[100svh] overflow-hidden bg-[#070809] lg:block">
      {/* Fixed stage atmosphere */}
      <div aria-hidden className="pointer-events-none absolute inset-0 blueprint opacity-30" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-20 h-28 bg-[linear-gradient(180deg,#080808,transparent)]" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-40 bg-[linear-gradient(0deg,#080808_8%,rgba(8,8,8,0.7)_46%,transparent)]" />

      {/* Horizontal track */}
      <div ref={trackRef} className="heritage-track relative flex h-full w-max will-change-transform">
        {HERITAGE.map((car, i) => {
          const layout = LAYOUTS[car.layout]
          return (
            <article
              key={car.id}
              className="heritage-panel relative h-full w-[78vw] shrink-0 overflow-hidden border-r border-ivory/10 xl:w-[72vw]"
              aria-label={`${car.year} — ${car.model}, ${car.subtitle}`}
            >
              {/* Era atmosphere */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0"
                style={{ background: `radial-gradient(ellipse at 32% 42%, ${car.accent}1f 0%, transparent 56%)` }}
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-y-0 left-0 w-px opacity-70"
                style={{ background: `linear-gradient(180deg, transparent, ${car.accent}, transparent)` }}
              />

              {/* Oversized year */}
              <div aria-hidden className={cn('display type-outline-faint pointer-events-none absolute select-none leading-none', layout.year)}>
                {car.year}
              </div>

              {/* Panel chrome */}
              <div className="pointer-events-none absolute inset-x-[3vw] top-[calc(72px+2.2svh)] z-30 flex items-center justify-between">
                <div className="kicker flex items-center gap-3 text-[9px]">
                  <span style={{ color: car.accent }}>{String(i + 1).padStart(2, '0')}</span>
                  <span className="h-px w-7 bg-ivory/25" />
                  <span className="text-ivory/55">{car.span}</span>
                  <span className="h-1 w-1 rotate-45 bg-ivory/25" />
                  <span className="text-ivory/40">{eraLabel(car.year)}</span>
                </div>
                <span className="kicker text-[8px] text-ivory/35">Archive plate H{String(i + 1).padStart(2, '0')}</span>
              </div>

              {/* Model name */}
              <h3 className={cn('display pointer-events-none absolute z-20 select-none whitespace-nowrap leading-[0.82] text-ivory', nameClassFor(car))}>
                {car.model}
                <span style={{ color: car.accent }}>.</span>
              </h3>

              {/* Photographic plate */}
              <div className={cn('absolute z-10 overflow-hidden bg-[#0d0e10]', layout.frame)}>
                <div className="absolute inset-0" style={{ clipPath: layout.clip }}>
                  <SmartImage
                    name={car.image}
                    alt={car.imageAlt}
                    sizes="(min-width: 1280px) 42vw, 50vw"
                    className={cn('h-full w-full object-cover brightness-[0.9]', car.grade)}
                    style={{ objectPosition: car.imagePosition }}
                  />
                  <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(100deg,rgba(7,8,9,0.5)_0%,transparent_28%,transparent_80%,rgba(7,8,9,0.3)_100%)]" />
                  <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(7,8,9,0.35)_0%,transparent_34%,transparent_72%,rgba(7,8,9,0.58)_100%)]" />
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 mix-blend-soft-light"
                    style={{ background: `radial-gradient(ellipse at 30% 36%, ${car.accent}55, transparent 62%)` }}
                  />
                </div>
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
                  <polygon points="0,0 100,0 100,100 0,100" fill="none" stroke="none" />
                </svg>
                <span className="kicker absolute bottom-4 left-4 z-10 border border-ivory/15 bg-obsidian/65 px-2.5 py-1.5 text-[8px] text-ivory/70 backdrop-blur-sm">
                  {car.year} · {car.model}
                </span>
              </div>

              {/* Editorial copy */}
              <div className={cn('absolute z-30', layout.copy)}>
                <span className="block h-px w-10" style={{ background: car.accent }} />
                <p className="display-soft mt-4 text-[22px] leading-[1.05] text-ivory xl:text-[25px]">{car.subtitle}</p>
                <p className="mt-4 text-[13.5px] leading-[1.7] text-ivory/65 xl:text-[14px]">{car.story}</p>
                <p className="kicker mt-5 text-[9px] leading-relaxed" style={{ color: car.accent }}>
                  {car.spec}
                </p>
                <a
                  href="https://www.lamborghini.com/en-en/history/milestones"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="kicker group mt-3 inline-flex items-center gap-2 text-[8px] text-ivory/35 transition-colors hover:text-giallo"
                >
                  Source: Lamborghini milestones
                  <ArrowUpRight size={10} strokeWidth={1.4} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                </a>
              </div>
            </article>
          )
        })}

        {/* Final plate */}
        <article className="heritage-panel relative flex h-full w-[56vw] shrink-0 items-center overflow-hidden px-[4vw] xl:w-[48vw]">
          <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse at 30% 50%, rgba(233,189,40,0.1), transparent 60%)' }} />
          <div aria-hidden className="pointer-events-none absolute right-[3vw] top-[18vh] select-none text-[15vw] leading-none">
            <span className="display type-outline-faint">2026</span>
          </div>
          <div className="relative z-10 max-w-[34vw]">
            <div className="kicker flex items-center gap-3 text-giallo">
              <span className="inline-block h-1.5 w-1.5 rotate-45 bg-giallo" />
              Fin — 1966 → now
            </div>
            <p className="display mt-5 text-[7.2vw] leading-[0.82] text-ivory">
              The argument <span className="type-outline">continues.</span>
            </p>
            <p className="mt-6 max-w-[38ch] text-[15px] leading-[1.7] text-ivory/65">
              Six generations, one obsession: build the most provocative answer to the question of speed. The next chapter is already electrified — and it
              is yours to compose.
            </p>
            <button
              type="button"
              onClick={() => scrollToId('configure')}
              className="group mt-8 inline-flex min-h-12 items-center gap-3 border border-giallo bg-giallo px-5 py-3 text-obsidian transition-colors hover:border-ivory hover:bg-ivory"
            >
              <span className="kicker text-[10px] font-medium">Enter the atelier</span>
              <ArrowRight size={15} strokeWidth={1.6} className="transition-transform group-hover:translate-x-1" aria-hidden />
            </button>
          </div>
        </article>
      </div>

      {/* Stage controls */}
      <div className="absolute inset-x-[4vw] bottom-[4vh] z-40 flex items-end justify-between gap-6">
        <div className="shrink-0">
          <div className="kicker flex items-baseline gap-2 text-[9px] text-ivory/50">
            {isFinalPanel ? (
              <>
                <span className="text-giallo">Fin</span> — the bloodline continues
              </>
            ) : (
              <>
                <span className="text-giallo">{String(activeIndex + 1).padStart(2, '0')}</span> / 06 — {currentCar.model}
                <span className="text-ivory/35">{currentCar.year}</span>
              </>
            )}
          </div>
          <div className="mt-3 h-px w-[22vw] bg-ivory/12">
            <div ref={progressRef} className="h-full origin-left bg-giallo" style={{ transform: 'scaleX(0)' }} />
          </div>
        </div>

        <div role="group" aria-label="Jump to a generation" className="no-scrollbar flex max-w-[64vw] items-stretch overflow-x-auto border border-ivory/15 bg-obsidian/75 backdrop-blur-sm">
          {HERITAGE.map((car, i) => {
            const active = activeIndex === i
            return (
              <button
                key={car.id}
                type="button"
                onClick={() => jumpTo(i)}
                aria-label={`Jump to ${car.model}, ${car.year}`}
                aria-current={active ? 'true' : undefined}
                className={cn(
                  'kicker min-h-10 shrink-0 border-r border-ivory/12 px-3 py-2 text-[8px] transition-colors last:border-r-0 xl:px-3.5 xl:text-[8.5px]',
                  active ? 'bg-giallo text-obsidian' : 'text-ivory/60 hover:bg-ivory/10 hover:text-ivory',
                )}
              >
                <span className={cn('mr-1.5 hidden xl:inline', active ? 'text-obsidian/60' : 'text-giallo/70')}>{String(i + 1).padStart(2, '0')}</span>
                {car.model}
              </button>
            )
          })}
        </div>
      </div>

      <div className="sr-only" role="status" aria-live="polite">
        {isFinalPanel ? 'Final plate — the bloodline continues.' : `${currentCar.year}, ${currentCar.model}. ${currentCar.subtitle}.`}
      </div>
    </div>
  )
}

/* ─────────────────────────  Section  ───────────────────────── */

export default function Heritage() {
  const root = useReveal<HTMLElement>({ selector: '[data-reveal]' })
  const isDesktop = useIsDesktop()
  const reduced = useReducedMotion()
  const pinned = isDesktop && !reduced

  return (
    <section id="heritage" ref={root} aria-label="Heritage — An Unbroken Bloodline" className="relative bg-[#070809]">
      <header className="relative px-5 pb-10 pt-24 md:px-8 md:pb-12 md:pt-32 lg:px-[5vw] lg:pb-14 lg:pt-36">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-8" data-reveal>
            <div className="kicker flex items-center gap-3 text-giallo">
              <span className="inline-block h-1.5 w-1.5 rotate-45 bg-giallo" />
              Chapter 04 — An unbroken bloodline
            </div>
            <h2 className="display mt-5 text-[16vw] leading-[0.8] text-ivory sm:text-[12vw] lg:text-[8.6vw]">
              An Unbroken <span className="type-outline">Bloodline</span>
              <span className="text-giallo">.</span>
            </h2>
          </div>
          <div className="lg:col-span-4 lg:pb-2" data-reveal>
            <p className="max-w-[42ch] text-[15px] leading-[1.65] text-ivory/65">
              From the transverse V12 that invented the supercar to the electrified flagship, every generation sharpened the same idea: a mid-engine
              Lamborghini must look like it is already moving.
            </p>
            <p className="kicker mt-5 text-[9px] leading-relaxed text-ivory/40">
              1966 — 2023 · Six plates · Colours graded by era
            </p>
          </div>
        </div>
      </header>

      {pinned ? <PinnedHeritage /> : <VerticalHeritage />}
    </section>
  )
}
