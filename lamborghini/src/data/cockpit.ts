export type HotspotLabelSide = 'top' | 'bottom' | 'left' | 'right'

export type CockpitHotspot = {
  id: string
  n: string
  name: string
  /** Position on the wide desktop stage, % of stage width/height */
  x: number
  y: number
  labelSide: HotspotLabelSide
  body: string
  spec: { value: string; label: string }
  detail: {
    image: 'cockpit-wide' | 'cockpit-dark'
    /** CSS background-size zoom for the macro crop */
    size: string
    /** CSS background-position anchor */
    position: string
  }
  sourceNote: string
}

export const COCKPIT_HOTSPOTS: CockpitHotspot[] = [
  {
    id: 'steering',
    n: '01',
    name: 'Steering wheel controls',
    x: 36,
    y: 18,
    labelSide: 'bottom',
    body:
      'Four rotors sit on the spokes. The left pair chooses the driving mode; the right pair blends the hybrid strategy. Together they unlock 13 combinations without moving a hand from the rim.',
    spec: { value: '13', label: 'drive-mode combinations' },
    detail: { image: 'cockpit-wide', size: '310%', position: '36% 18%' },
    sourceNote: 'Official Revuelto press release, 29 March 2023',
  },
  {
    id: 'driver-display',
    n: '02',
    name: 'Driver display',
    x: 37,
    y: 6.5,
    labelSide: 'right',
    body:
      'A 12.3-inch digital cockpit sits directly behind the wheel. Its layout changes with the mode, from calm city information to stripped-back circuit telemetry.',
    spec: { value: '12.3″', label: 'digital instrument cluster' },
    detail: { image: 'cockpit-wide', size: '280%', position: '36% 12%' },
    sourceNote: 'Official Revuelto press release, 29 March 2023',
  },
  {
    id: 'console',
    n: '03',
    name: 'Centre console',
    x: 47,
    y: 54,
    labelSide: 'right',
    body:
      'The transmission moved behind the V12, freeing the tunnel. A sculpted spine now carries the start button and controls beneath an 8.4-inch vertical touchscreen.',
    spec: { value: '8.4″', label: 'vertical touchscreen' },
    detail: { image: 'cockpit-wide', size: '270%', position: '48% 58%' },
    sourceNote: 'Official Revuelto press release, 29 March 2023',
  },
  {
    id: 'materials',
    n: '04',
    name: 'Seating and materials',
    x: 24,
    y: 82,
    labelSide: 'right',
    body:
      'Leather and technical microfibre are cut and stitched by hand in Sant’Agata. The Ad Personam programme opens the palette of hides, contrast stitching and alcantara to the first owner.',
    spec: { value: 'Ad Personam', label: 'personalisation programme' },
    detail: { image: 'cockpit-dark', size: '230%', position: '32% 74%' },
    sourceNote: 'Lamborghini Revuelto interior and Ad Personam',
  },
  {
    id: 'carbon',
    n: '05',
    name: 'Carbon-fibre details',
    x: 64,
    y: 31,
    labelSide: 'right',
    body:
      'A pronounced carbon-fibre profile frames the central air vents and drops toward the console. Exposed weave and forged composites connect the cabin to the structural monofuselage.',
    spec: { value: 'Carbon', label: 'monofuselage + forged composites' },
    detail: { image: 'cockpit-dark', size: '270%', position: '58% 36%' },
    sourceNote: 'Lamborghini Revuelto official model page',
  },
]
