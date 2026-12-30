import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Info, RotateCcw } from 'lucide-react'
import {
  CALIPERS,
  CONFIG_CAMERAS,
  INTERIORS,
  PAINTS,
  WHEELS,
  type CameraView,
} from '../data/configurator'
import { useReveal } from '../hooks/useReveal'
import { Cutout } from '../components/SmartImage'
import { cn } from '../utils/cn'

type Choice = { id: string; name: string; swatch: string; note: string; family?: string }

const SHORT: Record<string, string> = {
  diamond: 'Diamond',
  titanium: 'Titanium',
  'gloss-black': 'Gloss',
}

function shortLabel(option: Choice): string {
  return SHORT[option.id] ?? option.name.split(' ')[0]
}

const CAR_PLACEMENT: Record<CameraView, string> = {
  front: 'bottom-[9%] w-[112%] lg:bottom-[7%] lg:w-[90%]',
  lit: 'bottom-[17%] w-[120%] lg:bottom-[15%] lg:w-[98%]',
  rear: 'bottom-[9%] w-[110%] lg:bottom-[7%] lg:w-[90%]',
}

const DEFAULTS = { view: 'front' as CameraView, paint: 'giallo', wheel: 'diamond', caliper: 'giallo', interior: 'nero' }

function SwatchGroup({
  index,
  label,
  options,
  value,
  onChange,
}: {
  index: string
  label: string
  options: Choice[]
  value: string
  onChange: (id: string) => void
}) {
  const active = options.find((option) => option.id === value) ?? options[0]
  return (
    <fieldset className="border-t border-ivory/12 pt-4">
      <legend className="sr-only">
        {index} — {label}
      </legend>
      <div className="flex items-baseline justify-between gap-3">
        <span className="kicker text-[8.5px] text-ivory/45" aria-hidden>
          {index} — {label}
        </span>
        <span className="kicker text-right text-[8.5px] text-giallo">{active.name}</span>
      </div>
      <div className="mt-3 flex flex-wrap items-start gap-x-3 gap-y-2.5" role="group" aria-label={label}>
        {options.map((option) => {
          const selected = option.id === value
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onChange(option.id)}
              aria-pressed={selected}
              aria-label={`${option.name}${option.family ? `, ${option.family}` : ''} — ${option.note}`}
              title={`${option.name} — ${option.note}`}
              className="group flex min-w-[44px] flex-col items-start gap-1.5"
            >
              <span
                className={cn(
                  'relative block h-9 w-9 border p-[3px] transition-[border-color,transform] duration-200 group-hover:-translate-y-0.5',
                  selected ? 'border-giallo' : 'border-ivory/15 group-hover:border-ivory/45',
                )}
              >
                <span className="block h-full w-full" style={{ background: option.swatch }} />
                {selected && <span aria-hidden className="absolute -right-px -top-px h-2 w-2 bg-giallo" />}
              </span>
              <span className={cn('kicker text-[7.5px] transition-colors', selected ? 'text-giallo' : 'text-ivory/40 group-hover:text-ivory/70')}>
                {shortLabel(option)}
              </span>
            </button>
          )
        })}
      </div>
      <p className="mt-2.5 text-[12px] leading-relaxed text-ivory/45">
        {active.family ? <span className="text-ivory/60">{active.family} — </span> : null}
        {active.note}
      </p>
    </fieldset>
  )
}

