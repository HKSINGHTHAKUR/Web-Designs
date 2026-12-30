import type { ImageName } from './images'

export type Spec = { value: string; unit?: string; label: string }

export type VehicleTheme = {
  /** Page-level room colour behind the vehicle */
  room: string
  /** Accent used for labels, lines and focus states */
  accent: string
  /** Secondary atmospheric glow */
  glow: string
  /** A short descriptive code for the environment */
  code: string
}

export type Vehicle = {
  id: 'revuelto' | 'temerario' | 'urus-se'
  order: string
  name: string
  family: string
  temperament: string
  environment: string
  headline: string
  description: string
  image: ImageName
  imageAlt: string
  imagePosition: string
  theme: VehicleTheme
  specs: Spec[]
  secondary: Spec[]
  sourceLabel: string
  sourceUrl: string
}

export const VEHICLES: Vehicle[] = [
  {
    id: 'revuelto',
    order: '01',
    name: 'Revuelto',
    family: 'V12 HPEV',
    temperament: 'Volcanic',
    environment: 'Sala 01 — The Black Stage',
    headline: 'Twelve cylinders. Three electric motors. No compromise.',
    description:
      'The first V12 High Performance Electrified Vehicle. A 6.5-litre naturally aspirated V12, three electric motors and an aeronautics-inspired carbon monofuselage: 1,015 CV of Sant’Agata aggression.',
    image: 'hero-revuelto',
    imageAlt: 'Lamborghini Revuelto Opera Unica in a dark exhibition space, Y-shaped headlights illuminated, front three-quarter view',
    imagePosition: '52% 50%',
    theme: { room: '#080808', accent: '#e9bd28', glow: 'rgba(233, 189, 40, 0.22)', code: 'LB744 / HPEV' },
    specs: [
      { value: '1015', unit: 'CV', label: 'Combined output' },
      { value: '2.5', unit: 's', label: '0–100 km/h' },
      { value: '>350', unit: 'km/h', label: 'Top speed' },
    ],
    secondary: [
      { value: '6.5', unit: 'L', label: 'Naturally aspirated V12' },
      { value: '825', unit: 'CV', label: 'V12 at 9,250 rpm' },
      { value: '3', unit: 'e-motors', label: 'Front e-axle + gearbox' },
      { value: '8', unit: 'DCT', label: 'Transverse dual-clutch' },
    ],
    sourceLabel: 'Lamborghini Revuelto — official technical data',
    sourceUrl: 'https://www.lamborghini.com/en-en/models/revuelto',
  },
  {
    id: 'temerario',
    order: '02',
    name: 'Temerario',
    family: 'V8 HPEV',
    temperament: 'Relentless',
    environment: 'Sala 02 — The Titanium Works',
    headline: 'A V8 that revs to ten thousand. Every exit, sharper.',
    description:
      'The second HPEV super sports car. A 4.0-litre twin-turbo V8 spins to 10,000 rpm with three electric motors adding instant response. It replaces the Huracán and redraws the benchmark.',
    image: 'temerario-stage',
    imageAlt: 'Lamborghini Temerario in an orange-red launch finish on a dark reflective floor at the MYLE Festival',
    imagePosition: '50% 60%',
    theme: { room: '#0a0c0e', accent: '#d7dde3', glow: 'rgba(190, 205, 220, 0.18)', code: 'V8 / 10K RPM' },
    specs: [
      { value: '920', unit: 'CV', label: 'Combined output' },
      { value: '2.7', unit: 's', label: '0–100 km/h' },
      { value: '343', unit: 'km/h', label: 'Top speed' },
    ],
    secondary: [
      { value: '4.0', unit: 'L', label: 'Twin-turbo V8' },
      { value: '10 000', unit: 'rpm', label: 'Maximum engine speed' },
      { value: '800', unit: 'CV', label: 'Combustion engine alone' },
      { value: '3', unit: 'e-motors', label: 'Two front + one P1' },
    ],
    sourceLabel: 'Lamborghini Temerario — official technical data',
    sourceUrl: 'https://www.lamborghini.com/en-en/models/temerario-models/temerario',
  },
  {
    id: 'urus-se',
    order: '03',
    name: 'Urus SE',
    family: 'V8 PHEV',
    temperament: 'Dominant',
    environment: 'Sala 03 — The Concrete Monolith',
    headline: 'Two hearts. One monumental presence.',
    description:
      'The first plug-in hybrid Super SUV. A twin-turbo V8 and a 25.9 kWh battery deliver 800 CV, up to 60 km of electric range and a low, architectural stance that fills the room.',
    image: 'urus-se-stage',
    imageAlt: 'Lamborghini Urus SE in a grey-blue finish posed beneath a bold concrete architectural ramp',
    imagePosition: '50% 55%',
    theme: { room: '#0c0b09', accent: '#e9bd28', glow: 'rgba(233, 189, 40, 0.14)', code: 'PHEV / 800 CV' },
    specs: [
      { value: '800', unit: 'CV', label: 'Combined output' },
      { value: '3.4', unit: 's', label: '0–100 km/h' },
      { value: '312', unit: 'km/h', label: 'Top speed' },
    ],
    secondary: [
      { value: '950', unit: 'Nm', label: 'Combined torque' },
      { value: '25.9', unit: 'kWh', label: 'High-voltage battery' },
      { value: '>60', unit: 'km', label: 'Full-electric range' },
      { value: '8', unit: 'speed', label: 'Automatic gearbox' },
    ],
    sourceLabel: 'Lamborghini Urus SE — official technical data',
    sourceUrl: 'https://www.lamborghini.com/en-en/models/urus/urus-se',
  },
]

export const REVUELTO_CAMERA = {
  presets: [
    { id: 'front', label: 'Front 3/4', angle: 0 },
    { id: 'side', label: 'Side', angle: 225 },
    { id: 'rear', label: 'Rear', angle: 135 },
    { id: 'wheel', label: 'Wheel', angle: 225, offset: [0, 1.95, 0.18] as [number, number, number] },
    { id: 'detail', label: 'Exterior detail', angle: 45 },
  ],
} as const
