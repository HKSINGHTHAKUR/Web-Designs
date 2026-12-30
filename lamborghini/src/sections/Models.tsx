import { useCallback, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { VEHICLES, type Spec, type Vehicle } from '../data/vehicles'
import Showroom3D from '../components/Showroom3D'
import SmartImage from '../components/SmartImage'
import { useReveal } from '../hooks/useReveal'
import { cn } from '../utils/cn'

/* ─────────────────────────  Shared pieces  ───────────────────────── */

function SpecRow({ specs, accent }: { specs: Spec[]; accent: string }) {
  return (
    <dl className="mt-5 grid grid-cols-3 border-t border-ivory/15">
      {specs.map((spec, i) => (
        <div key={spec.label} className={cn('flex min-w-0 flex-col py-3 pr-2', i > 0 && 'border-l border-ivory/10 pl-3')}>
          <dt className="kicker order-2 mt-1.5 text-[8px] leading-snug text-ivory/45">{spec.label}</dt>
          <dd className="display order-1 flex items-baseline gap-1 text-[28px] font-extrabold leading-none text-ivory md:text-[32px]">
            {spec.value}
            <span className="mono text-[8px] font-normal tracking-[0.1em]" style={{ color: accent }}>
              {spec.unit}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  )
}

function SourceLink({ vehicle }: { vehicle: Vehicle }) {
  return (
    <a
      href={vehicle.sourceUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="kicker group mt-3 inline-flex items-center gap-2 text-[8px] text-ivory/45 transition-colors hover:text-giallo"
    >
      {vehicle.sourceLabel}
      <ArrowUpRight size={11} strokeWidth={1.4} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
    </a>
  )
}

function SlideMeta({ vehicle }: { vehicle: Vehicle }) {
  return (
    <div className="flex items-center gap-3">
      <span className="kicker text-[9px]" style={{ color: vehicle.theme.accent }}>
        {vehicle.order}
      </span>
      <span className="h-px w-6 bg-ivory/25" />
      <span className="kicker text-[9px] text-ivory/60">{vehicle.environment}</span>
      <span className="hidden h-1 w-1 rotate-45 bg-ivory/30 sm:inline-block" />
      <span className="kicker hidden text-[9px] text-ivory/40 sm:inline-block">{vehicle.temperament}</span>
    </div>
  )
}

/* ─────────────────────────  Three distinct rooms  ───────────────────────── */

function RevueltoSlide({ vehicle }: { vehicle: Vehicle }) {
  return (
    <>
      {/* Sala 01 — black stage, hard slits of warm light */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{ background: 'radial-gradient(ellipse at 70% 44%, #1b1509 0%, #0d0b08 40%, #060606 100%)' }}
      />
      <div aria-hidden className="pointer-events-none absolute inset-0 hidden lg:block">
        <div className="absolute right-[14%] top-0 h-full w-[7vw] rotate-[18deg] bg-[linear-gradient(90deg,transparent,rgba(233,189,40,0.09),transparent)]" />
        <div className="absolute right-[36%] top-0 h-full w-[2px] rotate-[18deg] bg-giallo/30" />
        <div className="absolute inset-y-0 right-0 w-1/2 bg-[radial-gradient(ellipse_at_60%_50%,rgba(233,189,40,0.1),transparent_62%)]" />
      </div>

      <div className="relative z-30 flex items-center justify-between gap-4 lg:absolute lg:left-10 lg:right-10 lg:top-9">
        <SlideMeta vehicle={vehicle} />
        <span className="kicker hidden text-[8px] text-ivory/35 lg:block">Fig. 01</span>
      </div>

      {/* Vehicle plate */}
      <div className="group relative z-10 mt-5 aspect-[4/3] w-full overflow-hidden sm:aspect-[16/10] lg:absolute lg:right-6 lg:top-[7%] lg:mt-0 lg:aspect-auto lg:h-[86%] lg:w-[65%]">
        <div className="absolute inset-0" style={{ clipPath: 'polygon(10% 0, 100% 0, 100% 84%, 91% 100%, 0 100%, 0 30%)' }}>
          <SmartImage
            name="hero-revuelto"
            alt={vehicle.imageAlt}
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="grade h-full w-full object-cover brightness-[0.92]"
            style={{ objectPosition: '54% 100%' }}
          />
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(100deg,rgba(6,6,6,0.72)_0%,rgba(6,6,6,0.12)_24%,transparent_46%,transparent_86%,rgba(6,6,6,0.35)_100%)]" />
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,6,6,0.45)_0%,transparent_30%,transparent_76%,rgba(6,6,6,0.6)_100%)]" />
        </div>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
          <polygon points="10,0 100,0 100,84 91,100 0,100 0,30" fill="none" stroke="rgba(233,189,40,0.42)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="kicker absolute right-[8%] top-[4%] z-20 hidden text-[8px] text-ivory/55 lg:block">Opera Unica · LB744</span>
      </div>

      {/* Monumental name, over the plate */}
      <h3 className="display relative z-30 mt-5 text-[20vw] leading-[0.8] text-ivory lg:absolute lg:left-10 lg:top-[17%] lg:mt-0 lg:text-[10.8vw]">
        Revuelto
        <span className="text-giallo">.</span>
      </h3>

      {/* Description + ledger */}
      <div className="relative z-30 mt-4 lg:absolute lg:bottom-9 lg:left-10 lg:mt-0 lg:w-[30%]">
        <p className="display-soft text-[19px] leading-[1.08] text-ivory/90 lg:text-[20px]">{vehicle.headline}</p>
        <p className="mt-3 text-[14px] leading-[1.65] text-ivory/60">{vehicle.description}</p>
        <SpecRow specs={vehicle.specs} accent={vehicle.theme.accent} />
        <SourceLink vehicle={vehicle} />
      </div>
    </>
  )
}

function TemerarioSlide({ vehicle }: { vehicle: Vehicle }) {
  return (
    <>
      {/* Sala 02 — titanium works, precision grid and a steel beam */}
      <div aria-hidden className="absolute inset-0" style={{ background: 'linear-gradient(115deg, #0a0c0e 0%, #1a1f24 46%, #0c0f12 100%)' }} />
      <div aria-hidden className="pointer-events-none absolute inset-0 blueprint opacity-80" />
      <div aria-hidden className="pointer-events-none absolute -left-[10%] top-[58%] hidden h-[2px] w-[130%] rotate-[-9deg] bg-[linear-gradient(90deg,transparent,rgba(215,221,227,0.4),rgba(215,221,227,0.08))] lg:block" />
      <div aria-hidden className="pointer-events-none absolute -left-[10%] top-[58.6%] hidden h-px w-[130%] rotate-[-9deg] bg-ivory/15 lg:block" />
      <div aria-hidden className="pointer-events-none absolute inset-0 hidden lg:block bg-[radial-gradient(ellipse_at_76%_28%,rgba(215,221,227,0.14),transparent_46%)]" />

      <div className="relative z-30 flex items-center justify-between gap-4 lg:absolute lg:left-10 lg:right-10 lg:top-9">
        <SlideMeta vehicle={vehicle} />
        <span className="kicker hidden text-[8px] text-ivory/35 lg:block">Fig. 02</span>
      </div>

      <div className="relative z-10 mt-5 aspect-[4/3] w-full overflow-hidden sm:aspect-[16/10] lg:absolute lg:right-6 lg:top-[8%] lg:mt-0 lg:aspect-auto lg:h-[57%] lg:w-[72%]">
        <div className="absolute inset-0" style={{ clipPath: 'polygon(0 0, 100% 0, 100% 88%, 94% 100%, 0 100%)' }}>
          <SmartImage
            name="temerario-stage"
            alt={vehicle.imageAlt}
            sizes="(min-width: 1024px) 66vw, 100vw"
            className="h-full w-full object-cover saturate-[0.82] contrast-[1.08] brightness-[0.84]"
            style={{ objectPosition: '48% 58%' }}
          />
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(100deg,rgba(10,12,14,0.72)_0%,rgba(10,12,14,0.15)_28%,transparent_52%,rgba(10,12,14,0.25)_100%)]" />
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,12,14,0.4)_0%,transparent_32%,transparent_74%,rgba(10,12,14,0.75)_100%)]" />
        </div>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
          <polygon points="0,0 100,0 100,88 94,100 0,100" fill="none" stroke="rgba(215,221,227,0.35)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="kicker absolute right-[6%] top-[4%] z-20 hidden text-[8px] text-ivory/60 lg:block">Twin-turbo V8 · 10 000 rpm</span>
      </div>

      <h3 className="display relative z-30 mt-5 text-[20vw] leading-[0.8] text-ivory lg:absolute lg:bottom-[20%] lg:left-10 lg:mt-0 lg:text-[10.4vw]">
        Temerario
        <span className="text-ivory/40">.</span>
      </h3>

      <div aria-hidden className="pointer-events-none absolute bottom-[11%] left-[3%] z-20 hidden select-none text-[16vw] leading-none lg:block">
        <span className="display type-outline-faint">10K</span>
      </div>

      <div className="relative z-30 mt-4 lg:absolute lg:bottom-9 lg:right-10 lg:mt-0 lg:w-[34%]">
        <p className="display-soft text-[19px] leading-[1.08] text-ivory/90 lg:text-[20px]">{vehicle.headline}</p>
        <p className="mt-3 text-[14px] leading-[1.65] text-ivory/60">{vehicle.description}</p>
        <SpecRow specs={vehicle.specs} accent={vehicle.theme.accent} />
        <SourceLink vehicle={vehicle} />
      </div>
    </>
  )
}

