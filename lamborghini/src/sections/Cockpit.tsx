import { useCallback, useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, MousePointer2 } from 'lucide-react'
import { gsap } from '../animations/gsap'
import { COCKPIT_HOTSPOTS, type CockpitHotspot, type HotspotLabelSide } from '../data/cockpit'
import { useReducedMotion } from '../hooks/useMediaQuery'
import { useReveal } from '../hooks/useReveal'
import SmartImage from '../components/SmartImage'
import { cn } from '../utils/cn'

const LABEL_SIDE: Record<HotspotLabelSide, string> = {
  bottom: 'left-1/2 top-[calc(100%+8px)] -translate-x-1/2',
  top: 'left-1/2 bottom-[calc(100%+8px)] -translate-x-1/2',
  left: 'right-[calc(100%+8px)] top-1/2 -translate-y-1/2',
  right: 'left-[calc(100%+8px)] top-1/2 -translate-y-1/2',
}

type ButtonList = { current: Array<HTMLButtonElement | null> }

/* ─────────────────────────  Cinematic approach (sticky, scrubbed)  ───────────────────────── */

function Approach({ reduced }: { reduced: boolean }) {
  const wrapperRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (reduced) return
    const wrapper = wrapperRef.current
    if (!wrapper) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: wrapper,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.55,
          invalidateOnRefresh: true,
        },
      })
      tl.fromTo('.ck-ext-inner', { scale: 1.04 }, { scale: 2.15, duration: 0.58 }, 0)
        .to('.ck-ext-shade', { opacity: 0.82, duration: 0.36 }, 0)
        .to('.ck-intro-copy', { autoAlpha: 0, y: -26, duration: 0.2, ease: 'power2.in' }, 0.34)
        .fromTo('.ck-blade', { xPercent: 116 }, { xPercent: 0, duration: 0.2, ease: 'power4.inOut' }, 0.42)
        .set('.ck-ext', { autoAlpha: 0 }, 0.63)
        .fromTo('.ck-int-inner', { scale: 1.28 }, { scale: 1.02, duration: 0.4, ease: 'power2.out' }, 0.56)
        .to('.ck-blade', { xPercent: -116, duration: 0.22, ease: 'power4.inOut' }, 0.64)
        .fromTo('.ck-int-copy', { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.16, ease: 'power3.out' }, 0.8)
    }, wrapper)
    return () => ctx.revert()
  }, [reduced])

  return (
    <div ref={wrapperRef} className={cn('relative', reduced ? 'h-[78svh] min-h-[500px]' : 'h-[190svh] lg:h-[220svh]')}>
      <div className={cn('overflow-hidden bg-[#070809]', reduced ? 'relative h-full' : 'sticky top-0 h-[100svh]')}>
        {/* Interior — waits beneath the exterior plate */}
        {!reduced && (
          <div className="ck-int absolute inset-0 z-[5]">
            <SmartImage
              name="cockpit-dark"
              alt="Lamborghini Revuelto cockpit seen through the open door, steering wheel and tan leather dashboard"
              sizes="100vw"
              className="ck-int-inner h-full w-full object-cover brightness-[0.8] contrast-[1.06]"
              style={{ objectPosition: '56% 50%', transformOrigin: '58% 50%' }}
            />
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(100deg,rgba(7,8,9,0.94)_0%,rgba(7,8,9,0.7)_20%,rgba(7,8,9,0.22)_42%,transparent_60%,rgba(7,8,9,0.5)_100%)]" />
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(7,8,9,0.6)_0%,transparent_28%,transparent_66%,rgba(7,8,9,0.88)_100%)]" />
            <div className="ck-int-copy absolute inset-x-5 bottom-[10svh] z-20 md:inset-x-8 lg:inset-x-[5vw] lg:bottom-[9svh]">
              <div className="kicker flex items-center gap-3 text-giallo">
                <span className="inline-block h-1.5 w-1.5 rotate-45 bg-giallo" />
                Contact — the door closes behind you
              </div>
              <p className="display mt-4 max-w-[12ch] text-[15vw] leading-[0.8] text-ivory sm:text-[11vw] lg:max-w-none lg:text-[6.8vw]">
                You are in the <span className="type-outline">driver’s seat.</span>
              </p>
            </div>
          </div>
        )}

        {/* Exterior — zooming toward the cabin */}
        <div className="ck-ext absolute inset-0 z-10" aria-hidden="true">
          <SmartImage
            name="revuelto-black"
            alt="Black Lamborghini Revuelto from the front three-quarter, lit for the cockpit approach"
            sizes="100vw"
            className="ck-ext-inner h-full w-full object-cover brightness-[0.72] contrast-[1.08] saturate-[0.68]"
            style={{ objectPosition: '58% 46%', transformOrigin: '58% 44%' }}
          />
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(7,8,9,0.86)_0%,rgba(7,8,9,0.28)_28%,rgba(7,8,9,0.32)_62%,rgba(7,8,9,0.94)_100%)]" />
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(100deg,rgba(7,8,9,0.82)_0%,rgba(7,8,9,0.25)_36%,transparent_64%)]" />
          <div className="ck-ext-shade pointer-events-none absolute inset-0 bg-[#070809] opacity-0" style={{ opacity: 0 }} />
        </div>

        {/* Exterior copy */}
        <div className="ck-intro-copy absolute inset-x-5 bottom-[10svh] z-20 md:inset-x-8 lg:inset-x-[5vw] lg:bottom-[9svh]">
          <div className="kicker flex items-center gap-3 text-giallo">
            <span className="inline-block h-1.5 w-1.5 rotate-45 bg-giallo" />
            Chapter 03 — Inside the machine
          </div>
          <h2 className="display mt-4 text-[19vw] leading-[0.8] text-ivory sm:text-[14vw] lg:text-[9.2vw]">
            Inside the <span className="type-outline">machine.</span>
          </h2>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
            <p className="max-w-[36ch] text-[14px] leading-[1.65] text-ivory/65 md:text-[15px]">
              Move closer. The bodywork opens along a single cut and the cabin takes over — no invented camera paths, just the real interior.
            </p>
            <p className="kicker flex items-center gap-3 text-[9px] text-ivory/55">
              Keep scrolling
              <span className="inline-block h-px w-10 bg-giallo" />
              Step inside
            </p>
          </div>
        </div>

        {/* The cut: a diagonal slab that closes over the exterior and opens onto the cabin */}
        {!reduced && (
          <div className="ck-blade absolute inset-y-0 left-[-12%] z-20 w-[124%] will-change-transform" aria-hidden>
            <div
              className="absolute inset-0"
              style={{
                background: 'linear-gradient(100deg, #060607 0%, #0d0e10 42%, #15161a 50%, #090a0b 100%)',
                clipPath: 'polygon(10% 0, 100% 0, 100% 100%, 0 100%, 7% 52%)',
              }}
            />
            <div aria-hidden className="absolute inset-0 column-grid-4 opacity-50" style={{ clipPath: 'polygon(10% 0, 100% 0, 100% 100%, 0 100%, 7% 52%)' }} />
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
              <polyline points="10,0 7,52 0,100" fill="none" stroke="#e9bd28" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
              <line x1="10" y1="0" x2="100" y2="0" stroke="rgba(239,238,233,0.14)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
              <line x1="0" y1="100" x2="100" y2="100" stroke="rgba(239,238,233,0.14)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="kicker text-[9px] text-giallo">Cinematic cut — 03</div>
                <div className="display mt-3 text-[13vw] leading-none text-ivory lg:text-[8.5vw]">
                  Enter the <span className="type-outline">cabin.</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Top marker */}
        <div className="pointer-events-none absolute inset-x-5 top-[calc(64px+2.2svh)] z-30 flex items-center justify-between md:inset-x-8 lg:inset-x-[5vw] lg:top-[calc(72px+2.6svh)]">
          <span className="kicker text-[8px] text-ivory/40">Approach · exterior → interior</span>
          <span className="kicker hidden text-[8px] text-ivory/35 sm:block">Real photography · no invented camera paths</span>
        </div>
      </div>
    </div>
  )
}

