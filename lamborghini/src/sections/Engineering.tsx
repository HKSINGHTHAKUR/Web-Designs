import { Suspense, lazy, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { gsap, ScrollTrigger, prefersReducedMotion } from '../animations/gsap'
import { ENGINEERING_SYSTEMS, type EngineeringSystem } from '../data/engineering'
import { useInView } from '../hooks/useInView'
import { useIsDesktop } from '../hooks/useMediaQuery'
import { useReveal } from '../hooks/useReveal'
import AeroFallback from '../three/AeroFallback'
import SmartImage from '../components/SmartImage'
import VisualErrorBoundary from '../components/VisualErrorBoundary'
import { cn } from '../utils/cn'

const AeroStudy = lazy(() => import('../three/AeroStudy'))

const CLIPS: Record<string, string> = {
  powertrain: 'polygon(10% 0, 100% 0, 100% 86%, 88% 100%, 0 100%, 0 22%)',
  aerodynamics: 'polygon(0 0, 100% 0, 100% 90%, 92% 100%, 0 100%)',
  chassis: 'polygon(0 0, 100% 0, 100% 100%, 12% 100%, 0 84%)',
  carbon: 'polygon(12% 0, 100% 0, 100% 100%, 0 100%, 0 28%)',
  braking: 'polygon(0 0, 88% 0, 100% 16%, 100% 100%, 0 100%)',
  hybrid: 'polygon(0 8%, 100% 0, 100% 92%, 0 100%)',
}

const OUTLINES: Record<string, string> = {
  powertrain: '10,0 100,0 100,86 88,100 0,100 0,22',
  aerodynamics: '0,0 100,0 100,90 92,100 0,100',
  chassis: '0,0 100,0 100,100 12,100 0,84',
  carbon: '12,0 100,0 100,100 0,100 0,28',
  braking: '0,0 88,0 100,16 100,100 0,100',
  hybrid: '0,8 100,0 100,92 0,100',
}

/* ─────────────────────────  Lazy R3F panel with fallback boundary  ───────────────────────── */

function AeroPanel({ active, poster }: { active: boolean; poster?: string }) {
  const [ref, inView] = useInView<HTMLDivElement>({ rootMargin: '180px', threshold: 0.01 })
  const show = active && inView
  return (
    <div ref={ref} className="h-full w-full">
      {show ? (
        <Suspense fallback={<AeroFallback loading />}>
          <VisualErrorBoundary
            fallback={<AeroFallback message="The interactive form study could not start on this device — showing a static illustration." />}
          >
            <AeroStudy />
          </VisualErrorBoundary>
        </Suspense>
      ) : (
        <div className="relative h-full w-full">
          {poster && (
            <SmartImage
              name="aero-wing"
              alt="Close-up of the active rear wing and yellow bodywork on the Lamborghini Revuelto"
              sizes="(min-width: 1024px) 58vw, 100vw"
              className="h-full w-full object-cover brightness-[0.5]"
              style={{ objectPosition: '50% 50%' }}
            />
          )}
          <div className="absolute inset-0">
            <AeroFallback loading={active} />
          </div>
        </div>
      )}
    </div>
  )
}

/* ─────────────────────────  Shared text pieces  ───────────────────────── */

function Facts({ system, fade = false }: { system: EngineeringSystem; fade?: boolean }) {
  return (
    <dl className={cn('mt-6 grid grid-cols-3 border-t border-ivory/15', fade && 'eng-fade')}>
      {system.facts.map((fact, i) => (
        <div key={fact.label} className={cn('flex min-w-0 flex-col py-3 pr-2', i > 0 && 'border-l border-ivory/10 pl-3')}>
          <dt className="kicker order-2 mt-1.5 text-[8px] leading-snug text-ivory/45">{fact.label}</dt>
          <dd className="display order-1 flex items-baseline gap-1 whitespace-nowrap text-[22px] font-extrabold leading-none text-ivory sm:text-[26px] md:text-[30px]">
            {fact.value}
            {fact.unit && <span className="mono text-[8px] font-normal tracking-[0.1em] text-giallo">{fact.unit}</span>}
          </dd>
        </div>
      ))}
    </dl>
  )
}

function SourceRow({ system, fade = false }: { system: EngineeringSystem; fade?: boolean }) {
  return (
    <div className={cn('mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-ivory/10 pt-4', fade && 'eng-fade')}>
      <a
        href={system.sourceUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="kicker group inline-flex items-center gap-2 text-[8px] text-ivory/45 transition-colors hover:text-giallo"
      >
        {system.source}
        <ArrowUpRight size={11} strokeWidth={1.4} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
      </a>
      <span className="kicker text-[8px] text-ivory/30">Fig. {system.n} / 06</span>
    </div>
  )
}

/* ─────────────────────────  Desktop pinned stage  ───────────────────────── */

function PinnedStage() {
  const pinRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const stage = pinRef.current
    if (!stage) return
    const panels = gsap.utils.toArray<HTMLElement>('.eng-panel', stage)
    if (panels.length < 2) return

    let refreshTimer = 0
    const ctx = gsap.context(() => {
      const total = panels.length - 1 + 1.35
      const tl = gsap.timeline({
        defaults: { ease: 'power3.inOut' },
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: () => `+=${window.innerHeight * (panels.length + 2.6)}`,
          pin: true,
          scrub: 0.65,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressRef.current) progressRef.current.style.transform = `scaleX(${self.progress})`
            const t = self.progress * total
            const next = Math.min(panels.length - 1, Math.max(0, Math.round(t - 0.25)))
            setActiveIndex((prev) => (prev === next ? prev : next))
          },
        },
      })

      // Initial states for every panel after the first
      for (let i = 1; i < panels.length; i += 1) {
        const panel = panels[i]
        const clip = panel.querySelector<HTMLElement>('.eng-clip')
        const lines = panel.querySelectorAll<HTMLElement>('.eng-line')
        const fades = panel.querySelectorAll<HTMLElement>('.eng-fade')
        gsap.set(panel, { autoAlpha: 0 })
        if (clip) gsap.set(clip, { clipPath: 'inset(0% 0% 0% 100%)' })
        gsap.set(lines, { yPercent: 112 })
        gsap.set(fades, { autoAlpha: 0, y: 16 })
      }

      // Each system holds fully readable for ~0.35 unit between quick exchanges.
      for (let i = 1; i < panels.length; i += 1) {
        const prev = panels[i - 1]
        const panel = panels[i]
        const prevCopy = prev.querySelector<HTMLElement>('.eng-copy')
        const prevClip = prev.querySelector<HTMLElement>('.eng-clip')
        const clip = panel.querySelector<HTMLElement>('.eng-clip')
        const lines = panel.querySelectorAll<HTMLElement>('.eng-line')
        const fades = panel.querySelectorAll<HTMLElement>('.eng-fade')

        // Outgoing system retracts upward while its copy lifts away
        if (prevCopy) tl.to(prevCopy, { autoAlpha: 0, y: -16, duration: 0.18, ease: 'power2.in' }, i - 0.22)
        if (prevClip) tl.to(prevClip, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.22, ease: 'power2.in' }, i - 0.22)
        tl.set(prev, { autoAlpha: 0 }, i + 0.005)

        // Incoming system opens from the right edge, then settles
        tl.set(panel, { autoAlpha: 1 }, i - 0.06)
        if (clip) tl.to(clip, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.32, ease: 'power3.out' }, i - 0.06)
        tl.to(lines, { yPercent: 0, duration: 0.32, ease: 'expo.out', stagger: 0.035 }, i - 0.02)
        tl.to(fades, { autoAlpha: 1, y: 0, duration: 0.28, ease: 'power3.out', stagger: 0.03 }, i + 0.08)
      }

      // Hold on the final system
      tl.to(stage, { '--eng-hold': 1, duration: 1, ease: 'none' }, panels.length - 1 + 0.35)
      tl.to({}, { duration: 0.5 }, total - 0.5)
    }, stage)

    refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 80)
    return () => {
      window.clearTimeout(refreshTimer)
      ctx.revert()
    }
  }, [])

  const activeSystem = ENGINEERING_SYSTEMS[activeIndex] ?? ENGINEERING_SYSTEMS[0]

  return (
    <div ref={pinRef} className="relative hidden h-[100svh] overflow-hidden bg-[#070809] lg:block">
      <div aria-hidden className="pointer-events-none absolute inset-0 blueprint opacity-40" />
      <div aria-hidden className="pointer-events-none absolute inset-0 column-grid-4 opacity-30" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[linear-gradient(180deg,#080808,transparent)]" />

      {/* Stage chrome */}
      <div className="absolute inset-x-[5vw] top-[calc(72px+2.4svh)] z-30 flex items-center justify-between gap-6">
        <span className="kicker text-[9px] text-ivory/45">Fig. 01–06 — Revuelto systems, disassembled in scroll</span>
        <div className="flex items-center gap-5">
          <span className="kicker text-[9px] text-ivory/45">
            <span className="text-giallo">{String(activeIndex + 1).padStart(2, '0')}</span> / 06 — {activeSystem.title}
          </span>
          <ol className="flex items-center gap-2" aria-hidden>
            {ENGINEERING_SYSTEMS.map((system, i) => (
              <li key={system.id} className="flex items-center gap-2">
                <span className={cn('h-1.5 w-1.5 rotate-45 transition-colors duration-300', i === activeIndex ? 'bg-giallo' : i < activeIndex ? 'bg-ivory/50' : 'bg-ivory/15')} />
              </li>
            ))}
          </ol>
        </div>
      </div>

      {ENGINEERING_SYSTEMS.map((system, i) => (
        <article
          key={system.id}
          className="eng-panel absolute inset-0 z-10 px-[5vw] pb-[5.5svh] pt-[calc(72px+8.2svh)]"
          aria-hidden={activeIndex !== i}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{ background: 'radial-gradient(ellipse at 68% 48%, rgba(233,189,40,0.055) 0%, transparent 56%)' }}
          />
          <div className="relative grid h-full grid-cols-12 items-center gap-8 xl:gap-12">
            {/* Copy */}
            <div className="eng-copy col-span-5 flex h-full flex-col justify-center pr-2">
              <div className="kicker flex items-center gap-3 text-[10px]">
                <span className="text-giallo">{system.n}</span>
                <span className="h-px w-8 bg-ivory/25" />
                <span className="text-ivory/50">{system.kicker}</span>
              </div>
              <h3 className="display mt-4 text-[5.4vw] leading-[0.82] text-ivory xl:text-[5.8vw]">
                <span className="block overflow-hidden pb-[0.03em]">
                  <span className="eng-line block">{system.title}</span>
                </span>
              </h3>
              <p className="eng-fade mt-5 max-w-[46ch] text-[15px] leading-[1.7] text-ivory/65">{system.summary}</p>
              <Facts system={system} fade />
              <SourceRow system={system} fade />
            </div>

            {/* Visual */}
            <div className="relative col-span-7 h-full">
              <div className="eng-clip absolute inset-x-0 bottom-[6%] top-[1%] will-change-[clip-path]">
                <div className="eng-frame absolute inset-0 overflow-hidden bg-[#0c0e10]" style={{ clipPath: CLIPS[system.id] }}>
                  {system.id === 'aerodynamics' ? (
                    <AeroPanel active={activeIndex <= 1} poster={system.image} />
                  ) : (
                    <>
                      <SmartImage
                        name={system.image}
                        alt={system.imageAlt}
                        sizes="(min-width: 1024px) 58vw, 100vw"
                        className="grade h-full w-full object-cover brightness-[0.82]"
                        style={{ objectPosition: system.imagePosition ?? '50% 50%' }}
                      />
                      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(100deg,rgba(7,8,9,0.5)_0%,transparent_26%,transparent_82%,rgba(7,8,9,0.3)_100%)]" />
                      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(7,8,9,0.35)_0%,transparent_30%,transparent_76%,rgba(7,8,9,0.55)_100%)]" />
                    </>
                  )}
                </div>
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
                  <polygon points={OUTLINES[system.id]} fill="none" stroke="rgba(233,189,40,0.45)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                </svg>
              </div>

              {/* Technical corner marks + annotation rail (the form study carries its own labels) */}
              {system.id !== 'aerodynamics' && (
                <>
                  <div aria-hidden className="eng-fade pointer-events-none absolute left-6 top-[5%] z-20 hidden items-center gap-2 border border-ivory/10 bg-obsidian/70 px-2.5 py-1.5 backdrop-blur-sm xl:flex">
                    <span className="h-1.5 w-1.5 rotate-45 bg-giallo" />
                    <span className="kicker text-[8px] text-ivory/70">System {system.n} / 06</span>
                  </div>
                  <div aria-hidden className="pointer-events-none absolute right-6 top-[5%] z-20 hidden flex-col items-end gap-2 xl:flex">
                    <span className="kicker border border-ivory/10 bg-obsidian/70 px-2.5 py-1.5 text-[8px] text-ivory/55 backdrop-blur-sm">
                      LB744 · Engineering plate
                    </span>
                    <span className="mr-3 h-10 w-px bg-ivory/20" />
                  </div>
                </>
              )}

              <p className="eng-fade absolute inset-x-0 bottom-0 z-20 kicker text-[8px] leading-relaxed text-ivory/50">{system.caption}</p>
            </div>
          </div>
        </article>
      ))}

      <div className="pointer-events-none absolute inset-x-[5vw] bottom-[2.4svh] z-30">
        <div className="h-px w-full bg-ivory/10">
          <div ref={progressRef} className="h-full origin-left bg-giallo" style={{ transform: 'scaleX(0)' }} />
        </div>
      </div>

      <div className="sr-only" role="status" aria-live="polite">
        System {activeIndex + 1} of 6 — {activeSystem.title}. {activeSystem.summary}
      </div>
    </div>
  )
}

