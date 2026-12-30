import { useEffect, useState } from 'react'
import AeroCuts from './components/AeroCuts'
import Footer from './components/Footer'
import Ignition from './components/Ignition'
import Navigation from './components/Navigation'
import SourcesDialog from './components/SourcesDialog'
import { INTRO_SESSION_KEY, INTRO_STORAGE_KEY, SECTION_IDS, type SectionId } from './config/site'
import { useSmoothScroll } from './hooks/useSmoothScroll'
import Cockpit from './sections/Cockpit'
import Configurator from './sections/Configurator'
import Engineering from './sections/Engineering'
import Finale from './sections/Finale'
import Heritage from './sections/Heritage'
import Hero from './sections/Hero'
import Models from './sections/Models'
import { refreshScroll, scrollToId } from './utils/scroll'

function shouldPlayIgnition(): boolean {
  if (typeof window === 'undefined') return false
  const params = new URLSearchParams(window.location.search)
  if (params.has('skipintro')) return false
  if (window.location.hash) return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try {
    if (sessionStorage.getItem(INTRO_SESSION_KEY)) return false
    if (localStorage.getItem(INTRO_STORAGE_KEY)) return false
  } catch {
    /* storage is optional */
  }
  return true
}

export default function App() {
  const [initial] = useState(() => ({ play: shouldPlayIgnition() }))
  const [showIntro, setShowIntro] = useState(initial.play)
  const [sourcesOpen, setSourcesOpen] = useState(false)
  useSmoothScroll()

  // Deep links: skip the intro, jump to the chapter and refresh pinned triggers.
  useEffect(() => {
    if (!window.location.hash) return
    const id = window.location.hash.slice(1)
    if (!SECTION_IDS.includes(id as SectionId)) return
    const first = window.setTimeout(() => scrollToId(id, { immediate: true }), 140)
    const second = window.setTimeout(() => {
      refreshScroll()
      scrollToId(id, { immediate: true })
    }, 700)
    return () => {
      window.clearTimeout(first)
      window.clearTimeout(second)
    }
  }, [])

  return (
    <div className="grain relative min-h-screen overflow-x-clip bg-obsidian text-ivory">
      <div inert={showIntro || undefined}>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Navigation />
        <AeroCuts />
        <main id="main">
          <Hero ready={!showIntro} />
          <Models />
          <Engineering />
          <Cockpit />
          <Heritage />
          <Configurator />
          <Finale />
        </main>
        <Footer onOpenSources={() => setSourcesOpen(true)} />
        <SourcesDialog open={sourcesOpen} onClose={() => setSourcesOpen(false)} />
      </div>
      {showIntro && <Ignition onFinish={() => setShowIntro(false)} />}
    </div>
  )
}
