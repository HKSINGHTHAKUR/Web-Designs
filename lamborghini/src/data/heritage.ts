import type { ImageName } from './images'

export type HeritageCar = {
  id: string
  year: string
  span: string
  model: string
  subtitle: string
  image: ImageName
  imageAlt: string
  imagePosition: string
  story: string
  spec: string
  accent: string
  grade: string
  layout: 'left' | 'right' | 'low' | 'wide'
}

export const HERITAGE: HeritageCar[] = [
  {
    id: 'miura',
    year: '1966',
    span: '1966 — 1973',
    model: 'Miura',
    subtitle: 'The first supercar',
    image: 'heritage-miura',
    imageAlt: 'Yellow Lamborghini Miura P400 at a heritage display',
    imagePosition: '50% 58%',
    story:
      'Four litres of transverse V12 moved behind the driver, and the supercar was invented. Bertone’s flowing body hid a chassis developed by Dallara, Stanzani and Wallace.',
    spec: '4.0 L V12 · 350 CV · mid-engine',
    accent: '#d7a94a',
    grade: 'sepia-[0.18] saturate-[0.82] contrast-[1.04]',
    layout: 'left',
  },
  {
    id: 'countach',
    year: '1974',
    span: '1974 — 1990',
    model: 'Countach',
    subtitle: 'The wedge becomes law',
    image: 'heritage-countach',
    imageAlt: 'White Lamborghini Countach LP400 with scissor doors raised on a dark display stand',
    imagePosition: '50% 55%',
    story:
      'The 1971 concept became the LP400 in 1974. A flat, sharp-edged wedge, a V12 behind the cabin and upward-hinged doors: the poster car for a generation.',
    spec: '3.9 L V12 · 375 CV · LP400',
    accent: '#efeee9',
    grade: 'contrast-[1.12] saturate-[0.55]',
    layout: 'right',
  },
  {
    id: 'diablo',
    year: '1990',
    span: '1990 — 2001',
    model: 'Diablo',
    subtitle: 'The record breaker',
    image: 'heritage-diablo',
    imageAlt: 'Yellow Lamborghini Diablo SV parked inside a garage',
    imagePosition: '50% 55%',
    story:
      'The Countach’s heir raised the V12 to 5.7 litres and pushed past 320 km/h. Carbon-fibre inserts, a tubular frame and broader shoulders made it the fastest road car of its moment.',
    spec: '5.7 L V12 · 492 CV · 325 km/h',
    accent: '#e9bd28',
    grade: 'saturate-[0.9] contrast-[1.08]',
    layout: 'low',
  },
  {
    id: 'murcielago',
    year: '2001',
    span: '2001 — 2010',
    model: 'Murciélago',
    subtitle: 'The new millennium',
    image: 'heritage-murcielago',
    imageAlt: 'White Lamborghini Murciélago shown from the rear three-quarter at an outdoor gathering',
    imagePosition: '50% 58%',
    story:
      'The first all-new Lamborghini of the Audi era. Luc Donckerwolke’s low, wide shape wrapped a 6.2-litre V12 and permanent four-wheel drive in a car that was pure bull.',
    spec: '6.2 L V12 · 580 CV · AWD',
    accent: '#9fb2bd',
    grade: 'hue-rotate-[-8deg] saturate-[0.55] contrast-[1.1]',
    layout: 'right',
  },
  {
    id: 'aventador-svj',
    year: '2018',
    span: '2011 — 2022',
    model: 'Aventador SVJ',
    subtitle: 'Aerodynamics as weapon',
    image: 'aventador-svj',
    imageAlt: 'Green Lamborghini Aventador SVJ on a dark reflective exhibition floor',
    imagePosition: '50% 55%',
    story:
      'The Aventador introduced a carbon monocoque and a new 6.5-litre V12 in 2011. The SVJ sharpened both with ALA 2.0 active aerodynamics, four-wheel steering and 770 CV.',
    spec: '6.5 L V12 · 770 CV · 2.8 s',
    accent: '#9dbb8d',
    grade: 'saturate-[0.72] contrast-[1.12]',
    layout: 'left',
  },
  {
    id: 'revuelto',
    year: '2023',
    span: '2023 — now',
    model: 'Revuelto',
    subtitle: 'The bloodline, electrified',
    image: 'revuelto-yellow',
    imageAlt: 'Yellow Lamborghini Revuelto with upward-opening doors displayed at a motor show',
    imagePosition: '50% 48%',
    story:
      'The V12 gains three electric motors and a carbon monofuselage. 1,015 CV, 13 drive-mode combinations and a fully electric all-wheel-drive mode. The argument continues.',
    spec: '6.5 L V12 + 3 e-motors · 1015 CV',
    accent: '#e9bd28',
    grade: 'saturate-[0.95] contrast-[1.08]',
    layout: 'wide',
  },
]

export const HERITAGE_GRADES = [
  { from: '1966', tint: '#d7a94a', label: 'Warm archive' },
  { from: '1974', tint: '#efeee9', label: 'High contrast' },
  { from: '1990', tint: '#e9bd28', label: 'Sodium light' },
  { from: '2001', tint: '#9fb2bd', label: 'Cool steel' },
  { from: '2018', tint: '#9dbb8d', label: 'Carbon era' },
  { from: '2023', tint: '#e9bd28', label: 'Electrified' },
]
