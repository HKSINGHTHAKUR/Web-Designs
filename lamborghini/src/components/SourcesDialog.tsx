import { useEffect, useRef, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { CONCEPT_NOTICE } from '../config/site'
import { FONT_CREDITS, MODEL_CREDITS, PHOTO_CREDITS, TECH_SOURCES } from '../data/assets'
import { lockScroll } from '../utils/scroll'

type SourcesDialogProps = {
  open: boolean
  onClose: () => void
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="underline decoration-ivory/25 underline-offset-4 transition-colors hover:text-giallo hover:decoration-giallo"
    >
      {children}
    </a>
  )
}

export default function SourcesDialog({ open, onClose }: SourcesDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const restoreRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!open) return
    restoreRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    lockScroll(true)
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 80)

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab') return
      const dialog = dialogRef.current
      if (!dialog) return
      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'),
      ).filter((el) => el.offsetParent !== null)
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      window.clearTimeout(focusTimer)
      document.removeEventListener('keydown', onKeyDown)
      lockScroll(false)
      restoreRef.current?.focus?.()
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="sources-overlay"
          className="fixed inset-0 z-[110] flex justify-end"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28 }}
        >
          {/* Backdrop */}
          <button
            type="button"
            aria-label="Close sources and licensing"
            onClick={onClose}
            className="absolute inset-0 h-full w-full cursor-default bg-obsidian/75 backdrop-blur-sm"
            tabIndex={-1}
          />

          <motion.div
            ref={dialogRef}
            id="sources-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sources-title"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
            className="relative flex h-full w-full max-w-[680px] flex-col border-l border-ivory/12 bg-[#0a0b0c] shadow-[-30px_0_80px_rgba(0,0,0,0.55)]"
          >
            <div className="flex shrink-0 items-start justify-between gap-6 border-b border-ivory/12 px-5 pb-5 pt-5 md:px-8 md:pt-7">
              <div>
                <div className="kicker flex items-center gap-2 text-[9px] text-giallo">
                  <span className="inline-block h-1.5 w-1.5 rotate-45 bg-giallo" />
                  Sources & licensing
                </div>
                <h2 id="sources-title" className="display mt-2 text-[44px] leading-[0.86] text-ivory md:text-[54px]">
                  Credits<span className="text-giallo">.</span>
                </h2>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close sources and licensing"
                className="flex h-11 w-11 shrink-0 items-center justify-center border border-ivory/20 text-ivory/70 transition-colors hover:border-giallo hover:text-giallo"
              >
                <X size={17} strokeWidth={1.5} aria-hidden />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6 md:px-8 md:py-8">
              <p className="border-l-2 border-giallo/60 pl-4 text-[12.5px] leading-[1.7] text-ivory/55">{CONCEPT_NOTICE}</p>

              {/* 3D model */}
              <section className="mt-8" aria-labelledby="credits-3d">
                <h3 id="credits-3d" className="kicker text-[9px] text-giallo">
                  3D model — interactive showroom
                </h3>
                <ul className="mt-3 border-t border-ivory/10">
                  {MODEL_CREDITS.map((credit) => (
                    <li key={credit.title} className="border-b border-ivory/10 py-4 text-[13px] leading-[1.65] text-ivory/65">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                        <span className="text-[14px] font-medium text-ivory">{credit.title}</span>
                        <span className="kicker text-[8px] text-ivory/35">{credit.license}</span>
                      </div>
                      <p className="mt-1">
                        By {credit.author}. {credit.changes}
                      </p>
                      <p className="kicker mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[8px] text-ivory/40">
                        <ExternalLink href={credit.sourceUrl}>Model page</ExternalLink>
                        <ExternalLink href={credit.licenseUrl}>Licence: {credit.license}</ExternalLink>
                      </p>
                    </li>
                  ))}
                </ul>
              </section>

              {/* Photography */}
              <section className="mt-10" aria-labelledby="credits-photo">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 id="credits-photo" className="kicker text-[9px] text-giallo">
                    Photography — Wikimedia Commons
                  </h3>
                  <span className="kicker text-[8px] text-ivory/30">{PHOTO_CREDITS.length} plates</span>
                </div>
                <ul className="mt-3 border-t border-ivory/10">
                  {PHOTO_CREDITS.map((credit) => (
                    <li key={credit.title} className="border-b border-ivory/10 py-3.5 text-[12.5px] leading-[1.65] text-ivory/60">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                        <span className="text-[13px] font-medium text-ivory/90">
                          <ExternalLink href={credit.sourceUrl}>{credit.title}</ExternalLink>
                        </span>
                        <span className="kicker shrink-0 text-[8px] text-ivory/35">{credit.license}</span>
                      </div>
                      <p className="mt-0.5">
                        {credit.author} · <ExternalLink href={credit.licenseUrl}>{credit.license}</ExternalLink>
                      </p>
                      <p className="mt-1 text-[11.5px] text-ivory/40">{credit.changes}</p>
                      <p className="kicker mt-1.5 text-[7.5px] text-ivory/25">Files: {credit.files.join(', ')}</p>
                    </li>
                  ))}
                </ul>
              </section>

              {/* Technical references */}
              <section className="mt-10" aria-labelledby="credits-tech">
                <h3 id="credits-tech" className="kicker text-[9px] text-giallo">
                  Technical references — official Lamborghini publications
                </h3>
                <ul className="mt-3 border-t border-ivory/10">
                  {TECH_SOURCES.map((source) => (
                    <li key={source.label} className="border-b border-ivory/10 py-3 text-[12.5px] leading-[1.65] text-ivory/65">
                      <ExternalLink href={source.url}>{source.label}</ExternalLink>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-[11.5px] leading-relaxed text-ivory/40">
                  Performance figures, engine specifications, dimensions and production dates are taken from Lamborghini’s official model pages, press
                  releases, brochures and heritage milestones. Where a photograph shows another model, the caption says so.
                </p>
              </section>

              {/* Fonts */}
              <section className="mt-10" aria-labelledby="credits-fonts">
                <h3 id="credits-fonts" className="kicker text-[9px] text-giallo">
                  Typography — self-hosted via Fontsource
                </h3>
                <ul className="mt-3 border-t border-ivory/10">
                  {FONT_CREDITS.map((font) => (
                    <li key={font.name} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-ivory/10 py-3 text-[12.5px] text-ivory/65">
                      <span>
                        <span className="text-ivory/90">{font.name}</span> — {font.author}
                      </span>
                      <span className="kicker text-[8px] text-ivory/35">{font.license}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <p className="mt-10 text-[11px] leading-[1.7] text-ivory/35">
                Creative Commons licence texts are available at creativecommons.org. CC BY-SA images remain under their share-alike terms; adaptations here
                consist of cropping, resizing, colour grading, format conversion (AVIF/WebP) and, for three plates, background isolation for the atelier.
                All trademarks and vehicle designs remain the property of their respective owners.
              </p>
            </div>

            <div className="flex shrink-0 items-center justify-between gap-4 border-t border-ivory/12 px-5 py-4 md:px-8">
              <span className="kicker text-[8px] text-ivory/35">The Art of Aggression — independent concept</span>
              <button
                type="button"
                onClick={onClose}
                className="kicker min-h-10 border border-ivory/20 px-4 py-2 text-[9px] text-ivory/70 transition-colors hover:border-giallo hover:text-giallo"
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