function UrusSlide({ vehicle }: { vehicle: Vehicle }) {
  return (
    <>
      {/* Sala 03 — concrete monolith, warm horizon light */}
      <div aria-hidden className="absolute inset-0" style={{ background: 'linear-gradient(180deg, #0d0b08 0%, #19140d 52%, #090806 100%)' }} />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[16%] hidden h-[46%] bg-[linear-gradient(90deg,transparent,rgba(233,189,40,0.07)_38%,transparent_76%)] lg:block" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[62%] hidden h-px bg-[linear-gradient(90deg,transparent,rgba(233,189,40,0.35),transparent)] lg:block" />

      {/* Concrete pillars in the foreground */}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 z-20 hidden w-[12%] bg-[linear-gradient(90deg,#0a0907_0%,#12100c_62%,#1c1811_88%,#0c0a08_100%)] lg:block">
        <span className="absolute inset-y-0 right-0 w-px bg-ivory/15" />
        <span className="absolute inset-y-0 right-[14%] w-px bg-ivory/5" />
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 z-20 hidden w-[5%] bg-[linear-gradient(90deg,#0c0a08_0%,#17130d_40%,#090806_100%)] lg:block">
        <span className="absolute inset-y-0 left-0 w-px bg-ivory/15" />
      </div>

      <div className="relative z-30 flex items-center justify-between gap-4 lg:absolute lg:left-[15%] lg:right-[8%] lg:top-9">
        <SlideMeta vehicle={vehicle} />
        <span className="kicker hidden text-[8px] text-ivory/35 lg:block">Fig. 03</span>
      </div>

      <div className="relative z-10 mt-5 aspect-[4/3] w-full overflow-hidden sm:aspect-[16/10] lg:absolute lg:left-[19%] lg:top-[9%] lg:mt-0 lg:aspect-auto lg:h-[62%] lg:w-[73%]">
        <div className="absolute inset-0" style={{ clipPath: 'polygon(0 8%, 100% 0, 100% 92%, 0 100%)' }}>
          <SmartImage
            name="urus-se-stage"
            alt={vehicle.imageAlt}
            sizes="(min-width: 1024px) 68vw, 100vw"
            className="h-full w-full scale-[1.12] object-cover brightness-[0.9] contrast-[1.04] saturate-[0.9] lg:scale-[1.24]"
            style={{ objectPosition: '68% 54%', transformOrigin: '72% 55%' }}
          />
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(100deg,rgba(9,8,6,0.82)_0%,rgba(9,8,6,0.25)_22%,transparent_48%,rgba(9,8,6,0.2)_100%)]" />
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(9,8,6,0.4)_0%,transparent_28%,transparent_72%,rgba(9,8,6,0.8)_100%)]" />
        </div>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
          <polygon points="0,8 100,0 100,92 0,100" fill="none" stroke="rgba(239,238,233,0.26)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="kicker absolute right-[5%] top-[8%] z-20 hidden text-[8px] text-ivory/60 lg:block">Plug-in hybrid · 800 CV</span>
      </div>

      <h3 className="display relative z-30 mt-5 text-[20vw] leading-[0.8] text-ivory lg:absolute lg:bottom-[15%] lg:left-[15%] lg:mt-0 lg:text-[10.8vw]">
        Urus <span className="text-giallo">SE</span>
      </h3>

      <div className="relative z-30 mt-4 lg:absolute lg:bottom-9 lg:right-[8%] lg:mt-0 lg:w-[29%]">
        <p className="display-soft text-[19px] leading-[1.08] text-ivory/90 lg:text-[20px]">{vehicle.headline}</p>
        <p className="mt-3 text-[14px] leading-[1.65] text-ivory/60">{vehicle.description}</p>
        <SpecRow specs={vehicle.specs} accent={vehicle.theme.accent} />
        <SourceLink vehicle={vehicle} />
      </div>
    </>
  )
}

function VehicleSlide({ vehicle }: { vehicle: Vehicle }) {
  return (
    <div className="relative flex flex-col overflow-hidden p-5 sm:p-7 lg:block lg:h-full lg:p-10">
      {vehicle.id === 'revuelto' && <RevueltoSlide vehicle={vehicle} />}
      {vehicle.id === 'temerario' && <TemerarioSlide vehicle={vehicle} />}
      {vehicle.id === 'urus-se' && <UrusSlide vehicle={vehicle} />}
    </div>
  )
}

/* ─────────────────────────  Section  ───────────────────────── */

const PANEL_OPEN = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)'
const PANEL_CLOSED_RIGHT = 'polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)'
const PANEL_CLOSED_LEFT = 'polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)'