/* ─────────────────────────  Stacked layout (mobile + reduced motion)  ───────────────────────── */

function StackedSystems() {
  return (
    <div className="relative px-5 pb-20 md:px-8 md:pb-24 lg:px-[5vw]">
      <ol className="border-t border-ivory/12">
        {ENGINEERING_SYSTEMS.map((system) => (
          <li key={system.id} className="border-b border-ivory/12 py-12 md:py-16">
            <article className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
              <div className="lg:col-span-5">
                <div className="kicker flex items-center gap-3 text-[10px]">
                  <span className="text-giallo">{system.n}</span>
                  <span className="h-px w-8 bg-ivory/25" />
                  <span className="text-ivory/50">{system.kicker}</span>
                </div>
                <h3 className="display mt-4 text-[15vw] leading-[0.82] text-ivory sm:text-[11vw] lg:text-[6vw]">{system.title}</h3>
                <p className="mt-5 max-w-[46ch] text-[15px] leading-[1.7] text-ivory/65">{system.summary}</p>
                <Facts system={system} />
                <SourceRow system={system} />
              </div>

              <div className="lg:col-span-7">
                <div
                  className="relative aspect-[4/5] w-full overflow-hidden bg-[#0c0e10] sm:aspect-[16/11] lg:aspect-[16/11]"
                  style={{ clipPath: CLIPS[system.id] }}
                >
                  {system.id === 'aerodynamics' ? (
                    <AeroPanel active poster={system.image} />
                  ) : (
                    <>
                      <SmartImage
                        name={system.image}
                        alt={system.imageAlt}
                        sizes="(min-width: 1024px) 58vw, 100vw"
                        className="grade h-full w-full object-cover brightness-[0.88]"
                        style={{ objectPosition: system.imagePosition ?? '50% 50%' }}
                      />
                      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(7,8,9,0.3)_0%,transparent_28%,transparent_72%,rgba(7,8,9,0.55)_100%)]" />
                    </>
                  )}
                </div>
                <p className="kicker mt-3 text-[8px] leading-relaxed text-ivory/40">{system.caption}</p>
              </div>
            </article>
          </li>
        ))}
      </ol>
    </div>
  )
}

