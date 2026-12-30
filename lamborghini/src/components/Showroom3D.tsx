import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Info, LoaderCircle, Maximize2, Minimize2, Minus, Move, Play, Plus, RotateCcw } from 'lucide-react'
import { SKETCHFAB_MODEL } from '../config/site'
import { CALIPERS, INTERIORS, PAINTS, WHEELS } from '../data/configurator'
import { REVUELTO_CAMERA } from '../data/vehicles'
import type { ImageName } from '../data/images'
import { useInView } from '../hooks/useInView'
import { prefersReducedMotion } from '../animations/gsap'
import { hexToLinearRgb } from '../utils/color'
import { cn } from '../utils/cn'
import { lockScroll } from '../utils/scroll'
import { supportsWebGL } from '../utils/webgl'
import SmartImage from './SmartImage'

/* ─────────────────────────  Sketchfab Viewer API types  ───────────────────────── */

type SketchfabChannel = { color?: number[]; enable?: boolean; factor?: number; [key: string]: unknown }
type SketchfabMaterial = { name: string; channels: Record<string, SketchfabChannel>; [key: string]: unknown }
type SketchfabCamera = { position: number[]; target: number[] }

type SketchfabApi = {
  start: () => void
  stop: (callback?: () => void) => void
  addEventListener: (event: string, callback: (payload?: unknown) => void) => void
  getCameraLookAt: (callback: (error: unknown, camera: SketchfabCamera) => void) => void
  setCameraLookAt: (position: number[], target: number[], duration?: number, callback?: () => void) => void
  setCameraEasing: (easing: string) => void
  getMaterialList: (callback: (error: unknown, materials: SketchfabMaterial[]) => void) => void
  setMaterial: (material: SketchfabMaterial, callback?: () => void) => void
  setBackground?: (options: { color?: number[]; transparent?: boolean; uid?: string }, callback?: () => void) => void
}

type SketchfabClient = {
  init: (
    uid: string,
    options: {
      success: (api: SketchfabApi) => void
      error: (error: unknown) => void
      [key: string]: unknown
    },
  ) => void
}

declare global {
  interface Window {
    Sketchfab?: new (version: string, iframe: HTMLIFrameElement) => SketchfabClient
  }
}

/* ─────────────────────────  Constants  ───────────────────────── */

const VIEWER_VERSION = '1.12.1'

/** Resting camera reported by the viewer after load. Rotation happens around the Z axis. */
const FALLBACK_CAMERA: SketchfabCamera = {
  position: [1.8397129953714888, -3.1893355728786705, 0.15885129685224952],
  target: [-0.37132024689098125, -0.23941562722957163, -1.020037550418515],
}

const PRESET_META: Record<string, { zoom: number; hint: string }> = {
  front: { zoom: 1.04, hint: 'Front three-quarter' },
  side: { zoom: 1.44, hint: 'Profile' },
  rear: { zoom: 1.34, hint: 'Rear three-quarter' },
  wheel: { zoom: 0.46, hint: 'Rear wheel and caliper' },
  detail: { zoom: 0.82, hint: 'Front lighting detail' },
}

const FALLBACK_VIEWS: { image: ImageName; label: string; position: string; alt: string }[] = [
  {
    image: 'revuelto-stage',
    label: '01 — Rear architecture',
    position: '50% 55%',
    alt: 'Rear three-quarter view of the Lamborghini Revuelto with its engine bay and hexagonal exhausts exposed',
  },
  {
    image: 'revuelto-yellow',
    label: '02 — Upward doors',
    position: '50% 50%',
    alt: 'Yellow Lamborghini Revuelto displayed with both doors raised',
  },
  {
    image: 'hero-revuelto',
    label: '03 — Front three-quarter',
    position: '50% 78%',
    alt: 'Lamborghini Revuelto Opera Unica lit against a dark exhibition wall',
  },
]

let scriptPromise: Promise<void> | null = null

function loadViewerScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'))
  if (window.Sketchfab) return Promise.resolve()
  if (scriptPromise) return scriptPromise
  scriptPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SKETCHFAB_MODEL.apiScript
    script.async = true
    script.onload = () => (window.Sketchfab ? resolve() : reject(new Error('Sketchfab API did not register')))
    script.onerror = () => {
      scriptPromise = null
      reject(new Error('Sketchfab script could not be loaded'))
    }
    document.head.appendChild(script)
  })
  return scriptPromise
}

type TargetOffset = readonly [number, number, number]

