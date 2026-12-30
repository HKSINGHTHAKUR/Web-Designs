import { useCallback, useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUp, X } from 'lucide-react'
import { NAV_ITEMS, SECTION_IDS, SITE, type SectionId } from '../config/site'
import { useActiveSection } from '../hooks/useActiveSection'
import { lockScroll, scrollToId, scrollToTop } from '../utils/scroll'
import { cn } from '../utils/cn'

function scrollProgress(): number {
  const doc = document.documentElement
  const max = doc.scrollHeight - window.innerHeight
  return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
}

function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <svg viewBox="0 0 42 24" className={cn('text-giallo', compact ? 'h-4 w-7' : 'h-[18px] w-8')} fill="none" aria-hidden>
        <path d="M6 1h30l5 11-5 11H6L1 12z" stroke="currentColor" strokeWidth="1.25" />
        <path d="M12 12h9l3-5 3 5h5" stroke="currentColor" strokeWidth="1.25" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="display text-[19px] font-extrabold tracking-[0.2em] text-ivory md:text-[21px]">Lamborghini</span>
        <span className="kicker mt-1 hidden text-[8px] tracking-[0.22em] text-ivory/45 sm:block">The Art of Aggression</span>
      </span>
    </span>
  )
}

export default function Navigation() {
  const { active, scrolled } = useActiveSection(SECTION_IDS)
  const [open, setOpen] = useState(false)
  const [progress, setProgress] = useState(0)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let raf = 0
    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        setProgress(scrollProgress())
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      if (raf) cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    lockScroll(true)
    const focusTimer = window.setTimeout(() => closeButtonRef.current?.focus(), 60)

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setOpen(false)
        window.setTimeout(() => menuButtonRef.current?.focus(), 50)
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
    }
  }, [open])

  const closeMenu = useCallback((returnFocus = true) => {
    setOpen(false)
    if (returnFocus) window.setTimeout(() => menuButtonRef.current?.focus(), 40)
  }, [])

  const go = useCallback(
    (event: ReactMouseEvent<HTMLAnchorElement>, id: SectionId) => {
      event.preventDefault()
      if (open) {
        setOpen(false)
        window.setTimeout(() => scrollToId(id), 90)
      } else {
        scrollToId(id)
      }
    },
    [open],
  )

  const activeNav = NAV_ITEMS.find((item) => item.id === active)

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-[70] transition-[background-color,border-color,backdrop-filter] duration-500',
          scrolled || open ? 'border-b border-ivory/10 bg-obsidian/90 backdrop-blur-md' : 'border-b border-transparent bg-transparent',
        )}
      >
        <div className="relative flex h-[64px] items-center justify-between px-5 md:h-[72px] md:px-8 xl:px-10">
          <a
            href="#home"
            onClick={(event) => go(event, 'home')}
            className="shrink-0"
            aria-label="Lamborghini — The Art of Aggression, back to top"
          >
            <Wordmark />
          </a>

          <nav aria-label="Primary" className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 lg:flex">
            {NAV_ITEMS.map((item) => {
              const isActive = active === item.id
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(event) => go(event, item.id)}
                  aria-current={isActive ? 'location' : undefined}
                  className={cn(
                    'group relative px-3 py-2 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors duration-300 xl:px-4',
                    isActive ? 'text-ivory' : 'text-ivory/50 hover:text-ivory',
                  )}
                >
                  <span className="kicker mr-1.5 hidden text-[8px] text-giallo/80 xl:inline">{item.n}</span>
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-line"
                      className="absolute inset-x-3 -bottom-[1px] h-[2px] bg-giallo xl:inset-x-4"
                      transition={{ type: 'spring', stiffness: 500, damping: 42 }}
                    />
                  )}
                </a>
              )
            })}
          </nav>

          <div className="flex items-center gap-3 md:gap-5">
            <span className="kicker hidden items-center gap-2 text-[9px] text-ivory/40 xl:flex">
              <span className="inline-block h-1 w-1 rounded-full bg-giallo" />
              Independent concept
            </span>
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setOpen(true)}
              className="kicker flex items-center gap-2.5 border border-ivory/20 px-3 py-2 text-ivory transition-colors hover:border-giallo hover:text-giallo lg:hidden"
              aria-label="Open exhibition index"
              aria-expanded={open}
              aria-controls="mobile-index"
            >
              <span className="text-giallo">{activeNav?.n ?? '00'}</span>
              Index
              <span className="flex w-4 flex-col gap-[3px]" aria-hidden>
                <span className="block h-px w-4 bg-current" />
                <span className="ml-auto block h-px w-2.5 bg-current" />
              </span>
            </button>
          </div>

          <div aria-hidden className="absolute inset-x-0 bottom-0 h-px origin-left bg-giallo" style={{ transform: `scaleX(${progress})` }} />
        </div>
      </header>

      {/* Mobile / tablet index */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="mobile-index"
            id="mobile-index"
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="Exhibition index"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-[95] flex flex-col overflow-y-auto bg-obsidian lg:hidden"
          >
            <div aria-hidden className="pointer-events-none absolute inset-0 column-grid-4 opacity-60" />
            <div className="relative flex items-center justify-between px-5 pb-4 pt-5 md:px-8">
              <span className="kicker text-ivory/55">Index — The Art of Aggression</span>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => closeMenu()}
                className="kicker flex items-center gap-2 border border-giallo/60 px-3 py-2 text-giallo"
                aria-label="Close exhibition index"
              >
                Close <X size={14} strokeWidth={1.5} aria-hidden />
              </button>
            </div>

            <nav aria-label="Exhibition chapters" className="relative flex flex-1 flex-col justify-center px-5 py-6 md:px-8">
              <ol className="border-t border-ivory/12">
                {NAV_ITEMS.map((item, i) => {
                  const isActive = active === item.id
                  return (
                    <motion.li
                      key={item.id}
                      initial={{ opacity: 0, y: 26 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.16 + i * 0.05, duration: 0.5, ease: [0.2, 0.7, 0.1, 1] }}
                      className="border-b border-ivory/12"
                    >
                      <a
                        href={`#${item.id}`}
                        onClick={(event) => go(event, item.id)}
                        className="group flex items-baseline gap-4 py-3.5 md:gap-6 md:py-4"
                        aria-current={isActive ? 'location' : undefined}
                      >
                        <span className={cn('kicker w-6 shrink-0 text-[10px]', isActive ? 'text-giallo' : 'text-ivory/35')}>{item.n}</span>
                        <span className="flex flex-1 items-baseline justify-between gap-4">
                          <span className={cn('display text-[13.5vw] leading-[0.86] md:text-[8.5vw]', isActive ? 'text-ivory' : 'type-outline')}>{item.label}</span>
                          <span className="kicker hidden text-right text-[9px] text-ivory/40 sm:block">{item.short}</span>
                        </span>
                      </a>
                    </motion.li>
                  )
                })}
              </ol>
            </nav>

            <div className="relative flex flex-col gap-2 px-5 pb-7 pt-2 md:flex-row md:items-end md:justify-between md:px-8">
              <p className="kicker max-w-[44ch] text-[9px] leading-relaxed text-ivory/40">
                Independent automotive design concept. Not affiliated with Automobili Lamborghini S.p.A.
              </p>
              <p className="kicker text-[9px] leading-relaxed text-ivory/35">
                {SITE.location.split(' — ')[0]}
                <span className="block">{SITE.location.split(' — ')[1]}</span>
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating return-to-top */}
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Back to top"
        className={cn(
          'fixed bottom-5 right-5 z-[65] hidden h-11 w-11 items-center justify-center border border-ivory/20 bg-obsidian/85 text-ivory backdrop-blur-sm transition-all duration-500 hover:border-giallo hover:bg-giallo hover:text-obsidian xl:flex',
          scrolled && !open ? 'pointer-events-auto translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0',
        )}
      >
        <ArrowUp size={17} strokeWidth={1.6} aria-hidden />
      </button>
    </>
  )
}