/* ─────────────────────────  Section  ───────────────────────── */

export default function Engineering() {
  const root = useReveal<HTMLElement>({ selector: '[data-reveal]' })
  const isDesktop = useIsDesktop()
  const reduced = prefersReducedMotion()
  const pinned = isDesktop && !reduced

  return (
    <section id="engineering" ref={root} aria-label="Engineering — Anatomy of Power" className="relative bg-[#070809]">
      {/* Chapter header */}
      <header className="relative px-5 pb-12 pt-24 md:px-8 md:pb-14 md:pt-32 lg:px-[5vw] lg:pb-16 lg:pt-36">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-8" data-reveal>
            <div className="kicker flex items-center gap-3 text-giallo">
              <span className="inline-block h-1.5 w-1.5 rotate-45 bg-giallo" />
              Chapter 02 — Anatomy of power
            </div>
            <h2 className="display mt-5 text-[17vw] leading-[0.8] text-ivory sm:text-[13vw] lg:text-[9.2vw]">
              Anatomy of <span className="type-outline">Power</span>
              <span className="text-giallo">.</span>
            </h2>
          </div>
          <div className="lg:col-span-4 lg:pb-2" data-reveal>
            <p className="max-w-[42ch] text-[15px] leading-[1.65] text-ivory/65">
              Six systems, one architecture. Move through the Revuelto from combustion to electrons: the V12, the active surfaces, the carbon chassis and
              the hardware that keeps 1,015 CV in check.
            </p>
            <p className="kicker mt-5 hidden text-[9px] leading-relaxed text-ivory/40 lg:block">
              Scroll to disassemble. Each plate cites its official source.
            </p>
          </div>
        </div>
      </header>

      {pinned ? <PinnedStage /> : <StackedSystems />}
    </section>
  )
}