export default function Configurator() {
  const root = useReveal<HTMLElement>({ selector: '[data-reveal]' })
  const [view, setView] = useState<CameraView>(DEFAULTS.view)
  const [paintId, setPaintId] = useState(DEFAULTS.paint)
  const [wheelId, setWheelId] = useState(DEFAULTS.wheel)
  const [caliperId, setCaliperId] = useState(DEFAULTS.caliper)
  const [interiorId, setInteriorId] = useState(DEFAULTS.interior)

  const camera = CONFIG_CAMERAS.find((item) => item.id === view) ?? CONFIG_CAMERAS[0]
  const paint = PAINTS.find((item) => item.id === paintId) ?? PAINTS[1]
  const wheel = WHEELS.find((item) => item.id === wheelId) ?? WHEELS[0]
  const caliper = CALIPERS.find((item) => item.id === caliperId) ?? CALIPERS[0]
  const interior = INTERIORS.find((item) => item.id === interiorId) ?? INTERIORS[0]

  const carFilter = [camera.baseFilter === 'none' ? '' : camera.baseFilter, paint.filters[camera.id]].filter(Boolean).join(' ')
  const imageBase = `${import.meta.env.BASE_URL}assets/images`
  const wheelBackground = `image-set(url("${imageBase}/wheel-carbon-1280.avif") type("image/avif"), url("${imageBase}/wheel-carbon-1280.webp") type("image/webp"))`
  const cabinBackground = `image-set(url("${imageBase}/cockpit-dark-1280.avif") type("image/avif"), url("${imageBase}/cockpit-dark-1280.webp") type("image/webp"))`

  const reset = () => {
    setView(DEFAULTS.view)
    setPaintId(DEFAULTS.paint)
    setWheelId(DEFAULTS.wheel)
    setCaliperId(DEFAULTS.caliper)
    setInteriorId(DEFAULTS.interior)
  }

  return (
    <section id="configure" ref={root} aria-label="The Atelier — conceptual configurator" className="relative bg-[#070809]">
      {/* Chapter heading */}
      <header className="relative px-5 pb-10 pt-24 md:px-8 md:pb-12 md:pt-32 lg:px-[5vw] lg:pb-14 lg:pt-36">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-8" data-reveal>
            <div className="kicker flex items-center gap-3 text-giallo">
              <span className="inline-block h-1.5 w-1.5 rotate-45 bg-giallo" />
              Chapter 05 — The atelier · Conceptual configurator
            </div>
            <h2 className="display mt-5 text-[17vw] leading-[0.8] text-ivory sm:text-[13vw] lg:text-[9.2vw]">
              Compose the <span className="type-outline">machine</span>
              <span className="text-giallo">.</span>
            </h2>
          </div>
          <div className="lg:col-span-4 lg:pb-2" data-reveal>
            <p className="max-w-[42ch] text-[15px] leading-[1.65] text-ivory/65">
              Paint, wheels, calipers, cabin and viewpoint, applied live to genuine photographic cut-outs of the Revuelto. This is an independent
              material study — not an order book.
            </p>
            <p className="kicker mt-5 hidden text-[9px] leading-relaxed text-ivory/40 lg:block">Independent concept · No prices · No factory options</p>
          </div>
        </div>
      </header>

      <div className="relative px-5 pb-24 md:px-8 md:pb-28 lg:px-[5vw]">
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Stage + macro plates */}
          <div className="min-w-0 lg:col-span-8" data-reveal>
            <div
              className="relative h-[54svh] min-h-[390px] overflow-hidden border border-ivory/10 bg-[#0b0c0d] sm:min-h-[460px] lg:h-[72svh] lg:min-h-[580px] lg:max-h-[840px]"
              role="region"
              aria-label="Configurator vehicle stage"
            >
              {/* Architectural background: tinted gallery light, slab walls, floor */}
              <div
                aria-hidden
                className="absolute inset-0 transition-[background] duration-700"
                style={{ background: `radial-gradient(ellipse at 50% 40%, ${paint.swatch}2b 0%, #101113 46%, #070809 100%)` }}
              />
              <div aria-hidden className="pointer-events-none absolute inset-0 blueprint opacity-55" />
              <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-[10%] bg-[linear-gradient(90deg,#060708_0%,rgba(6,7,8,0.72)_58%,transparent_100%)]" />
              <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-[10%] bg-[linear-gradient(270deg,#060708_0%,rgba(6,7,8,0.72)_58%,transparent_100%)]" />
              <div aria-hidden className="pointer-events-none absolute left-[10%] top-0 h-full w-px bg-ivory/10" />
              <div aria-hidden className="pointer-events-none absolute right-[10%] top-0 h-full w-px bg-ivory/10" />
              <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%] bg-[linear-gradient(180deg,#121316_0%,#0a0b0d_46%,#060708_100%)]" />
              <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-[34%] h-px bg-[linear-gradient(90deg,transparent,rgba(239,238,233,0.22),transparent)]" />
              <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 h-[66%] w-[1px] -translate-x-1/2 bg-ivory/10" />

              {/* Giant outline behind the car */}
              <div
                aria-hidden
                className="display type-outline-faint pointer-events-none absolute left-1/2 top-[12%] hidden -translate-x-1/2 select-none whitespace-nowrap text-[11.5vw] leading-none lg:block"
              >
                Revuelto
              </div>

              {/* Soft studio light pool */}
              <div
                aria-hidden
                className="pointer-events-none absolute left-1/2 top-[18%] h-[52%] w-[68%] -translate-x-1/2 rounded-[50%] opacity-60 blur-3xl"
                style={{ background: `radial-gradient(ellipse, ${paint.swatch}55, transparent 68%)` }}
              />

              {/* Contact shadow keeps the cut-out grounded */}
              <div aria-hidden className="pointer-events-none absolute bottom-[8%] left-1/2 z-[5] h-[7%] w-[64%] -translate-x-1/2 rounded-[50%] bg-black/70 blur-2xl lg:bottom-[6%] lg:w-[58%]" />

              {/* The vehicle */}
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={camera.id}
                  initial={{ opacity: 0, x: 26 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.34, ease: [0.2, 0.7, 0.1, 1] }}
                  className="absolute inset-0 z-10"
                >
                  <Cutout
                    name={camera.image}
                    alt={`Lamborghini Revuelto, ${camera.label.toLowerCase()} photographic view, shown in ${paint.name}`}
                    sizes="(min-width: 1024px) 62vw, 115vw"
                    className={cn(
                      'absolute left-1/2 max-w-none -translate-x-1/2 transition-[filter] duration-500 ease-out',
                      CAR_PLACEMENT[camera.id],
                    )}
                    style={{ filter: carFilter }}
                  />
                </motion.div>
              </AnimatePresence>

              {/* Stage vignette */}
              <div aria-hidden className="pointer-events-none absolute inset-0 z-20 bg-[linear-gradient(180deg,rgba(6,7,8,0.55)_0%,transparent_22%,transparent_74%,rgba(6,7,8,0.55)_100%)]" />

              {/* Stage chrome */}
              <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-start justify-between gap-4 p-4 sm:p-6">
                <div>
                  <div className="kicker flex items-center gap-2 text-[8.5px] text-ivory/65">
                    <span className="inline-block h-1.5 w-1.5 rotate-45 bg-giallo" />
                    Independent concept · Studio 01
                  </div>
                  <div className="kicker mt-1.5 hidden text-[8px] text-ivory/35 lg:block">Photographic cut-out · not a render</div>
                </div>
                <div className="text-right">
                  <div className="kicker text-[8.5px] text-ivory/65">{camera.label}</div>
                  <div className="kicker mt-1.5 hidden text-[8px] text-ivory/35 lg:block">Revuelto · LB744</div>
                </div>
              </div>

              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex flex-wrap items-end justify-between gap-2 p-4 sm:p-6">
                <div>
                  <div className="kicker text-[8px] text-ivory/40">Current composition</div>
                  <div className="display mt-1 text-[22px] leading-none text-ivory sm:text-[28px]">
                    {paint.name}
                    <span className="text-ivory/35"> / </span>
                    <span style={{ color: paint.swatch === '#141516' ? '#8a8d91' : paint.swatch }}>{wheel.name}</span>
                  </div>
                </div>
                <div className="kicker border border-ivory/15 bg-obsidian/65 px-2.5 py-1.5 text-[8px] text-ivory/60 backdrop-blur-sm">
                  {caliper.name} calipers · {interior.name} cabin
                </div>
              </div>

              <div className="sr-only" role="status" aria-live="polite">
                Composition: {paint.name} exterior, {wheel.name} wheels, {caliper.name} calipers, {interior.name} cabin, {camera.label} view.
              </div>
            </div>

            {/* Genuine photographic macro plates that respond to the material choices */}
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <figure>
                <div
                  className="relative aspect-[4/3] overflow-hidden border border-ivory/10 bg-[#0d0e10] sm:aspect-[3/2]"
                  style={{ clipPath: 'polygon(0 0, 100% 0, 100% 90%, 95% 100%, 0 100%)' }}
                >
                  <div
                    role="img"
                    aria-label={`Genuine Lamborghini carbon wheel and brake photograph with ${wheel.name} finish and ${caliper.name} caliper applied`}
                    className="absolute inset-0 transition-[filter] duration-500 ease-out"
                    style={{
                      backgroundImage: wheelBackground,
                      backgroundSize: '140% auto',
                      backgroundPosition: '48% 50%',
                      backgroundRepeat: 'no-repeat',
                      filter: `${wheel.filter} ${caliper.filter}`,
                    }}
                  />
                  <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,8,0.55)_0%,transparent_28%,transparent_58%,rgba(8,8,8,0.9)_100%)]" />
                  <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-2 p-4">
                    <span className="kicker border border-ivory/15 bg-obsidian/70 px-2.5 py-1.5 text-[8px] text-ivory/70 backdrop-blur-sm">Wheel & caliper · hardware study</span>
                    <span className="kicker text-[8px] text-ivory/40">Fig. A</span>
                  </div>
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 p-4">
                    <div className="display text-[22px] leading-none text-ivory">
                      {wheel.name} <span className="text-ivory/35">×</span> <span className="text-giallo">{caliper.name}</span>
                    </div>
                  </div>
                </div>
                <figcaption className="kicker mt-2.5 text-[8px] leading-relaxed text-ivory/35">
                  Colour simulation over a genuine Lamborghini carbon wheel and brake photograph (Sesto Elemento hardware shown). Not a factory option.
                </figcaption>
              </figure>

              <figure>
                <div
                  className="relative aspect-[4/3] overflow-hidden border border-ivory/10 bg-[#0d0e10] sm:aspect-[3/2]"
                  style={{ clipPath: 'polygon(0 0, 100% 0, 100% 90%, 95% 100%, 0 100%)' }}
                >
                  <div
                    role="img"
                    aria-label={`Revuelto cabin crop with ${interior.name} interior accent applied`}
                    className="absolute inset-0 transition-[filter] duration-500 ease-out"
                    style={{
                      backgroundImage: cabinBackground,
                      backgroundSize: '250% auto',
                      backgroundPosition: '60% 62%',
                      backgroundRepeat: 'no-repeat',
                      filter: interior.filter,
                    }}
                  />
                  <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,8,0.5)_0%,transparent_30%,transparent_62%,rgba(8,8,8,0.86)_100%)]" />
                  <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-2 p-4">
                    <span className="kicker border border-ivory/15 bg-obsidian/70 px-2.5 py-1.5 text-[8px] text-ivory/70 backdrop-blur-sm">Cabin accent · macro crop</span>
                    <span className="kicker text-[8px] text-ivory/40">Fig. B</span>
                  </div>
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 p-4">
                    <div className="display text-[22px] leading-none text-ivory">
                      {interior.name} <span className="text-ivory/35">cabin</span>
                    </div>
                  </div>
                </div>
                <figcaption className="kicker mt-2.5 text-[8px] leading-relaxed text-ivory/35">
                  Interior colour is simulated with photographic grading over genuine cockpit photography.
                </figcaption>
              </figure>
            </div>
          </div>

          {/* Controls */}
          <div className="min-w-0 lg:col-span-4" data-reveal>
            <div className="border border-ivory/10 bg-[#0b0c0d] p-5 sm:p-6">
              <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                  <div className="kicker flex items-center gap-2 text-[8.5px] text-giallo">
                    <span className="inline-block h-1.5 w-1.5 rotate-45 bg-giallo" />
                    Atelier controls
                  </div>
                  <p className="display mt-2 text-[26px] leading-none text-ivory">Your composition.</p>
                </div>
                <button
                  type="button"
                  onClick={reset}
                  aria-label="Reset composition to the original studio specification"
                  className="kicker group flex min-h-10 shrink-0 items-center gap-2 border border-ivory/20 px-3 py-2 text-[8px] text-ivory/65 transition-colors hover:border-giallo hover:text-giallo"
                >
                  <RotateCcw size={12} strokeWidth={1.5} className="transition-transform duration-500 group-hover:-rotate-180" aria-hidden />
                  Reset
                </button>
              </div>

              <div>
                <fieldset className="border-t border-ivory/12 pt-4">
                  <legend className="sr-only">02 — Camera viewpoint</legend>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="kicker text-[8.5px] text-ivory/45" aria-hidden>
                      02 — Camera viewpoint
                    </span>
                    <span className="kicker text-[8.5px] text-giallo">{camera.label}</span>
                  </div>
                  <div role="group" aria-label="Camera viewpoint" className="mt-3 grid grid-cols-3 border border-ivory/15">
                    {CONFIG_CAMERAS.map((item) => {
                      const selected = item.id === view
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setView(item.id)}
                          aria-pressed={selected}
                          className={cn(
                            'kicker min-h-11 border-r border-ivory/12 px-2 py-2.5 text-[8px] transition-colors last:border-r-0 sm:text-[8.5px]',
                            selected ? 'bg-giallo text-obsidian' : 'text-ivory/65 hover:bg-ivory/10 hover:text-ivory',
                          )}
                        >
                          {item.label}
                        </button>
                      )
                    })}
                  </div>
                </fieldset>
              </div>

              <div className="mt-5 space-y-5">
                <SwatchGroup index="01" label="Exterior paint" options={PAINTS} value={paintId} onChange={setPaintId} />
                <SwatchGroup index="03" label="Wheel finish" options={WHEELS} value={wheelId} onChange={setWheelId} />
                <SwatchGroup index="04" label="Brake calipers" options={CALIPERS} value={caliperId} onChange={setCaliperId} />
                <SwatchGroup index="05" label="Cabin accent" options={INTERIORS} value={interiorId} onChange={setInteriorId} />
              </div>

              <div className="mt-6 flex items-start gap-3 border border-giallo/25 bg-giallo/[0.04] p-4">
                <Info size={15} strokeWidth={1.4} className="mt-0.5 shrink-0 text-giallo" aria-hidden />
                <p className="text-[12px] leading-[1.65] text-ivory/60">
                  <span className="text-ivory/85">Independent concept.</span> This configurator is a photographic material study, not an official
                  Lamborghini product. Options shown are conceptual, not offered for sale, and carry no prices. Paint responses are simulated with colour
                  grading over genuine photographs.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