export default function Models() {
  const root = useReveal<HTMLElement>({ selector: '[data-reveal]' })
  const [index, setIndex] = useState(0)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const previous = useRef(0)
  const activeVehicle = VEHICLES[index]

  const select = useCallback((nextIndex: number) => {
    const total = VEHICLES.length
    const normalized = ((nextIndex % total) + total) % total
    setIndex((current) => {
      if (current !== normalized) previous.current = current
      return normalized
    })
  }, [])

  const onTabKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, i: number) => {
    let next: number | null = null
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (i + 1) % VEHICLES.length
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (i - 1 + VEHICLES.length) % VEHICLES.length
    if (event.key === 'Home') next = 0
    if (event.key === 'End') next = VEHICLES.length - 1
    if (next === null) return
    event.preventDefault()
    select(next)
    tabRefs.current[next]?.focus()
  }

  return (
    <section id="models" ref={root} aria-label="Three machines — model exhibition" className="relative bg-obsidian">
      {/* Atmospheric top seam */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[linear-gradient(180deg,#080808_0%,rgba(8,8,8,0)_100%)]" />

      <div className="relative px-5 pt-24 md:px-8 md:pt-32 lg:px-[5vw] lg:pt-36">
        {/* Chapter heading */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-8" data-reveal>
            <div className="kicker flex items-center gap-3 text-giallo">
              <span className="inline-block h-1.5 w-1.5 rotate-45 bg-giallo" />
              Chapter 01 — Three machines, three personalities
            </div>
            <h2 className="display mt-5 text-[17vw] leading-[0.8] text-ivory sm:text-[13vw] lg:text-[9.2vw]">
              Three <span className="type-outline">Machines</span>
              <span className="text-giallo">.</span>
            </h2>
          </div>
          <div className="lg:col-span-4 lg:pb-2" data-reveal>
            <p className="max-w-[40ch] text-[15px] leading-[1.65] text-ivory/65">
              Three rooms under one roof. Each machine is staged in its own light, its own geometry and its own temperament — then opened in three
              dimensions.
            </p>
            <p className="kicker mt-5 hidden text-[9px] leading-relaxed text-ivory/40 lg:block">
              Select a machine to change the room. Use ← → on the selector.
            </p>
          </div>
        </div>

        {/* Custom model selector */}
        <div
          role="tablist"
          aria-label="Choose a machine"
          className="mt-10 grid grid-cols-3 border-y border-ivory/12 md:mt-12"
          data-reveal
        >
          {VEHICLES.map((vehicle, i) => {
            const active = i === index
            return (
              <button
                key={vehicle.id}
                ref={(el) => {
                  tabRefs.current[i] = el
                }}
                id={`model-tab-${vehicle.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls="model-panel"
                tabIndex={active ? 0 : -1}
                onClick={() => select(i)}
                onKeyDown={(event) => onTabKeyDown(event, i)}
                className={cn(
                  'group relative flex min-h-[74px] flex-col items-start justify-center gap-1.5 border-r border-ivory/10 px-3 py-4 text-left transition-colors duration-300 last:border-r-0 focus-visible:outline-offset-[-4px] md:px-5 lg:min-h-[88px] lg:py-5',
                  active ? 'text-ivory' : 'text-ivory/45 hover:text-ivory/80',
                )}
              >
                <span className="kicker flex items-center gap-2 text-[8px] md:text-[9px]">
                  <span className={active ? 'text-giallo' : 'text-ivory/30'}>{vehicle.order}</span>
                  <span className="hidden sm:inline">{vehicle.family}</span>
                  <span className={cn('sm:hidden', active ? 'text-ivory/60' : 'text-ivory/30')}>{vehicle.temperament}</span>
                </span>
                <span className="display text-[27px] leading-none md:text-[34px] lg:text-[38px]">{vehicle.name}</span>
                {active && (
                  <motion.span
                    layoutId="model-tab-line"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-giallo"
                    transition={{ type: 'spring', stiffness: 480, damping: 40 }}
                  />
                )}
              </button>
            )
          })}
        </div>

        {/* Interconnected stage: all rooms stacked, the active one wiped open over the last */}
        <div
          id="model-panel"
          role="tabpanel"
          aria-labelledby={`model-tab-${activeVehicle.id}`}
          aria-live="polite"
          className="relative mt-6 overflow-hidden border border-ivory/10 bg-obsidian md:mt-8 lg:h-[78svh] lg:min-h-[620px] lg:max-h-[880px]"
        >
          {VEHICLES.map((vehicle, i) => {
            const active = i === index
            const enteredFromRight = i >= previous.current || previous.current === index
            const hiddenClip = enteredFromRight ? PANEL_CLOSED_RIGHT : PANEL_CLOSED_LEFT
            return (
              <motion.div
                key={vehicle.id}
                initial={false}
                animate={
                  active
                    ? {
                        clipPath: PANEL_OPEN,
                        opacity: 1,
                        transition: {
                          clipPath: { duration: 0.85, ease: [0.76, 0, 0.24, 1] },
                          opacity: { duration: 0.2, delay: 0 },
                        },
                      }
                    : {
                        clipPath: hiddenClip,
                        opacity: 0,
                        transition: {
                          opacity: { duration: 0.3, delay: 0.5, ease: 'easeOut' },
                          clipPath: { duration: 0.01, delay: 0.82 },
                        },
                      }
                }
                className={cn('inset-0', active ? 'relative lg:absolute' : 'pointer-events-none absolute')}
                aria-hidden={!active}
                inert={!active}
              >
                <VehicleSlide vehicle={vehicle} />
              </motion.div>
            )
          })}
        </div>

        <p className="kicker mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[8px] leading-relaxed text-ivory/35">
          <span>Specifications verified against official Lamborghini publications.</span>
          <span className="hidden sm:inline">Imagery: Wikimedia Commons contributors, CC BY / CC BY-SA / CC0 — see Sources.</span>
        </p>
      </div>

      <Showroom3D />
    </section>
  )
}
