import { useLayoutEffect, useRef } from 'react'
import { ArrowRight, ArrowUp } from 'lucide-react'
import { gsap } from '../animations/gsap'
import { useReducedMotion } from '../hooks/useMediaQuery'
import SmartImage from '../components/SmartImage'
import { scrollToId, scrollToTop } from '../utils/scroll'
import { cn } from '../utils/cn'

/**
 * Closing film: an Opera Unica Revuelto on a lit stage, framed by architecture.
 * Title lines rise with scroll; the CTA returns to the model exhibition.
 */
export default function Finale() {
  const reduced = useReducedMotion()
  const wrapRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (reduced) return
    const wrap = wrapRef.current
    if (!wrap) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: wrap,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.55,
          invalidateOnRefresh: true,
        },
      })
      tl.fromTo('.fin-image', { scale: 1.12, yPercent: 4 }, { scale: 1, yPercent: 0, duration: 0.78 }, 0)
        .fromTo('.fin-light', { xPercent: -6, opacity: 0.55 }, { xPercent: 6, opacity: 0.95, duration: 1 }, 0)
        .fromTo('.fin-line > span', { yPercent: 112 }, { yPercent: 0, duration: 0.46, stagger: 0.08, ease: 'power3.out' }, 0.06)
        .fromTo('.fin-fade', { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.22, stagger: 0.05, ease: 'power3.out' }, 0.46)
        .to({}, { duration: 0.28 }, 0.72)
    }, wrap)
    return () => ctx.revert()
  }, [reduced])

  const stage = (
    <div className={cn('relative overflow-hidden bg-[#070809]', reduced ? 'min-h-[100svh]' : 'sticky top-0 h-[100svh]')}>
      {/* Architecture: column grid, floor line, drifting light shaft */}
      <div aria-hidden className="pointer-events-none absolute inset-0 column-grid opacity-70" />
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-[5vw] border-r border-ivory/10 bg-[#060708]" />
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-[3vw] border-l border-ivory/10 bg-[#060708]" />
      <div
        aria-hidden
        className="fin-light beam-drift pointer-events-none absolute left-[46%] top-[-30%] h-[160%] w-[16vw] origin-center rotate-[22deg] bg-[linear-gradient(90deg,transparent,rgba(239,238,233,0.04)_30%,rgba(233,189,40,0.14)_50%,rgba(239,238,233,0.05)_68%,transparent)] will-change-transform"
      />

      {/* Stage floor */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[38%] bg-[linear-gradient(180deg,#111214_0%,#090a0c_48%,#060708_100%)]" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-[38%] h-px bg-[linear-gradient(90deg,transparent,rgba(239,238,233,0.2),transparent)]" />

      {/* Vehicle photograph — bottom aligned so the lit stage and Opera Unica livery carry the frame */}
      <div className="absolute inset-x-0 bottom-0 z-10 flex justify-center">
        <div className="fin-image w-full origin-bottom will-change-transform lg:h-[93svh] lg:w-auto">
          <SmartImage
            name="finale-revuelto"
            alt="Lamborghini Revuelto Opera Unica in a dramatic arched stage, rear three-quarter view, lit from above"
            sizes="(min-width: 1024px) 100vw, 138vw"
            className="h-auto w-full select-none object-contain lg:h-full lg:w-auto"
            style={{ objectPosition: '50% 70%' }}
          />
        </div>
      </div>

      {/* Atmospheric grading: darken the top (crowd) and the bottom (controls) */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-20 bg-[linear-gradient(180deg,#070809_0%,rgba(7,8,9,0.96)_18%,rgba(7,8,9,0.72)_32%,rgba(7,8,9,0.25)_46%,transparent_58%)]" />
      <div aria-hidden className="pointer-events-none absolute inset-0 z-20 bg-[linear-gradient(0deg,rgba(6,7,8,0.94)_0%,rgba(6,7,8,0.55)_16%,transparent_36%)]" />
      <div aria-hidden className="pointer-events-none absolute inset-0 z-20 bg-[linear-gradient(90deg,rgba(6,7,8,0.92)_0%,rgba(6,7,8,0.62)_14%,rgba(6,7,8,0.18)_30%,transparent_44%,transparent_80%,rgba(6,7,8,0.5)_100%)]" />

      {/* Top meta */}
      <div className="pointer-events-none absolute inset-x-0 top-[calc(64px+2.2svh)] z-40 flex items-start justify-between px-5 md:top-[calc(72px+2.4svh)] md:px-8 lg:px-[6vw]">
        <div className="kicker text-ivory/45">
          <span className="text-giallo">Finale — 06</span>
          <span className="block text-ivory/30">End of exhibition</span>
        </div>
        <div className="kicker hidden text-right text-ivory/35 sm:block">
          Opera Unica · Arancio
          <span className="block">Sant’Agata Bolognese</span>
        </div>
      </div>

      {/* Headline */}
      <div className="absolute inset-x-0 top-[16svh] z-30 px-5 md:px-8 lg:top-[15svh] lg:px-[6vw]">
        <h2 className="display text-ivory text-shadow-hard">
          <span className="fin-line block overflow-hidden pb-[0.035em] text-[22vw] leading-[0.8] md:text-[17vw] lg:text-[12.6vw]">
            <span className="block">Beyond</span>
          </span>
          <span className="fin-line block overflow-hidden pb-[0.035em] pl-[8vw] text-[22vw] leading-[0.8] md:text-[17vw] lg:pl-[16vw] lg:text-[12.6vw]">
            <span className="block">
              Ordinary<span className="text-giallo">.</span>
            </span>
          </span>
        </h2>
      </div>

      {/* Closing controls */}
      <div className="fin-fade absolute inset-x-0 bottom-[6svh] z-40 px-5 md:px-8 lg:bottom-[7svh] lg:px-[6vw]">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-[36ch]">
            <p className="kicker mb-3 hidden text-[9px] text-ivory/45 lg:block">The next chapter is yours to compose.</p>
            <a
              href="#models"
              onClick={(event) => {
                event.preventDefault()
                scrollToId('models')
              }}
              className="group inline-flex min-h-[52px] items-center gap-4 border border-giallo bg-giallo px-5 py-3.5 text-obsidian transition-colors duration-300 hover:border-ivory hover:bg-ivory sm:px-6"
            >
              <span className="kicker text-[10px] font-medium tracking-[0.16em]">Discover the Machines</span>
              <ArrowRight size={16} strokeWidth={1.7} className="transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
            </a>
          </div>
          <div className="flex items-center gap-5">
            <span className="kicker hidden text-right text-[8px] leading-relaxed text-ivory/35 md:block">
              Returns to Chapter 01
              <br />
              Three machines · Three rooms
            </span>
            <button
              type="button"
              onClick={scrollToTop}
              className="group flex min-h-11 items-center gap-2.5 border border-ivory/20 px-3.5 py-2.5 text-ivory/65 transition-colors hover:border-giallo hover:text-giallo"
              aria-label="Back to top of the exhibition"
            >
              <ArrowUp size={14} strokeWidth={1.5} className="transition-transform duration-300 group-hover:-translate-y-0.5" aria-hidden />
              <span className="kicker text-[8.5px]">Top</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )

  if (reduced) {
    return (
      <section id="beyond" aria-label="Grand finale — Beyond Ordinary" className="relative bg-[#070809]">
        {stage}
      </section>
    )
  }

  return (
    <section id="beyond" ref={wrapRef} aria-label="Grand finale — Beyond Ordinary" className="relative bg-[#070809]">
      <div className="relative h-[175svh]">{stage}</div>
    </section>
  )
}
