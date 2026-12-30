# The Art of Aggression

An immersive, single-page Lamborghini concept exhibition built as a six-chapter architectural experience. Independent automotive design concept — **not affiliated with, sponsored by, or endorsed by Automobili Lamborghini S.p.A.**

## Highlights

- **Ignition** — a ≈4.3 s cinematic arrival with a light slit, emerging Revuelto silhouette, staggered title and three slanted closing slabs. Shown once per visitor, skippable with Escape or the button, and suppressed under reduced-motion.
- **Hero** — Revuelto Opera Unica plate cut like bodywork and straddled by the headline; verified output ledger; parallax plate and light shaft on pointer devices.
- **Chapter 01 · Three Machines** — Revuelto, Temerario and Urus SE in three staged rooms with a wipe transition and full data sheets.
- **Chapter 02 · Anatomy of Power** — six engineering systems (powertrain, aerodynamics, chassis, carbon fibre, braking, hybrid) with a pinned scroll sequence on desktop and a stacked layout on smaller screens. The aerodynamics stage includes a lazy-loaded R3F form study with a low-drag / high-downforce flap toggle, auto-orbit on coarse pointers and a static fallback when WebGL is unavailable.
- **Revuelto Showroom** — click-to-launch Sketchfab 3D room (CC BY 4.0 community model) with five camera presets, zoom controls, limited orbit, live recolouring of body, rims, calipers and interior accent, fullscreen, and a photographic fallback gallery when WebGL or the network fails. The viewer starts only on request and stops rendering when scrolled out of view.
- **Chapter 03 · Inside the Machine** — sticky cinematic cockpit approach followed by an interactive survey: five hotspots on the desktop stage and a matching list/selector on touch layouts, each with a macro crop and cited specification.
- **Chapter 04 · An Unbroken Bloodline** — horizontal pinned gallery from 350 GT to Revuelto with index jump buttons on desktop; vertical editorial stack on mobile and reduced-motion. Photographs are graded per era.
- **Chapter 05 · The Atelier** — a conceptual configurator: seven paints, three wheel finishes, five caliper colours, five cabin accents and three camera views applied to genuine photographic Revuelto cut-outs. Hardware and cabin colour studies use real Lamborghini photographs and are labelled as visual simulations. No prices or factory options.
- **Beyond Ordinary** — sticky finale with masked photography and a call to discover the machines.
- **Aerodynamic cuts** — six scroll-scrubbed bodywork transitions between chapters on desktop (disabled for reduced-motion and touch layouts).
- **Sources & licensing** — in-app dialog listing every photograph, licence, model, technical reference and typeface. Full details are also in [`SOURCES.md`](SOURCES.md) and the generated [`public/assets/asset-manifest.json`](public/assets/asset-manifest.json).

## Stack

React 19 · TypeScript · Vite 8 · Tailwind CSS v4 · GSAP + ScrollTrigger · Lenis · Three.js · React Three Fiber · R3F Drei · Framer Motion · Lucide React. Fonts (Big Shoulders Display, Archivo, JetBrains Mono) are self-hosted through `@fontsource-variable` packages. No extra runtime dependencies are used.

## Run locally

```bash
npm install
npm run dev       # Vite dev server
npm run build     # tsc --noEmit && vite build → dist/
npm run preview   # preview the production build
```

Requires Node 20+ (the project toolchain is pinned in `.mise.toml`). The intro can be bypassed for development with `?skipintro=1`.

## Project structure

```
src/
  App.tsx                  Intro gating, deep-link handling, section composition
  config/site.ts           Navigation, storage keys, Sketchfab model, concept notice
  data/                    Images, vehicles, engineering, heritage, cockpit, configurator, credits
  animations/gsap.ts       GSAP + ScrollTrigger registration and reduced-motion helper
  hooks/                   Smooth scroll, active section, media query, in-view, reveal
  utils/                   Scroll locking, scroll-to helpers, WebGL detection, colour conversion
  components/              Ignition, Navigation, AeroCuts, Showroom3D, SmartImage, SourcesDialog, Footer, VisualErrorBoundary
  sections/                Hero, Models, Engineering, Cockpit, Heritage, Configurator, Finale
  three/                   Lazy R3F AeroStudy, static AeroFallback
  index.css                Tailwind v4 theme, fonts, base styles, custom utilities
public/
  assets/images/           120 optimised AVIF/WebP renditions of 26 image sets
  assets/asset-manifest.json
  og-cover.jpg, favicon.png
SOURCES.md                 Image, model, data and font credits
vercel.json                Vercel static build configuration
```

## Motion, accessibility and fallbacks

- `prefers-reduced-motion` disables the intro, pinned scroll sequences, aerodynamic cuts and GSAP scrub animations; content is shown as static stacked sections with the same information.
- WebGL failure or loss of context falls back to a photographic gallery in the showroom and a labelled static illustration for the aerodynamic form study.
- Landmarks (`header`, `nav`, `main`, `section`, `footer`), a single `h1`, skip-to-content link, labelled controls, `aria-pressed`/`aria-current` states and live regions for changing stages.
- The mobile index traps Tab focus, closes on Escape and returns focus to the Index button. The Sources dialog closes on Escape/backdrop and restores focus.
- Keyboard shortcuts: Escape closes the intro, mobile index and credits dialog.
- External links point to sources; the Sketchfab viewer runs in an isolated iframe with restricted `allow` attributes.

## Content integrity

- Performance figures and history are cited to official Lamborghini pages and press material listed in the app and in `SOURCES.md`.
- Photography is genuine Lamborghini imagery from Wikimedia Commons under CC0, CC BY or CC BY-SA licences. The 3D model is a community work used under CC BY 4.0. No renders are presented as photographs and no concept simulation is presented as a factory option.
- Where a photograph shows a different model than the Revuelto to illustrate shared technology (Miura chassis, Sesto Elemento forged carbon and wheel/brake hardware), the caption says so.

## Deploying to Vercel

The repository includes `vercel.json` (`framework: vite`, `npm run build`, output `dist`, SPA rewrite to `index.html`). Import the project into Vercel or run `vercel` from the project root; no environment variables are required.