function cameraFor(
  angleDeg: number,
  zoom: number,
  base: SketchfabCamera,
  offset: TargetOffset = [0, 0, 0],
): { position: number[]; target: number[] } {
  const target = [base.target[0] + offset[0], base.target[1] + offset[1], base.target[2] + offset[2]]
  const [vx, vy, vz] = [base.position[0] - base.target[0], base.position[1] - base.target[1], base.position[2] - base.target[2]]
  const a = (angleDeg * Math.PI) / 180
  const x = (vx * Math.cos(a) - vy * Math.sin(a)) * zoom
  const y = (vx * Math.sin(a) + vy * Math.cos(a)) * zoom
  const z = vz * zoom
  return { position: [target[0] + x, target[1] + y, target[2] + z], target }
}

/* ─────────────────────────  Photographic fallback  ───────────────────────── */

function FallbackGallery({ notice, onRetry }: { notice: string; onRetry?: () => void }) {
  const [view, setView] = useState(0)
  const active = FALLBACK_VIEWS[view]
  return (
    <div className="absolute inset-0 z-20 flex flex-col bg-[#0b0c0d]">
      <div className="relative min-h-0 flex-1 overflow-hidden" style={{ clipPath: 'polygon(0 0, 100% 0, 100% 92%, 94% 100%, 0 100%)' }}>
        <AnimatePresence initial={false}>
          <motion.div
            key={active.image}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: [0.2, 0.7, 0.1, 1] }}
            className="absolute inset-0"
          >
            <SmartImage
              name={active.image}
              alt={active.alt}
              sizes="(min-width: 1024px) 62vw, 100vw"
              className="h-full w-full object-cover"
              style={{ objectPosition: active.position }}
            />
          </motion.div>
        </AnimatePresence>
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,8,0.35),transparent_30%,transparent_64%,rgba(8,8,8,0.85))]" />
        <span className="kicker absolute left-4 top-4 border border-ivory/20 bg-obsidian/70 px-2.5 py-1.5 text-[9px] text-ivory/75 backdrop-blur-sm">
          Photographic fallback · {active.label}
        </span>
      </div>
      <div className="flex shrink-0 flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="kicker max-w-[52ch] text-[9px] leading-relaxed text-ivory/55">{notice}</p>
        <div className="flex flex-wrap items-center gap-2">
          {FALLBACK_VIEWS.map((item, i) => (
            <button
              key={item.image}
              type="button"
              onClick={() => setView(i)}
              aria-pressed={view === i}
              className={cn(
                'kicker min-h-10 border px-3 py-2 text-[9px] transition-colors',
                view === i ? 'border-giallo bg-giallo text-obsidian' : 'border-ivory/20 text-ivory/70 hover:border-ivory/50 hover:text-ivory',
              )}
            >
              {String(i + 1).padStart(2, '0')}
            </button>
          ))}
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="kicker min-h-10 border border-ivory/20 px-3 py-2 text-[9px] text-ivory/70 transition-colors hover:border-giallo hover:text-giallo"
            >
              Try 3D again
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

/* ─────────────────────────  Finish group  ───────────────────────── */

type SwatchOption = { id: string; name: string; swatch: string; note: string }

function FinishGroup({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: SwatchOption[]
  value: string
  onChange: (id: string) => void
}) {
  const active = options.find((o) => o.id === value) ?? options[0]
  return (
    <fieldset className="min-w-0 border-t border-ivory/12 pt-4">
      <legend className="sr-only">{label}</legend>
      <div className="flex items-baseline justify-between gap-3">
        <span className="kicker text-[9px] text-ivory/45">{label}</span>
        <span className="kicker text-[9px] text-giallo">{active.name}</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={`${label} options`}>
        {options.map((option) => {
          const selected = option.id === value
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onChange(option.id)}
              aria-pressed={selected}
              aria-label={`${option.name} — ${option.note}`}
              title={`${option.name} — ${option.note}`}
              className={cn(
                'relative h-10 w-10 border p-[3px] transition-[border-color,transform] duration-200 hover:-translate-y-0.5',
                selected ? 'border-giallo' : 'border-ivory/15 hover:border-ivory/45',
              )}
            >
              <span className="block h-full w-full" style={{ background: option.swatch }} />
              {selected && <span aria-hidden className="absolute -right-px -top-px h-2.5 w-2.5 bg-giallo" />}
            </button>
          )
        })}
      </div>
      <p className="mt-2.5 hidden text-[12px] leading-relaxed text-ivory/45 xl:block">{active.note}</p>
    </fieldset>
  )
}

