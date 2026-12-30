import type { MouseEvent as ReactMouseEvent } from 'react'
import { ArrowUp, ArrowUpRight } from 'lucide-react'
import { CONCEPT_NOTICE, NAV_ITEMS, SITE, type SectionId } from '../config/site'
import { scrollToId, scrollToTop } from '../utils/scroll'

export default function Footer({ onOpenSources }: { onOpenSources: () => void }) {
  const go = (event: ReactMouseEvent<HTMLAnchorElement>, id: SectionId) => {
    event.preventDefault()
    scrollToId(id)
  }

  return (
    <footer className="relative overflow-hidden border-t border-ivory/12 bg-[#060607]">
      <div aria-hidden className="pointer-events-none absolute inset-0 blueprint opacity-40" />
      <div className="relative px-5 pb-8 pt-14 md:px-8 md:pt-16 lg:px-[5vw]">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Wordmark */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <svg viewBox="0 0 42 24" className="h-5 w-9 text-giallo" fill="none" aria-hidden>
                <path d="M6 1h30l5 11-5 11H6L1 12z" stroke="currentColor" strokeWidth="1.25" />
                <path d="M12 12h9l3-5 3 5h5" stroke="currentColor" strokeWidth="1.25" />
              </svg>
              <span className="display text-[26px] font-extrabold leading-none tracking-[0.2em] text-ivory">Lamborghini</span>
            </div>
            <p className="display mt-5 max-w-[14ch] text-[12vw] leading-[0.84] text-ivory sm:text-[8vw] lg:text-[4.2vw]">
              The Art of <span className="type-outline">Aggression.</span>
            </p>
            <p className="mt-5 max-w-[40ch] text-[13.5px] leading-[1.7] text-ivory/50">
              An independent automotive design concept, built as a six-chapter architectural exhibition of speed, materials and light.
            </p>
          </div>

          {/* Chapters */}
          <nav aria-label="Footer chapters" className="lg:col-span-3 lg:col-start-7">
            <div className="kicker text-[9px] text-ivory/35">Chapters</div>
            <ul className="mt-4 border-t border-ivory/10">
              {NAV_ITEMS.map((item) => (
                <li key={item.id} className="border-b border-ivory/10">
                  <a
                    href={`#${item.id}`}
                    onClick={(event) => go(event, item.id)}
                    className="group flex items-baseline justify-between gap-4 py-3 text-[12px] uppercase tracking-[0.14em] text-ivory/60 transition-colors hover:text-giallo"
                  >
                    <span>
                      <span className="kicker mr-3 text-[8px] text-giallo/70">{item.n}</span>
                      {item.label}
                    </span>
                    <span className="kicker text-[8px] text-ivory/25 transition-colors group-hover:text-giallo/70">{item.short}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Credits & return */}
          <div className="lg:col-span-3 lg:col-start-10">
            <div className="kicker text-[9px] text-ivory/35">Exhibition office</div>
            <div className="mt-4 border-t border-ivory/10">
              <button
                type="button"
                onClick={onOpenSources}
                className="group flex w-full items-center justify-between gap-4 border-b border-ivory/10 py-3 text-left text-[12px] uppercase tracking-[0.14em] text-ivory/60 transition-colors hover:text-giallo"
              >
                Sources & licensing
                <ArrowUpRight size={13} strokeWidth={1.4} className="text-ivory/35 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-giallo" aria-hidden />
              </button>
              <button
                type="button"
                onClick={scrollToTop}
                className="group flex w-full items-center justify-between gap-4 border-b border-ivory/10 py-3 text-left text-[12px] uppercase tracking-[0.14em] text-ivory/60 transition-colors hover:text-giallo"
              >
                Back to the entrance
                <ArrowUp size={13} strokeWidth={1.4} className="text-ivory/35 transition-all group-hover:-translate-y-0.5 group-hover:text-giallo" aria-hidden />
              </button>
            </div>
            <p className="kicker mt-5 text-[8px] leading-relaxed text-ivory/35">
              {SITE.location.split(' — ')[0]}
              <span className="block">{SITE.location.split(' — ')[1]}</span>
              <span className="mt-1 block">Photography via Wikimedia Commons · 3D via Sketchfab</span>
            </p>
          </div>
        </div>

        {/* Discreet concept notice */}
        <div className="mt-12 border-t border-ivory/12 pt-6">
          <p className="max-w-[86ch] text-[11.5px] leading-[1.7] text-ivory/45">
            <span className="kicker mr-2 text-[8px] text-giallo/80">Notice</span>
            {CONCEPT_NOTICE} All vehicle names, designs and trademarks belong to their respective owners. Photographs are used under the licences listed in
            Sources &amp; licensing; the 3D model is a community work used under CC BY 4.0. No prices, orders, availability or official options are implied.
          </p>
          <div className="mt-5 flex flex-col gap-2 text-ivory/30 sm:flex-row sm:items-center sm:justify-between">
            <span className="kicker text-[8px]">© {SITE.year} The Art of Aggression — independent concept</span>
            <span className="kicker text-[8px] md:pr-14">Designed as an exhibition, not an official website</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
