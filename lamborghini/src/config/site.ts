export const SECTION_IDS = ['home', 'models', 'engineering', 'cockpit', 'heritage', 'configure', 'beyond'] as const
export type SectionId = (typeof SECTION_IDS)[number]

export type NavItem = {
  id: SectionId
  label: string
  n: string
  short: string
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', n: '00', short: 'Ignition' },
  { id: 'models', label: 'Models', n: '01', short: 'Three Machines' },
  { id: 'engineering', label: 'Engineering', n: '02', short: 'Anatomy of Power' },
  { id: 'cockpit', label: 'Cockpit', n: '03', short: 'Inside the Machine' },
  { id: 'heritage', label: 'Heritage', n: '04', short: 'Unbroken Bloodline' },
  { id: 'configure', label: 'Configure', n: '05', short: 'The Atelier' },
]

export const CHAPTERS: { id: SectionId; label: string; n: string }[] = [
  ...NAV_ITEMS.map(({ id, short, n }) => ({ id, label: short, n })),
  { id: 'beyond', label: 'Beyond Ordinary', n: '06' },
]

export const INTRO_STORAGE_KEY = 'lambo-art-of-aggression-ignition-v1'
export const INTRO_SESSION_KEY = 'lambo-art-of-aggression-ignition-session'

export const CONCEPT_NOTICE =
  'An independent automotive design concept. Not affiliated with, sponsored by, or endorsed by Automobili Lamborghini S.p.A.'

export const SKETCHFAB_MODEL = {
  uid: 'cf52245eb68f48daa909c7ad2a8deaa3',
  title: 'Free Lamborghini Revuelto',
  author: 'ALIEEEN',
  authorUrl: 'https://sketchfab.com/ALIEEEN',
  license: 'CC BY 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  sourceUrl: 'https://sketchfab.com/3d-models/free-lamborghini-revuelto-cf52245eb68f48daa909c7ad2a8deaa3',
  apiScript: 'https://static.sketchfab.com/api/sketchfab-viewer-1.12.1.js',
} as const

export const SITE = {
  name: 'Lamborghini — The Art of Aggression',
  shortName: 'The Art of Aggression',
  location: "Sant'Agata Bolognese — 44.6590° N, 11.1265° E",
  year: '2026',
} as const
