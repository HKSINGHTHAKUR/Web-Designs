export type CutoutName = 'revuelto-cut-front' | 'revuelto-cut-lit' | 'revuelto-cut-rear'

export type CameraView = 'front' | 'lit' | 'rear'

export type ConfigCamera = {
  id: CameraView
  label: string
  image: CutoutName
  width: number
  height: number
  /** Base correction so every photographic base starts neutral */
  baseFilter: string
  /** Extra offset for the rear view's tail-lamp glow */
  lamps?: boolean
}

export const CONFIG_CAMERAS: ConfigCamera[] = [
  { id: 'front', label: 'Front 3/4', image: 'revuelto-cut-front', width: 1475, height: 1049, baseFilter: 'none' },
  { id: 'lit', label: 'Low lit front', image: 'revuelto-cut-lit', width: 1579, height: 738, baseFilter: 'hue-rotate(24deg) saturate(1.06)' },
  { id: 'rear', label: 'Rear 3/4', image: 'revuelto-cut-rear', width: 1756, height: 952, baseFilter: 'none', lamps: true },
]

export type PaintOption = {
  id: string
  name: string
  family: string
  swatch: string
  /** CSS filter applied on top of the camera's base correction */
  filters: Record<CameraView, string>
  note: string
}

export const PAINTS: PaintOption[] = [
  {
    id: 'arancio',
    name: 'Arancio Apodis',
    family: 'Solid tri-coat',
    swatch: '#f0641b',
    filters: {
      front: 'hue-rotate(-24deg) saturate(1.18) brightness(0.99)',
      lit: 'hue-rotate(0deg) saturate(1.05) brightness(1.02)',
      rear: 'hue-rotate(0deg) saturate(1.02) brightness(1)',
    },
    note: 'Launch energy. Warm, saturated, unmistakable.',
  },
  {
    id: 'giallo',
    name: 'Giallo Inti',
    family: 'Pearl effect',
    swatch: '#e9bd28',
    filters: {
      front: 'hue-rotate(0deg) saturate(1.04) brightness(1.01)',
      lit: 'hue-rotate(26deg) saturate(1.08) brightness(1.08)',
      rear: 'hue-rotate(30deg) saturate(1.05) brightness(1.06)',
    },
    note: 'The signature. Pure performance, held back for one decisive surface.',
  },
  {
    id: 'verde',
    name: 'Verde Mantis',
    family: 'Pearl effect',
    swatch: '#73b43a',
    filters: {
      front: 'hue-rotate(44deg) saturate(0.92) brightness(0.94)',
      lit: 'hue-rotate(74deg) saturate(0.9) brightness(1.02)',
      rear: 'hue-rotate(76deg) saturate(0.9)',
    },
    note: 'Sharp and unnatural. A colour that refuses to blend in.',
  },
  {
    id: 'blu',
    name: 'Blu Electra',
    family: 'Metallic',
    swatch: '#2554d8',
    filters: {
      front: 'hue-rotate(176deg) saturate(0.9) brightness(0.88)',
      lit: 'hue-rotate(196deg) saturate(0.95) brightness(0.98)',
      rear: 'hue-rotate(196deg) saturate(0.95) brightness(0.92)',
    },
    note: 'A cool, electric blue that pulls the yellow accents forward.',
  },
  {
    id: 'viola',
    name: 'Viola Pasifae',
    family: 'Metallic',
    swatch: '#6b3bc4',
    filters: {
      front: 'hue-rotate(210deg) saturate(0.88) brightness(0.82)',
      lit: 'hue-rotate(232deg) saturate(0.9) brightness(0.95)',
      rear: 'hue-rotate(234deg) saturate(0.9) brightness(0.9)',
    },
    note: 'Deep purple with a hard metallic edge under gallery light.',
  },
  {
    id: 'bianco',
    name: 'Bianco Monocerus',
    family: 'Pearl effect',
    swatch: '#efeee9',
    filters: {
      front: 'saturate(0.08) brightness(1.34) contrast(0.94)',
      lit: 'saturate(0.06) brightness(1.45) contrast(0.9)',
      rear: 'saturate(0.06) brightness(1.42) contrast(0.92)',
    },
    note: 'A clean sculptural white. Every crease reads in the light.',
  },
  {
    id: 'nero',
    name: 'Nero Nemesis',
    family: 'Matte',
    swatch: '#141516',
    filters: {
      front: 'saturate(0.16) brightness(0.36) contrast(1.2)',
      lit: 'saturate(0.12) brightness(0.4) contrast(1.24)',
      rear: 'saturate(0.12) brightness(0.38) contrast(1.22)',
    },
    note: 'Matte black that absorbs light and returns only the silhouette.',
  },
]