/* ─────────────────────────  Showroom 3D  ───────────────────────── */

type Status = 'idle' | 'loading' | 'ready' | 'error'

export default function Showroom3D() {
  const [stageRef, inView] = useInView<HTMLDivElement>({ threshold: 0.04 })
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const apiRef = useRef<SketchfabApi | null>(null)
  const baseCamRef = useRef<SketchfabCamera>(FALLBACK_CAMERA)
  const matsRef = useRef<SketchfabMaterial[]>([])
  const timersRef = useRef<number[]>([])
  const presetRef = useRef<{ angle: number; zoom: number; offset?: TargetOffset }>({ angle: 0, zoom: 1 })
  const pausedRef = useRef(false)
  const disposedRef = useRef(false)

  const [status, setStatus] = useState<Status>('idle')
  const [progress, setProgress] = useState<number | null>(null)
  const [matsReady, setMatsReady] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [webglOk, setWebglOk] = useState<boolean | null>(null)
  const [activePreset, setActivePreset] = useState<string>('front')
  const [zoomLevel, setZoomLevel] = useState(1)
  const [nativeFs, setNativeFs] = useState(false)
  const [fallbackFs, setFallbackFs] = useState(false)

  const [paintId, setPaintId] = useState('giallo')
  const [wheelId, setWheelId] = useState('diamond')
  const [caliperId, setCaliperId] = useState('giallo')
  const [interiorId, setInteriorId] = useState('nero')

  const isFullscreen = nativeFs || fallbackFs
  const paintName = PAINTS.find((p) => p.id === paintId)?.name ?? 'Giallo Inti'

  // WebGL capability is checked on the client only.
  useEffect(() => {
    setWebglOk(supportsWebGL())
  }, [])

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id))
    timersRef.current = []
  }, [])

  useEffect(() => {
    disposedRef.current = false
    return () => {
      disposedRef.current = true
      clearTimers()
    }
  }, [clearTimers])

  /* — Material application — */

  const applyMaterial = useCallback((name: string, color: number[] | null) => {
    const api = apiRef.current
    if (!api || !color) return
    const material = matsRef.current.find((m) => m.name === name)
    if (!material?.channels) return
    const albedo = material.channels.AlbedoPBR
    const diffuse = material.channels.DiffuseColor
    if (albedo) {
      albedo.color = [...color]
      albedo.enable = true
      albedo.factor = 1
    }
    if (diffuse) {
      diffuse.color = [...color]
      diffuse.enable = true
      diffuse.factor = 1
    }
    if (!albedo && !diffuse) return
    api.setMaterial(material, () => undefined)
  }, [])

  useEffect(() => {
    if (status !== 'ready' || !matsReady) return
    const paint = PAINTS.find((p) => p.id === paintId) ?? PAINTS[1]
    const wheel = WHEELS.find((w) => w.id === wheelId) ?? WHEELS[0]
    const caliper = CALIPERS.find((c) => c.id === caliperId) ?? CALIPERS[0]
    const interior = INTERIORS.find((i) => i.id === interiorId) ?? INTERIORS[0]
    applyMaterial('Body', hexToLinearRgb(paint.swatch))
    applyMaterial('Rim', wheel.materialColor)
    applyMaterial('Caliper', caliper.materialColor)
    applyMaterial('Interior_color', interior.materialColor)
  }, [status, matsReady, paintId, wheelId, caliperId, interiorId, applyMaterial])

  /* — Camera — */

  const moveCamera = useCallback((angle: number, zoom: number, duration = 0.9, presetId?: string, offset?: TargetOffset) => {
    const api = apiRef.current
    if (!api) return
    const next = cameraFor(angle, zoom, baseCamRef.current, offset)
    const reduced = prefersReducedMotion()
    api.setCameraLookAt(next.position, next.target, reduced ? 0.01 : duration)
    presetRef.current = { angle, zoom, offset }
    setZoomLevel(zoom)
    if (presetId) setActivePreset(presetId)
  }, [])

  const goToPreset = useCallback(
    (id: string) => {
      const preset = REVUELTO_CAMERA.presets.find((p) => p.id === id)
      if (!preset) return
      const meta = PRESET_META[id] ?? { zoom: 1, hint: '' }
      moveCamera(preset.angle, meta.zoom, 0.95, id, 'offset' in preset ? preset.offset : undefined)
    },
    [moveCamera],
  )

  const nudgeZoom = useCallback(
    (delta: number) => {
      const { angle, zoom, offset } = presetRef.current
      const next = Math.min(1.45, Math.max(0.34, Math.round((zoom + delta) * 100) / 100))
      if (next === zoom) return
      moveCamera(angle, next, 0.45, undefined, offset)
    },
    [moveCamera],
  )

  const resetCamera = useCallback(() => {
    moveCamera(0, 1, 0.8, 'front')
  }, [moveCamera])

  /* — Viewer lifecycle — */

  const failViewer = useCallback(
    (message: string) => {
      if (disposedRef.current) return
      clearTimers()
      setStatus('error')
      setProgress(null)
      console.warn('[Showroom3D]', message)
    },
    [clearTimers],
  )

  const startViewer = useCallback(async () => {
    if (status === 'loading' || status === 'ready') return
    if (!supportsWebGL()) {
      setWebglOk(false)
      return
    }
    clearTimers()
    matsRef.current = []
    setMatsReady(false)
    setProgress(null)
    setStatus('loading')
    setAttempt((n) => n + 1)

    try {
      await loadViewerScript()
    } catch {
      failViewer('The 3D viewer script could not be loaded.')
      return
    }

    // Wait for the iframe of this attempt to mount.
    let iframe = iframeRef.current
    for (let frame = 0; frame < 30 && !iframe; frame += 1) {
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
      iframe = iframeRef.current
    }
    const SketchfabCtor = window.Sketchfab
    if (!iframe || !SketchfabCtor) {
      failViewer('The 3D viewer could not be initialised.')
      return
    }

    const timeout = window.setTimeout(() => failViewer('The 3D viewer took too long to respond.'), 32000)
    timersRef.current.push(timeout)

    let settled = false
    const markReady = (api: SketchfabApi) => {
      if (settled || disposedRef.current) return
      settled = true
      window.clearTimeout(timeout)
      setProgress(1)
      setStatus('ready')
      setActivePreset('front')
      baseCamRef.current = FALLBACK_CAMERA
      presetRef.current = { angle: 0, zoom: 1 }
      try {
        // Deep gallery background; the viewer ignores this on plans that do not support it.
        api.setBackground?.({ color: [0.03, 0.035, 0.04] }, () => undefined)
      } catch {
        /* background colour is optional */
      }
      api.start()
      setAssignedMaterials(api)
    }

    const setAssignedMaterials = (api: SketchfabApi) => {
      let tries = 0
      const poll = () => {
        if (disposedRef.current) return
        try {
          api.getMaterialList((error, materials) => {
            if (disposedRef.current) return
            if (!error && Array.isArray(materials) && materials.length > 0) {
              matsRef.current = materials
              setMatsReady(true)
              return
            }
            tries += 1
            if (tries < 48) timersRef.current.push(window.setTimeout(poll, 500))
          })
        } catch {
          tries += 1
          if (tries < 48) timersRef.current.push(window.setTimeout(poll, 500))
        }
      }
      timersRef.current.push(window.setTimeout(poll, 350))
    }

    const client = new SketchfabCtor(VIEWER_VERSION, iframe)
    client.init(SKETCHFAB_MODEL.uid, {
      autostart: 1,
      autospin: 0,
      camera: 0,
      scrollwheel: 0,
      ui_theme: 'dark',
      ui_controls: 1,
      ui_general_controls: 0,
      ui_help: 0,
      ui_hint: 0,
      ui_settings: 0,
      ui_infos: 0,
      ui_stop: 0,
      ui_fullscreen: 0,
      ui_annotations: 0,
      ui_inspector: 0,
      ui_fadeout: 0,
      success: (api) => {
        if (disposedRef.current) return
        apiRef.current = api
        pausedRef.current = false
        try {
          api.setCameraEasing('easeInOutCubic')
        } catch {
          /* optional easing */
        }
        api.addEventListener('modelLoadProgress', (payload) => {
          if (disposedRef.current) return
          const value = typeof payload === 'object' && payload !== null ? (payload as { progress?: number }).progress : undefined
          if (typeof value === 'number' && Number.isFinite(value)) setProgress(Math.min(1, Math.max(0, value)))
        })
        api.addEventListener('viewerready', () => {
          markReady(api)
        })
        // Some viewer versions only emit modelLoadProgress at 100%.
        api.addEventListener('modelLoadProgress', (payload) => {
          const value = typeof payload === 'object' && payload !== null ? (payload as { progress?: number }).progress : undefined
          if (typeof value === 'number' && value >= 0.995) markReady(api)
        })
        // Fallback: if viewerready never fires but the model is loaded after a delay.
        timersRef.current.push(
          window.setTimeout(() => {
            if (!settled && !disposedRef.current) {
              api.getCameraLookAt((error, camera) => {
                if (!error && camera?.position?.length === 3 && camera?.target?.length === 3) markReady(api)
              })
            }
          }, 9000),
        )
      },
      error: (error) => {
        failViewer(`Sketchfab error: ${String(error)}`)
      },
    })
  }, [clearTimers, failViewer, status])

  // Retry after an error or after WebGL check resolves.
  const retry = useCallback(() => {
    apiRef.current = null
    pausedRef.current = false
    setStatus('idle')
    // Let React unmount the failed iframe before asking for a fresh viewer.
    window.setTimeout(() => void startViewer(), 60)
  }, [startViewer])

  /* — Offscreen rendering suspension — */

  useEffect(() => {
    if (status !== 'ready') return
    const api = apiRef.current
    if (!api) return
    try {
      if (!inView && !pausedRef.current) {
        pausedRef.current = true
        api.stop(() => undefined)
      } else if (inView && pausedRef.current) {
        pausedRef.current = false
        api.start()
      }
    } catch {
      /* pause/resume is an optimisation only */
    }
  }, [inView, status])

  /* — Fullscreen — */

  useEffect(() => {
    const onChange = () => {
      const stage = stageRef.current
      const isMine = !!stage && document.fullscreenElement === stage
      setNativeFs(isMine)
    }
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [stageRef])

  useEffect(() => {
    if (!fallbackFs) return
    lockScroll(true)
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setFallbackFs(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      lockScroll(false)
    }
  }, [fallbackFs])

  const toggleFullscreen = useCallback(async () => {
    if (nativeFs) {
      try {
        await document.exitFullscreen()
      } catch {
        setNativeFs(false)
      }
      return
    }
    if (fallbackFs) {
      setFallbackFs(false)
      return
    }
    const stage = stageRef.current
    if (!stage) return
    try {
      if (stage.requestFullscreen) {
        await stage.requestFullscreen()
        return
      }
    } catch {
      /* fall through to in-page fullscreen */
    }
    setFallbackFs(true)
  }, [fallbackFs, nativeFs, stageRef])

  const ready = status === 'ready'
  const showFallback = webglOk === false || status === 'error'
  const cameraMeta = PRESET_META[activePreset] ?? PRESET_META.front

  return (
    <div id="showroom" className="relative border-t border-ivory/10 bg-[#0a0b0c]">
      <div aria-hidden className="pointer-events-none absolute inset-0 blueprint opacity-50" />
      <div className="relative grid gap-10 px-5 py-20 md:px-8 md:py-24 lg:grid-cols-[minmax(0,0.36fr)_minmax(0,1fr)] lg:gap-14 lg:px-[5vw] lg:py-28">
        {/* Editorial column */}
        <div className="flex flex-col">
          <div className="kicker flex items-center gap-3 text-giallo">
            <span className="inline-block h-1.5 w-1.5 rotate-45 bg-giallo" />
            Interactive 3D showroom
          </div>
          <h2 className="display mt-5 text-[17vw] leading-[0.82] text-ivory sm:text-[12vw] lg:text-[5.6vw]">
            Walk
            <br />
            <span className="type-outline">around</span>
            <br />
            the machine.
          </h2>
          <p className="mt-6 max-w-[42ch] text-[15px] leading-[1.65] text-ivory/65">
            A real-time WebGL room built around a community-licensed Revuelto model. Orbit the body, move through five camera compositions, zoom into the
            rear wheel and recolour the paint, rims, calipers and cabin accents.
          </p>

          <dl className="mt-8 grid grid-cols-3 border-t border-ivory/12">
            {[
              ['360°', 'Drag to orbit'],
              ['5', 'Camera presets'],
              ['4', 'Material groups'],
            ].map(([value, label]) => (
              <div key={label} className="border-r border-ivory/10 py-3 pr-3 last:border-r-0">
                <dd className="display text-[28px] font-extrabold text-ivory">{value}</dd>
                <dt className="kicker mt-1 text-[8px] leading-snug text-ivory/45">{label}</dt>
              </div>
            ))}
          </dl>

          <div className="mt-8 border-t border-ivory/12 pt-5">
            <p className="kicker text-[9px] leading-relaxed text-ivory/45">
              3D model —{' '}
              <a
                href={SKETCHFAB_MODEL.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ivory/75 underline decoration-ivory/25 underline-offset-4 transition-colors hover:text-giallo"
              >
                {SKETCHFAB_MODEL.title}
              </a>{' '}
              by{' '}
              <a
                href={SKETCHFAB_MODEL.authorUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ivory/75 underline decoration-ivory/25 underline-offset-4 transition-colors hover:text-giallo"
              >
                {SKETCHFAB_MODEL.author}
              </a>
              , licensed{' '}
              <a
                href={SKETCHFAB_MODEL.licenseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ivory/75 underline decoration-ivory/25 underline-offset-4 transition-colors hover:text-giallo"
              >
                {SKETCHFAB_MODEL.license}
              </a>
              . Viewer: Sketchfab. Community model, not an official Lamborghini asset.
            </p>
            <p className="mt-3 flex items-start gap-2 text-[12px] leading-relaxed text-ivory/45">
              <Info size={14} strokeWidth={1.4} className="mt-0.5 shrink-0 text-giallo/80" aria-hidden />
              The 3D room loads only when you ask for it, stops rendering when scrolled out of view, and falls back to photography if WebGL is unavailable.
            </p>
          </div>
        </div>

        {/* Stage + finishes */}
        <div className="min-w-0">
          <div
            ref={stageRef}
            role="region"
            aria-label="Interactive 3D showroom for the Lamborghini Revuelto"
            className={cn(
              'relative isolate overflow-hidden border border-ivory/12 bg-[#0d0e10]',
              isFullscreen
                ? 'fixed inset-0 z-[115] h-[100dvh] w-screen border-0'
                : 'h-[64svh] min-h-[460px] sm:h-[62svh] lg:h-[78svh] lg:min-h-[600px] lg:max-h-[860px]',
            )}
            style={{
              background:
                'radial-gradient(ellipse at 50% 42%, #1d1f22 0%, #101113 46%, #080808 100%)',
            }}
          >
            {/* Corner marks */}
            <div aria-hidden className="pointer-events-none absolute inset-0 z-10">
              <span className="absolute left-4 top-4 h-3 w-3 border-l border-t border-ivory/30" />
              <span className="absolute right-4 top-4 h-3 w-3 border-r border-t border-ivory/30" />
              <span className="absolute bottom-4 left-4 h-3 w-3 border-b border-l border-ivory/30" />
              <span className="absolute bottom-4 right-4 h-3 w-3 border-b border-r border-ivory/30" />
            </div>

            {/* Live iframe — mounted only after request */}
            {status !== 'idle' && status !== 'error' && (
              <iframe
                key={attempt}
                ref={iframeRef}
                title="Interactive 3D model of the Lamborghini Revuelto by ALIEEEN on Sketchfab"
                allow="autoplay; fullscreen; xr-spatial-tracking"
                className={cn(
                  'absolute inset-0 z-10 h-full w-full border-0 transition-opacity duration-700',
                  ready ? 'opacity-100' : 'pointer-events-none opacity-0',
                )}
              />
            )}

            {/* Idle poster is inside the live region only when ready. */}

            {/* Solid stage header: consistent chrome over every viewer state and covers the embed's own title card */}
            {!showFallback && (
              <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-4 border-b border-ivory/10 bg-[#0b0c0d] px-4 py-3 sm:px-6">
                <div>
                  <div className="kicker flex items-center gap-2 text-[8.5px] text-ivory/65">
                    <span className={cn('inline-block h-1.5 w-1.5 rotate-45', ready ? 'bg-giallo' : 'bg-ivory/35')} />
                    {ready ? 'Revuelto · Live 3D' : status === 'loading' ? 'Revuelto · Preparing room' : 'Revuelto · Sala 01'}
                  </div>
                  <div className="display mt-1 text-[22px] leading-none text-ivory sm:text-[25px]">{paintName}, in the round.</div>
                </div>
                <span className="kicker hidden text-right text-[8px] leading-relaxed text-ivory/40 sm:block">
                  LB744
                  <br />
                  WebGL · Sketchfab
                </span>
              </div>
            )}

            {/* Idle / unsupported / error poster */}
            {!ready && (
              <AnimatePresence mode="wait" initial={false}>
                {showFallback ? (
                  <motion.div
                    key="fallback"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35 }}
                    className="absolute inset-0 z-20"
                  >
                    <FallbackGallery
                      notice={
                        status === 'error'
                          ? 'The live 3D viewer could not start (network or WebGL error). The photographic gallery shows the same Revuelto from three angles.'
                          : 'WebGL is not available on this device. The photographic gallery shows the Revuelto from three angles.'
                      }
                      onRetry={status === 'error' && webglOk !== false ? retry : undefined}
                    />
                  </motion.div>
                ) : status === 'loading' ? (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0c0d0f] px-6 text-center"
                    role="status"
                    aria-live="polite"
                  >
                    <SmartImage
                      name="revuelto-stage"
                      alt=""
                      sizes="(min-width: 1024px) 62vw, 100vw"
                      className="absolute inset-0 h-full w-full object-cover opacity-20 blur-[2px]"
                      style={{ objectPosition: '50% 55%' }}
                    />
                    <div className="relative flex flex-col items-center">
                      <LoaderCircle size={30} strokeWidth={1.2} className="animate-spin text-giallo" aria-hidden />
                      <p className="kicker mt-5 text-[10px] text-ivory/80">Preparing the 3D room</p>
                      <p className="display mt-2 text-[34px] leading-none text-ivory">
                        {progress !== null ? `${Math.round(progress * 100)}%` : 'Loading'}
                      </p>
                      <div className="mt-4 h-px w-44 overflow-hidden bg-ivory/15">
                        <div
                          className="h-full bg-giallo transition-[width] duration-500"
                          style={{ width: progress !== null ? `${Math.max(4, Math.round(progress * 100))}%` : '38%' }}
                        />
                      </div>
                      <p className="kicker mt-4 max-w-[36ch] text-[8px] leading-relaxed text-ivory/40">
                        Sketchfab viewer · geometry, textures and lighting are streamed to this device
                      </p>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="poster"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.45 }}
                    className="absolute inset-0 z-20"
                  >
                    <SmartImage
                      name="revuelto-stage"
                      alt="Rear three-quarter view of the Lamborghini Revuelto, engine bay visible, ready for the 3D showroom"
                      sizes="(min-width: 1024px) 62vw, 100vw"
                      className="h-full w-full object-cover"
                      style={{ objectPosition: '50% 62%' }}
                    />
                    <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,8,0.55)_0%,transparent_28%,transparent_52%,rgba(8,8,8,0.9)_100%)]" />
                    <div className="absolute inset-x-4 bottom-4 z-10 flex flex-col gap-4 sm:inset-x-6 sm:bottom-6 md:flex-row md:items-end md:justify-between">
                      <p className="kicker max-w-[36ch] text-[9px] leading-relaxed text-ivory/60">
                        Orbit · Zoom · Recolour
                        <span className="mt-1 block text-ivory/40">Real-time WebGL, loaded on request</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => void startViewer()}
                        disabled={webglOk === null}
                        className="group inline-flex min-h-12 items-center justify-center gap-3 self-start border border-giallo bg-giallo px-5 py-3 text-obsidian transition-colors hover:bg-ivory hover:border-ivory disabled:opacity-60 md:self-auto"
                      >
                        <Play size={15} strokeWidth={1.8} fill="currentColor" aria-hidden />
                        <span className="kicker text-[10px] font-medium">Launch 3D showroom</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            )}

            {/* Live controls */}
            {ready && (
              <>
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-36 bg-[linear-gradient(180deg,transparent,rgba(8,8,8,0.92))]" />
                <div className="absolute inset-x-3 bottom-3 z-30 flex flex-col gap-2.5 sm:inset-x-5 sm:bottom-5 sm:flex-row sm:items-end sm:justify-between">
                  <div className="flex flex-col gap-2">
                    <div
                      role="group"
                      aria-label="Camera presets"
                      className="no-scrollbar flex max-w-full items-stretch overflow-x-auto border border-ivory/15 bg-obsidian/80 backdrop-blur-sm"
                    >
                      {REVUELTO_CAMERA.presets.map((preset) => {
                        const active = activePreset === preset.id
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => goToPreset(preset.id)}
                            aria-pressed={active}
                            className={cn(
                              'kicker min-h-11 shrink-0 border-r border-ivory/12 px-3 py-2 text-[8.5px] transition-colors last:border-r-0 sm:text-[9px]',
                              active ? 'bg-giallo text-obsidian' : 'text-ivory/70 hover:bg-ivory/10 hover:text-ivory',
                            )}
                          >
                            {preset.label}
                          </button>
                        )
                      })}
                    </div>
                    <span className="kicker hidden items-center gap-2 text-[8px] text-ivory/45 sm:flex">
                      <Move size={12} strokeWidth={1.4} aria-hidden />
                      Drag to orbit · Pinch or + / − to zoom · {cameraMeta.hint}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-auto" role="group" aria-label="Camera tools">
                    <div className="flex items-stretch border border-ivory/15 bg-obsidian/80 backdrop-blur-sm">
                      <button
                        type="button"
                        onClick={() => nudgeZoom(0.12)}
                        aria-label="Zoom out"
                        className="flex h-11 w-11 items-center justify-center text-ivory/75 transition-colors hover:bg-ivory/10 hover:text-giallo"
                      >
                        <Minus size={15} strokeWidth={1.5} aria-hidden />
                      </button>
                      <button
                        type="button"
                        onClick={() => nudgeZoom(-0.12)}
                        aria-label="Zoom in"
                        className="flex h-11 w-11 items-center justify-center border-l border-ivory/12 text-ivory/75 transition-colors hover:bg-ivory/10 hover:text-giallo"
                      >
                        <Plus size={15} strokeWidth={1.5} aria-hidden />
                      </button>
                      <button
                        type="button"
                        onClick={resetCamera}
                        aria-label="Reset camera to front three-quarter view"
                        title="Reset camera"
                        className="flex h-11 w-11 items-center justify-center border-l border-ivory/12 text-ivory/75 transition-colors hover:bg-ivory/10 hover:text-giallo"
                      >
                        <RotateCcw size={14} strokeWidth={1.5} aria-hidden />
                      </button>
                      <button
                        type="button"
                        onClick={() => void toggleFullscreen()}
                        aria-label={isFullscreen ? 'Exit fullscreen exploration' : 'Enter fullscreen exploration'}
                        title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                        className="flex h-11 w-11 items-center justify-center border-l border-ivory/12 text-ivory/75 transition-colors hover:bg-ivory/10 hover:text-giallo"
                      >
                        {isFullscreen ? <Minimize2 size={14} strokeWidth={1.5} aria-hidden /> : <Maximize2 size={14} strokeWidth={1.5} aria-hidden />}
                      </button>
                    </div>
                    <span className="kicker hidden min-w-[52px] text-center text-[8px] text-ivory/40 md:inline-block">
                      {zoomLevel !== 1 ? `${Math.round(zoomLevel * 100)}%` : '100%'}
                    </span>
                  </div>
                </div>

                {/* Fullscreen exit hint */}
                {isFullscreen && (
                  <div className="pointer-events-none absolute right-5 top-5 z-30">
                    <span className="kicker border border-ivory/20 bg-obsidian/70 px-2.5 py-1.5 text-[8px] text-ivory/60 backdrop-blur-sm">Esc — exit fullscreen</span>
                  </div>
                )}
              </>
            )}

            {/* Loading progress line at the very bottom for assistive tech */}
            {status === 'loading' && (
              <div className="sr-only" role="status" aria-live="polite">
                Loading the 3D showroom{progress !== null ? `, ${Math.round(progress * 100)} percent` : ''}.
              </div>
            )}
          </div>

          {/* Finishes */}
          <div
            className={cn(
              'mt-5 border border-ivory/10 bg-obsidian/60 p-5 transition-opacity duration-500 sm:p-6',
              ready ? 'opacity-100' : 'pointer-events-none opacity-45',
            )}
            aria-hidden={!ready}
          >
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
              <div className="kicker flex items-center gap-2 text-[9px] text-ivory/55">
                <span className="inline-block h-1.5 w-1.5 rotate-45 bg-giallo" />
                Atelier finishes — live materials
              </div>
              <span className="kicker text-[8px] text-ivory/35">
                {ready ? 'Applied to the 3D model' : 'Launch the 3D room to enable finishes'}
              </span>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              <FinishGroup label="Exterior paint" options={PAINTS} value={paintId} onChange={setPaintId} />
              <FinishGroup label="Wheel finish" options={WHEELS} value={wheelId} onChange={setWheelId} />
              <FinishGroup label="Brake calipers" options={CALIPERS} value={caliperId} onChange={setCaliperId} />
              <FinishGroup label="Cabin accent" options={INTERIORS} value={interiorId} onChange={setInteriorId} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
