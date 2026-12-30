import { useLayoutEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../animations/gsap'
import { scrollToId } from '../utils/scroll'
import SmartImage from '../components/SmartImage'

type HeroProps = {
  /** True once the ignition overlay has finished (or was skipped). */
  ready: boolean
}

const OPEN_CLIP = 'polygon(12% 0%, 100% 0%, 100% 86%, 92% 100%, 0% 100%, 0% 42%)'
const CLOSED_CLIP = 'polygon(58% 0%, 58% 0%, 58% 100%, 58% 100%, 58% 100%, 58% 72%)'

const SPECS = [
  { value: '1015', unit: 'CV', label: 'Combined output' },
  { value: '2.5', unit: 's', label: '0–100 km/h' },
  { value: '>350', unit: 'km/h', label: 'Top speed' },
]

function Headline({ variant }: { variant: 'base' | 'over' }) {
  const isOver = variant === 'over'
  const Tag = isOver ? 'div' : 'h1'
  return (
    <Tag
      aria-hidden={isOver || undefined}
      className={[
        'display pointer-events-none absolute select-none text-[18.5vw] leading-[0.8] lg:text-[10.4vw]',
        isOver
          ? 'hero-headline-outline z-30 type-outline'
          : 'z-10 text-ivory',
        'left-5 top-[51.5svh] sm:bottom-[23svh] sm:top-auto md:left-8 lg:left-[5vw] lg:bottom-[8svh]',
      ].join(' ')}
    >
      <span className="hero-line block overflow-hidden pb-[0.035em]">
        <span className="block">
          Aggression<span className="text-giallo">,</span>
        </span>
      </span>
      <span className="hero-line block overflow-hidden pb-[0.035em] pl-[5vw] lg:pl-[7vw]">
        <span className="block">
          Engineered<span className="text-giallo">.</span>
        </span>
      </span>
    </Tag>
  )
}

export default function Hero({ ready }: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const plateRef = useRef<HTMLDivElement>(null)
  const lightRef = useRef<HTMLDivElement>(null)

  // Entrance, scroll exit, and pointer parallax
  useLayoutEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const reduced = prefersReducedMotion()

    let ctx: gsap.Context | undefined
    if (!reduced) {
      ctx = gsap.context(() => {
        const mm = gsap.matchMedia()
        mm.add('(min-width: 1024px)', () => {
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.4,
              invalidateOnRefresh: true,
            },
          })
          tl.to('.hero-depth', { yPercent: -7, scale: 1.05, ease: 'none' }, 0)
            .to('.hero-headline-wrap', { yPercent: 14, autoAlpha: 0.25, ease: 'none' }, 0)
            .to('.hero-meta-row', { yPercent: -40, autoAlpha: 0, ease: 'none' }, 0)
          return () => undefined
        })
        return () => mm.revert()
      }, section)
    }

    // Pointer parallax — fine pointers only, heavily damped.
    let cleanupPointer: (() => void) | undefined
    if (!reduced && window.matchMedia('(pointer: fine)').matches && plateRef.current && lightRef.current) {
      const plate = plateRef.current
      const light = lightRef.current
      const xTo = gsap.quickTo(plate, 'x', { duration: 1.1, ease: 'power3' })
      const yTo = gsap.quickTo(plate, 'y', { duration: 1.1, ease: 'power3' })
      const lxTo = gsap.quickTo(light, 'xPercent', { duration: 1.6, ease: 'power3' })
      const lyTo = gsap.quickTo(light, 'yPercent', { duration: 1.6, ease: 'power3' })

      const onMove = (event: PointerEvent) => {
        const rect = section.getBoundingClientRect()
        const nx = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2))
        const ny = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2))
        xTo(nx * -11)
        yTo(ny * -7)
        lxTo(nx * 5)
        lyTo(ny * 4)
      }
      const onLeave = () => {
        xTo(0)
        yTo(0)
        lxTo(0)
        lyTo(0)
      }
      section.addEventListener('pointermove', onMove)
      section.addEventListener('pointerleave', onLeave)
      cleanupPointer = () => {
        section.removeEventListener('pointermove', onMove)
        section.removeEventListener('pointerleave', onLeave)
      }
    }

    return () => {
      cleanupPointer?.()
      ctx?.revert()
    }
  }, [])

  // Arrival after Ignition (or immediately, if skipped)
  useLayoutEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const targets = '.hero-kicker, .hero-specs, .hero-cta, .hero-fig'
    const reduced = prefersReducedMotion()

    if (reduced) {
      gsap.set([targets, '.hero-line > span'].join(', '), { clearProps: 'all' })
      gsap.set('.hero-frame', { clipPath: OPEN_CLIP })
      return
    }

    if (!ready) {
      gsap.set(targets, { autoAlpha: 0, y: 18 })
      gsap.set('.hero-line > span', { yPercent: 112 })
      gsap.set('.hero-frame', { clipPath: CLOSED_CLIP })
      gsap.set('.hero-plate', { scale: 1.14 })
      return
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, delay: 0.08 })
      tl.fromTo('.hero-frame', { clipPath: CLOSED_CLIP }, { clipPath: OPEN_CLIP, duration: 1.25 }, 0)
      tl.fromTo('.hero-plate', { scale: 1.14 }, { scale: 1, duration: 1.6, ease: 'power3.out' }, 0)
      tl.fromTo('.hero-line > span', { yPercent: 112 }, { yPercent: 0, duration: 1.05, stagger: 0.1 }, 0.32)
      tl.fromTo(targets, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.08 }, 0.5)
      return () => tl.kill()
    }, section)

    return () => ctx.revert()
  }, [ready])

  return (
    <section
      id="home"
      ref={sectionRef}
      aria-label="The Art of Aggression — Lamborghini Revuelto"
      className="relative isolate h-[100svh] min-h-[690px] overflow-hidden bg-obsidian"
    >
      {/* Architecture: light shaft + column grid + ambient stage glow */}
      <div aria-hidden className="hero-light pointer-events-none absolute -inset-x-[8%] -top-[20%] h-[150%] will-change-transform">
        <div className="beam-drift absolute left-[48%] top-0 h-full w-[18vw] min-w-[140px] origin-center rotate-[26deg] bg-[linear-gradient(90deg,transparent,rgba(239,238,233,0.035)_28%,rgba(233,189,40,0.1)_50%,rgba(239,238,233,0.04)_68%,transparent)] lg:left-[34%]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_72%_62%,rgba(233,189,40,0.09),transparent_48%)]" />
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-[5vw] right-[5vw] hidden column-grid lg:block" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[34svh] bg-[linear-gradient(180deg,transparent,#080808_88%)]" />

      {/* Top meta line */}
      <div className="hero-meta-row absolute inset-x-0 top-[64px] z-40 flex items-start justify-between px-5 pt-5 md:top-[72px] md:px-8 md:pt-6 lg:px-[5vw] lg:pt-7">
        <p className="hero-kicker kicker text-ivory/50">
          <span className="text-giallo">The Art of Aggression</span>
          <span className="block text-ivory/35">An exhibition in six chapters</span>
        </p>
        <p className="hero-kicker kicker hidden text-right text-ivory/35 md:block lg:hidden xl:block">
          Sant’Agata Bolognese
          <span className="block">44.6590° N — 11.1265° E</span>
        </p>
      </div>

      {/* The vehicle plate, cut like bodywork and straddled by the headline */}
      <div className="hero-frame absolute -right-[15vw] top-[13.5svh] z-20 aspect-[4/3] w-[120vw] sm:right-0 sm:top-[12svh] sm:h-[50svh] sm:w-[66.67svh] sm:max-w-[92vw] lg:right-[3vw] lg:top-[11.5svh] lg:aspect-auto lg:h-[84svh] lg:w-[71vw] lg:max-w-none">
        <div className="hero-depth absolute inset-0 overflow-hidden" style={{ clipPath: OPEN_CLIP }}>
          <div ref={plateRef} className="hero-plate absolute inset-0 will-change-transform">
            <SmartImage
              name="hero-revuelto"
              alt="Lamborghini Revuelto Opera Unica in a dark exhibition hall, Y-shaped headlights lit, front three-quarter view"
              sizes="(min-width: 1024px) 72vw, 122vw"
              loading="eager"
              fetchPriority="high"
              decoding="sync"
              className="grade h-full w-full object-cover"
              style={{ objectPosition: '52% 100%' }}
            />
          </div>
          {/* Azzurro-free warm lighting pass, restrained */}
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(100deg,rgba(8,8,8,0.6)_0%,rgba(8,8,8,0.12)_24%,transparent_44%,transparent_86%,rgba(8,8,8,0.3)_100%)]" />
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,8,0.55)_0%,transparent_30%,transparent_78%,rgba(8,8,8,0.6)_100%)]" />
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-[linear-gradient(180deg,transparent,rgba(8,8,8,0.72))]" />
        </div>

        {/* Hairline cut outline */}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
          <polygon points="12,0 100,0 100,86 92,100 0,100 0,42" fill="none" stroke="rgba(239,238,233,0.3)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        </svg>

        {/* Plate annotations */}
        <div className="hero-fig pointer-events-none absolute inset-0 z-30 hidden sm:block" aria-hidden>
          <span className="kicker absolute right-[7%] top-[4%] text-[9px] text-ivory/65">Fig. 00 — Revuelto · LB744</span>
          <span className="kicker absolute left-[15%] top-[3.6%] hidden text-[9px] text-ivory/50 lg:inline">Opera Unica · Arancio · V12 HPEV</span>
          <span className="absolute left-[12%] top-[3%] flex items-center gap-2">
            <span className="h-px w-8 bg-giallo/80" />
            <span className="h-1.5 w-1.5 rotate-45 bg-giallo" />
          </span>
        </div>
      </div>

      {/* Headline: solid beneath the plate, outline above it */}
      <div className="hero-headline-wrap">
        <Headline variant="base" />
        <Headline variant="over" />
      </div>

      {/* Verified ledger */}
      <dl className="hero-specs absolute inset-x-5 bottom-[11svh] z-40 grid grid-cols-3 border-t border-ivory/15 sm:bottom-[12svh] md:inset-x-8 lg:inset-x-auto lg:bottom-auto lg:left-[5vw] lg:top-[25svh] lg:w-[11.5vw] lg:grid-cols-1 lg:border-t-0">
        {SPECS.map((spec) => (
          <div key={spec.label} className="flex flex-col border-ivory/10 py-2.5 pr-2 [&:not(:first-child)]:border-l [&:not(:first-child)]:pl-3 lg:border-t lg:border-l-0 lg:py-3 lg:pl-0">
            <dt className="kicker order-2 mt-1 text-[8px] leading-snug text-ivory/45 lg:text-[9px]">{spec.label}</dt>
            <dd className="display order-1 flex items-baseline gap-1 text-[26px] font-extrabold text-ivory md:text-[30px] lg:text-[34px]">
              {spec.value}
              <span className="mono text-[8px] font-normal tracking-[0.12em] text-giallo lg:text-[9px]">{spec.unit}</span>
            </dd>
          </div>
        ))}
      </dl>

      {/* Enter control */}
      <a
        href="#models"
        onClick={(event) => {
          event.preventDefault()
          scrollToId('models')
        }}
        className="hero-cta group absolute bottom-[4.5svh] right-5 z-40 flex items-center gap-4 md:right-8 lg:bottom-[7svh] lg:right-[5vw]"
      >
        <span className="flex flex-col items-end">
          <span className="kicker text-[10px] text-ivory transition-colors group-hover:text-giallo">Enter the exhibition</span>
          <span className="kicker mt-1 text-[8px] text-ivory/40">Chapter 01 — Three machines</span>
        </span>
        <span className="flex h-11 w-11 items-center justify-center border border-ivory/30 transition-colors duration-500 group-hover:border-giallo group-hover:bg-giallo">
          <svg viewBox="0 0 12 12" className="h-3 w-3 text-ivory transition-colors group-hover:text-obsidian" fill="none" aria-hidden>
            <path d="M6 1v10M2 7l4 4 4-4" stroke="currentColor" strokeWidth="1.2" />
          </svg>
        </span>
      </a>

      {/* Scroll hint rail */}
      <div aria-hidden className="absolute bottom-[7svh] left-[5vw] z-40 hidden flex-col items-center gap-3 lg:flex">
        <span className="relative block h-12 w-px overflow-hidden bg-ivory/15">
          <span className="scroll-hint absolute inset-0 block bg-giallo" />
        </span>
        <span className="kicker text-[8px] text-ivory/40 [writing-mode:vertical-rl]">Scroll</span>
      </div>
    </section>
  )
}