export type FinishOption = {
  id: string
  name: string
  swatch: string
  /** CSS filter for the wheel detail photograph */
  filter: string
  materialColor: number[] | null
  note: string
}

export const WHEELS: FinishOption[] = [
  { id: 'diamond', name: 'Diamond-cut', swatch: '#c9ccd0', filter: 'saturate(0.45) brightness(1.22) contrast(1.04)', materialColor: [0.58, 0.6, 0.63], note: 'Bright machined faces, dark inner barrels.' },
  { id: 'titanium', name: 'Matte titanium', swatch: '#7f8388', filter: 'saturate(0.25) brightness(0.95) contrast(1.08)', materialColor: [0.24, 0.25, 0.27], note: 'A technical, low-sheen grey.' },
  { id: 'gloss-black', name: 'Gloss black', swatch: '#0e0f11', filter: 'saturate(0) brightness(0.55) contrast(1.18)', materialColor: [0.012, 0.013, 0.015], note: 'Maximum depth, with polished highlights.' },
]

export const CALIPERS: FinishOption[] = [
  { id: 'giallo', name: 'Giallo', swatch: '#e9bd28', filter: 'hue-rotate(25deg) saturate(1.4) brightness(1.28)', materialColor: [0.82, 0.5, 0.03], note: 'The classic contrast behind dark spokes.' },
  { id: 'rosso', name: 'Rosso', swatch: '#c9201d', filter: 'saturate(1.1) brightness(1.02)', materialColor: [0.6, 0.02, 0.015], note: 'A direct, racing red.' },
  { id: 'bianco', name: 'Bianco', swatch: '#efeee9', filter: 'saturate(0) brightness(1.55) contrast(0.92)', materialColor: [0.86, 0.85, 0.81], note: 'Clean and technical against carbon-ceramic.' },
  { id: 'blu', name: 'Blu', swatch: '#2452d8', filter: 'hue-rotate(195deg) saturate(1.1) brightness(0.9)', materialColor: [0.02, 0.09, 0.72], note: 'A cool accent that echoes Blu Electra.' },
  { id: 'nero', name: 'Nero', swatch: '#111214', filter: 'saturate(0.1) brightness(0.38) contrast(1.1)', materialColor: [0.012, 0.012, 0.014], note: 'Understated, almost invisible until the wheel turns.' },
]

export const INTERIORS: FinishOption[] = [
  { id: 'nero', name: 'Nero Ade', swatch: '#1a1a1c', filter: 'saturate(0.12) brightness(0.82)', materialColor: [0.022, 0.022, 0.025], note: 'Black leather with dark technical fabric.' },
  { id: 'arancio', name: 'Arancio Apodis', swatch: '#e85e1a', filter: 'hue-rotate(0deg) saturate(1.06)', materialColor: [0.78, 0.11, 0.006], note: 'Warm orange accents across the Y-shaped dash.' },
  { id: 'bianco', name: 'Bianco Leda', swatch: '#e8e4dc', filter: 'hue-rotate(-22deg) saturate(0.12) brightness(1.42) contrast(0.9)', materialColor: [0.82, 0.78, 0.7], note: 'Pale leather that opens up the cabin.' },
  { id: 'rosso', name: 'Rosso Andra', swatch: '#b51e25', filter: 'hue-rotate(-16deg) saturate(1.15) brightness(0.9)', materialColor: [0.45, 0.018, 0.022], note: 'Deep red stitched into black.' },
  { id: 'blu', name: 'Blu Delphinus', swatch: '#234a9c', filter: 'hue-rotate(172deg) saturate(0.82) brightness(0.72)', materialColor: [0.02, 0.06, 0.3], note: 'A calm, dark blue for the tunnel.' },
]
