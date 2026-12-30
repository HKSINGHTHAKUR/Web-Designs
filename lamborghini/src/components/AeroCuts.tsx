import { useEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../animations/gsap'

type SlabSpec = {
  clip: string
  bg: string
  lines: Array<{ x1: number; y1: number; x2: number; y2: number; color: string; opacity: number }>
}

type CutSpec = {
  id: string
  trigger: string
  caption: string
  sub: string
  seam: 'up' | 'down'
  enter: [Vec, Vec, Vec]
  exit: [Vec, Vec, Vec]
}

type Vec = { x: number; y: number }

const UP: SlabSpec[] = [
  {
    clip: 'polygon(0 0, 100% 0, 100% 34%, 0 44%)',
    bg: 'linear-gradient(180deg, #060606 0%, #0c0d0e 100%)',
    lines: [{ x1: 0, y1: 44, x2: 100, y2: 34, color: '#e9bd28', opacity: 0.72 }],
  },
  {
    clip: 'polygon(0 44%, 100% 34%, 100% 66%, 0 76%)',
    bg: 'linear-gradient(105deg, #0a0b0c 0%, #15161a 50%, #0b0c0d 100%)',
    lines: [
      { x1: 0, y1: 44, x2: 100, y2: 34, color: '#efeee9', opacity: 0.16 },
      { x1: 0, y1: 76, x2: 100, y2: 66, color: '#e9bd28', opacity: 0.72 },
    ],
  },
  {
    clip: 'polygon(0 76%, 100% 66%, 100% 100%, 0 100%)',
    bg: 'linear-gradient(180deg, #0b0c0d 0%, #050505 100%)',
    lines: [{ x1: 0, y1: 76, x2: 100, y2: 66, color: '#efeee9', opacity: 0.16 }],
  },
]

const DOWN: SlabSpec[] = [
  {
    clip: 'polygon(0 0, 100% 0, 100% 44%, 0 34%)',
    bg: 'linear-gradient(180deg, #060606 0%, #0c0d0e 100%)',
    lines: [{ x1: 0, y1: 34, x2: 100, y2: 44, color: '#e9bd28', opacity: 0.72 }],
  },
  {
    clip: 'polygon(0 34%, 100% 44%, 100% 76%, 0 66%)',
    bg: 'linear-gradient(105deg, #0a0b0c 0%, #15161a 50%, #0b0c0d 100%)',
    lines: [
      { x1: 0, y1: 34, x2: 100, y2: 44, color: '#efeee9', opacity: 0.16 },
      { x1: 0, y1: 66, x2: 100, y2: 76, color: '#e9bd28', opacity: 0.72 },
    ],
  },
  {
    clip: 'polygon(0 66%, 100% 76%, 100% 100%, 0 100%)',
    bg: 'linear-gradient(180deg, #0b0c0d 0%, #050505 100%)',
    lines: [{ x1: 0, y1: 66, x2: 100, y2: 76, color: '#efeee9', opacity: 0.16 }],
  },
]

/**
 * Six boundaries, six cuts. Every stage closes with three angular bodywork panels
 * and opens in a different direction while the next chapter takes over.
 */
const CUTS: CutSpec[] = [
  {
    id: 'models',
    trigger: 'models',
    caption: 'Cut 01 — Three machines',
    sub: 'Sala 01 · Sala 02 · Sala 03',
    seam: 'up',
    enter: [{ x: 0, y: -112 }, { x: -112, y: 0 }, { x: 0, y: 112 }],
    exit: [{ x: 0, y: -112 }, { x: 112, y: 0 }, { x: 0, y: 112 }],
  },
  {
    id: 'engineering',
    trigger: 'engineering',
    caption: 'Cut 02 — Anatomy of power',
    sub: 'Six systems · One architecture',
    seam: 'down',
    enter: [{ x: -112, y: -8 }, { x: 112, y: 0 }, { x: -112, y: 8 }],
    exit: [{ x: 112, y: -8 }, { x: -112, y: 0 }, { x: 112, y: 8 }],
  },
  {
    id: 'cockpit',
    trigger: 'cockpit',
    caption: 'Cut 03 — Inside the machine',
    sub: 'Feel like a pilot',
    seam: 'up',
    enter: [{ x: 0, y: -112 }, { x: 112, y: 26 }, { x: 0, y: 112 }],
    exit: [{ x: 0, y: -112 }, { x: -112, y: -18 }, { x: 0, y: 112 }],
  },
  {
    id: 'heritage',
    trigger: 'heritage',
    caption: 'Cut 04 — Unbroken bloodline',
    sub: '1966 → 2023',
    seam: 'down',
    enter: [{ x: -112, y: 0 }, { x: 0, y: -112 }, { x: 112, y: 0 }],
    exit: [{ x: 0, y: -112 }, { x: 0, y: 112 }, { x: 0, y: 112 }],
  },
  {
    id: 'configure',
    trigger: 'configure',
    caption: 'Cut 05 — The atelier',
    sub: 'Colour · Wheel · Caliper · Cabin',
    seam: 'up',
    enter: [{ x: 112, y: -14 }, { x: -112, y: 0 }, { x: 112, y: 14 }],
    exit: [{ x: -112, y: -12 }, { x: 112, y: 0 }, { x: -112, y: 12 }],
  },
  {
    id: 'beyond',
    trigger: 'beyond',
    caption: 'Cut 06 — Beyond ordinary',
    sub: 'End of exhibition',
    seam: 'down',
    enter: [{ x: 0, y: -112 }, { x: 0, y: 112 }, { x: 0, y: 112 }],
    exit: [{ x: 0, y: -112 }, { x: 0, y: -112 }, { x: 0, y: 112 }],
  },
]

export default function AeroCuts() {
  const root = useRef<HTMLDivElement>(null)
  const reduced = prefersReducedMotion()

  useEffect(() => {
    if (reduced) return
    const rootEl = root.current
    if (!rootEl) return

    const ctx = gsap.context(() => {
      CUTS.forEach((cut) => {
        const trigger = document.getElementById(cut.trigger)
        const stage = rootEl.querySelector<HTMLElement>(`[data-cut="${cut.id}"]`)
        if (!trigger || !stage) return
        const slabs = Array.from(stage.querySelectorAll<HTMLElement>('.aero-slab'))
        const caption = stage.querySelector<HTMLElement>('.aero-caption')
        if (slabs.length !== 3 || !caption) return

        gsap.set(stage, { autoAlpha: 0 })
        gsap.set(slabs, {
          xPercent: (i: number) => cut.enter[i]?.x ?? 0,
          yPercent: (i: number) => cut.enter[i]?.y ?? 0,
        })

        const tl = gsap.timeline({
          defaults: { ease: 'power4.inOut' },
          scrollTrigger: {
            trigger,
            start: 'top 98%',
            end: 'top 34%',
            scrub: 0.55,
            invalidateOnRefresh: true,
          },
        })

        tl.set(stage, { autoAlpha: 1 }, 0)
          .to(slabs, { xPercent: 0, yPercent: 0, duration: 0.44, stagger: 0.035 }, 0)
          .fromTo(caption, { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.12, ease: 'power2.out' }, 0.3)
          .to(caption, { autoAlpha: 0, y: -16, duration: 0.1, ease: 'power2.in' }, 0.47)
          .to(
            slabs,
            {
              xPercent: (i: number) => cut.exit[i]?.x ?? 0,
              yPercent: (i: number) => cut.exit[i]?.y ?? 0,
              duration: 0.48,
              stagger: 0.035,
              ease: 'power4.out',
            },
            0.52,
          )
          .set(stage, { autoAlpha: 0 }, 1)
      })
    }, rootEl)

    return () => ctx.revert()
  }, [reduced])

  if (reduced) return null

  return (
    <div ref={root} aria-hidden className="pointer-events-none fixed inset-0 z-[55] hidden overflow-hidden md:block">
      {CUTS.map((cut) => {
        const slabs = cut.seam === 'up' ? UP : DOWN
        return (
          <div key={cut.id} data-cut={cut.id} className="absolute inset-0 overflow-hidden">
            {slabs.map((slab, i) => (
              <div key={i} className="aero-slab absolute inset-0 will-change-transform" style={{ clipPath: slab.clip }}>
                <div className="absolute inset-0" style={{ background: slab.bg }} />
                <div className="absolute inset-0 column-grid-4 opacity-40" />
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
                  {slab.lines.map((line, k) => (
                    <line
                      key={k}
                      x1={line.x1}
                      y1={line.y1}
                      x2={line.x2}
                      y2={line.y2}
                      stroke={line.color}
                      strokeOpacity={line.opacity}
                      strokeWidth="1"
                      vectorEffect="non-scaling-stroke"
                    />
                  ))}
                </svg>
              </div>
            ))}
            <div className="aero-caption absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
              <div className="kicker mb-3 text-[9px] text-giallo">Aerodynamic transition</div>
              <div className="display text-[11vw] text-ivory lg:text-[8.5vw]">{cut.caption}</div>
              <div className="kicker mt-4 text-[10px] text-ivory/45">{cut.sub}</div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