/* ─────────────────────────  Hotspot + detail stage  ───────────────────────── */

function InteractiveCockpit() {
  const root = useReveal<HTMLDivElement>({ selector: '[data-reveal]' })
  const [activeIndex, setActiveIndex] = useState(0)
  const desktopButtons = useRef<Array<HTMLButtonElement | null>>([])
  const mobileButtons = useRef<Array<HTMLButtonElement | null>>([])
  const active = COCKPIT_HOTSPOTS[activeIndex]
  const imageBase = `${import.meta.env.BASE_URL}assets/images`
  const detailBackground = `image-set(url("${imageBase}/${active.detail.image}-1280.avif") type("image/avif"), url("${imageBase}/${active.detail.image}-1280.webp") type("image/webp"))`

  const handleKey = useCallback(
    (event: ReactKeyboardEvent<HTMLButtonElement>, index: number, listRef: ButtonList) => {
      const total = COCKPIT_HOTSPOTS.length
      let next: number | null = null
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % total
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + total) % total
      if (event.key === 'Home') next = 0
      if (event.key === 'End') next = total - 1
      if (next === null) return
      event.preventDefault()
      setActiveIndex(next)
      listRef.current[next]?.focus()
    },
    [],
  )

  const step = (direction: number) => {
    const next = (activeIndex + direction + COCKPIT_HOTSPOTS.length) % COCKPIT_HOTSPOTS.length
    setActiveIndex(next)
  }

  return (
    <div ref={root} className="relative px-5 pb-24 pt-16 md:px-8 md:pt-20 lg:px-[5vw] lg:pb-28 lg:pt-24">
      <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
        <div className="lg:col-span-8" data-reveal>
          <div className="kicker flex items-center gap-3 text-giallo">
            <span className="inline-block h-1.5 w-1.5 rotate-45 bg-giallo" />
            Cockpit index — five points of contact
          </div>
          <h2 className="display mt-5 text-[15vw] leading-[0.82] text-ivory sm:text-[11vw] lg:text-[6.8vw]">
            Five points of <span className="type-outline">contact.</span>
          </h2>
        </div>
        <div className="lg:col-span-4 lg:pb-1" data-reveal>
          <p className="max-w-[40ch] text-[15px] leading-[1.65] text-ivory/65">
            Select a marker to inspect the component. Every detail is a crop of genuine Revuelto interior photography, with specifications from
            Lamborghini’s own publications.
          </p>
        </div>
      </div>

      {/* Desktop: wide stage with markers anchored to the photograph */}
      <div className="mt-10 hidden lg:block" data-reveal>
        <div className="relative aspect-[2560/1102] w-full overflow-hidden border border-ivory/10 bg-[#0b0c0d]">
          <SmartImage
            name="cockpit-wide"
            alt="Wide view of the Lamborghini Revuelto cockpit: steering wheel, dashboard, centre tunnel with start button and tan leather seats"
            sizes="90vw"
            className="h-full w-full object-cover brightness-[0.92]"
          />
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,8,0.35)_0%,transparent_28%,transparent_68%,rgba(8,8,8,0.6)_100%)]" />
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_36%_24%,transparent_20%,rgba(8,8,8,0.42)_100%)]" />

          <div className="kicker pointer-events-none absolute bottom-5 left-5 z-20 flex items-center gap-2 border border-ivory/10 bg-obsidian/65 px-2.5 py-1.5 text-[8px] text-ivory/65 backdrop-blur-sm">
            <MousePointer2 size={12} strokeWidth={1.4} aria-hidden />
            Select a marker · ← → to move between points
          </div>

          <div role="group" aria-label="Cockpit hotspots" className="absolute inset-0 z-20">
            {COCKPIT_HOTSPOTS.map((hotspot, i) => {
              const selected = i === activeIndex
              return (
                <button
                  key={hotspot.id}
                  ref={(el) => {
                    desktopButtons.current[i] = el
                  }}
                  type="button"
                  onClick={() => setActiveIndex(i)}
                  onKeyDown={(event) => handleKey(event, i, desktopButtons)}
                  aria-pressed={selected}
                  aria-controls="cockpit-detail"
                  aria-label={`${hotspot.n} — ${hotspot.name}`}
                  className="group absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center focus-visible:outline-offset-4"
                  style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%` }}
                >
                  {!selected && <span aria-hidden className="hotspot-ring pointer-events-none absolute inset-0 border border-giallo/80" />}
                  <span
                    aria-hidden
                    className={cn(
                      'absolute inset-[8px] rotate-45 border transition-all duration-300',
                      selected ? 'scale-110 border-giallo bg-giallo' : 'border-ivory/80 bg-obsidian/55 group-hover:scale-110 group-hover:border-giallo',
                    )}
                  />
                  <span className={cn('relative z-10 font-mono text-[9px] tracking-[0.06em]', selected ? 'text-obsidian' : 'text-ivory')}>{hotspot.n}</span>
                  <span
                    className={cn(
                      'kicker pointer-events-none absolute whitespace-nowrap border px-2.5 py-1.5 text-[8px] transition-colors duration-300',
                      LABEL_SIDE[hotspot.labelSide],
                      selected
                        ? 'border-giallo/70 bg-obsidian text-giallo'
                        : 'border-ivory/15 bg-obsidian/82 text-ivory/75 group-hover:border-ivory/40 group-hover:text-ivory',
                    )}
                  >
                    {hotspot.name}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="kicker pointer-events-none absolute bottom-5 right-5 z-20 hidden text-[8px] text-ivory/40 xl:block">
            Revuelto · cabin survey · 2560 px source
          </div>
        </div>
      </div>

      {/* Mobile / tablet: recomposed crop plus a list of large, accessible selectors */}
      <div className="mt-8 lg:hidden" data-reveal>
        <div className="relative aspect-[16/10] w-full overflow-hidden border border-ivory/10 bg-[#0b0c0d]" style={{ clipPath: 'polygon(0 0, 100% 0, 100% 90%, 94% 100%, 0 100%)' }}>
          <SmartImage
            name="cockpit-wide"
            alt="Cockpit of the Lamborghini Revuelto showing the steering wheel, dashboard and tan leather"
            sizes="100vw"
            className="h-full w-full scale-[1.18] object-cover brightness-[0.92]"
            style={{ objectPosition: '38% 48%', transformOrigin: '36% 44%' }}
          />
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,8,0.2),transparent_35%,rgba(8,8,8,0.7))]" />
          <div className="absolute inset-x-4 bottom-4 z-10">
            <div className="kicker text-[8px] text-giallo">Cabin survey — wide crop</div>
            <p className="display mt-1 text-[28px] leading-none text-ivory">Driver-focused. Always.</p>
          </div>
        </div>

        <div role="group" aria-label="Cockpit hotspots" className="mt-4 grid grid-cols-1 border-t border-ivory/12 sm:grid-cols-2">
          {COCKPIT_HOTSPOTS.map((hotspot, i) => {
            const selected = i === activeIndex
            return (
              <button
                key={hotspot.id}
                ref={(el) => {
                  mobileButtons.current[i] = el
                }}
                type="button"
                onClick={() => setActiveIndex(i)}
                onKeyDown={(event) => handleKey(event, i, mobileButtons)}
                aria-pressed={selected}
                aria-controls="cockpit-detail"
                className={cn(
                  'flex min-h-[56px] items-center gap-3 border-b border-ivory/12 px-1 py-3 text-left transition-colors sm:odd:border-r sm:odd:pr-4 sm:even:pl-4',
                  selected ? 'text-giallo' : 'text-ivory/65 hover:text-ivory',
                )}
              >
                <span className={cn('flex h-7 w-7 shrink-0 rotate-45 items-center justify-center border', selected ? 'border-giallo bg-giallo' : 'border-ivory/30')}>
                  <span className={cn('-rotate-45 font-mono text-[9px]', selected ? 'text-obsidian' : 'text-ivory/70')}>{hotspot.n}</span>
                </span>
                <span className="text-[13px] font-medium uppercase tracking-[0.08em]">{hotspot.name}</span>
                <ArrowRight size={14} strokeWidth={1.4} className={cn('ml-auto shrink-0 transition-transform', selected ? 'translate-x-0 text-giallo' : '-translate-x-1 text-ivory/25')} aria-hidden />
              </button>
            )
          })}
        </div>
      </div>

      {/* Detail panel with a genuine photographic crop */}
      <div id="cockpit-detail" aria-live="polite" className="mt-6 border border-ivory/10 bg-[#0b0c0d] lg:mt-5">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.38, ease: [0.2, 0.7, 0.1, 1] }}
            className="grid gap-0 lg:grid-cols-12"
          >
            <div className="relative min-h-[220px] overflow-hidden lg:col-span-4 lg:min-h-[290px]">
              <div
                role="img"
                aria-label={`Macro photographic crop: ${active.name}`}
                className="absolute inset-0 h-full w-full"
                style={{
                  backgroundColor: '#0b0c0d',
                  backgroundImage: detailBackground,
                  backgroundSize: active.detail.size,
                  backgroundPosition: active.detail.position,
                  backgroundRepeat: 'no-repeat',
                }}
              />
              <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,8,0.25),transparent_35%,rgba(8,8,8,0.7)_100%)]" />
              <span className="kicker absolute left-5 top-5 z-10 border border-ivory/15 bg-obsidian/70 px-2.5 py-1.5 text-[8px] text-ivory/70 backdrop-blur-sm">
                Macro crop · {active.n}
              </span>
            </div>

            <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 lg:col-span-8 lg:p-10">
              <div>
                <div className="kicker flex items-center gap-3 text-[9px] text-ivory/45">
                  <span className="text-giallo">{active.n}</span>
                  <span className="h-px w-6 bg-ivory/25" />
                  {active.name}
                </div>
                <div className="mt-3 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
                  <h3 className="display text-[10vw] leading-[0.86] text-ivory sm:text-[7vw] lg:text-[3.9vw]">{active.name}</h3>
                  <div className="shrink-0 border-l border-giallo/60 pl-4">
                    <div className="display text-[30px] leading-none text-ivory md:text-[36px]">{active.spec.value}</div>
                    <div className="kicker mt-1.5 text-[8px] text-ivory/45">{active.spec.label}</div>
                  </div>
                </div>
                <p className="mt-5 max-w-[62ch] text-[15px] leading-[1.7] text-ivory/65">{active.body}</p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-ivory/10 pt-4">
                <span className="kicker text-[8px] text-ivory/35">Source: {active.sourceNote}</span>
                <div className="flex items-center gap-2">
                  <span className="kicker mr-2 hidden text-[8px] text-ivory/35 sm:inline">
                    {String(activeIndex + 1).padStart(2, '0')} / {String(COCKPIT_HOTSPOTS.length).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label="Previous cockpit point"
                    className="flex h-11 w-11 items-center justify-center border border-ivory/20 text-ivory/70 transition-colors hover:border-giallo hover:text-giallo"
                  >
                    <ArrowLeft size={15} strokeWidth={1.4} aria-hidden />
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label="Next cockpit point"
                    className="flex h-11 w-11 items-center justify-center border border-ivory/20 text-ivory/70 transition-colors hover:border-giallo hover:text-giallo"
                  >
                    <ArrowRight size={15} strokeWidth={1.4} aria-hidden />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

export default function Cockpit() {
  const reduced = useReducedMotion()
  return (
    <section id="cockpit" aria-label="Cockpit — Inside the Machine" className="relative bg-obsidian">
      <Approach reduced={reduced} />
      <div aria-hidden className="pointer-events-none h-px w-full bg-[linear-gradient(90deg,transparent,rgba(239,238,233,0.16),transparent)]" />
      <InteractiveCockpit />
    </section>
  )
}
