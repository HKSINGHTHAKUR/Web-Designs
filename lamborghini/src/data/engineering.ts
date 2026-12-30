import type { ImageName } from './images'

export type EngineeringFact = { value: string; unit?: string; label: string }

export type EngineeringSystem = {
  id: string
  n: string
  title: string
  kicker: string
  summary: string
  image: ImageName
  imageAlt: string
  imagePosition?: string
  caption: string
  facts: EngineeringFact[]
  source: string
  sourceUrl: string
  interactive?: 'aero'
}

export const ENGINEERING_SYSTEMS: EngineeringSystem[] = [
  {
    id: 'powertrain',
    n: '01',
    title: 'Powertrain',
    kicker: 'L545 — 6.5 L V12',
    summary:
      'The naturally aspirated V12 is rotated 180° and rebuilt for electrification. It is the lightest and most powerful 12-cylinder engine in Lamborghini history, breathing through a dry sump and revving to 9,500 rpm.',
    image: 'engine-revuelto',
    imageAlt: 'Rear deck of the Lamborghini Revuelto with the exposed 6.5-litre V12 engine bay and hexagonal exhaust outlets',
    imagePosition: '50% 45%',
    caption: 'Fig. 01 — Open engine bay, Revuelto. The V12 sits on display under stacked hexagonal heat outlets.',
    facts: [
      { value: '825', unit: 'CV', label: 'V12 at 9,250 rpm' },
      { value: '725', unit: 'Nm', label: 'Torque at 6,750 rpm' },
      { value: '218', unit: 'kg', label: 'Engine weight, 17 kg lighter' },
    ],
    source: 'Lamborghini Revuelto press release, 29 March 2023',
    sourceUrl: 'https://media.lamborghini.com/English/LATEST-NEWS/lamborghini-revuelto--the-first-super-sports-v12-hybrid-hpev/s/a6dcb265-98ec-4a32-8969-2c9b761901c1',
  },
  {
    id: 'aerodynamics',
    n: '02',
    title: 'Aerodynamics',
    kicker: 'Active surfaces',
    summary:
      'A front splitter, roof channel and active rear wing work as one system. In high-load conditions the Revuelto produces 61% more aerodynamic efficiency and 66% more downforce than the Aventador Ultimae.',
    image: 'aero-wing',
    imageAlt: 'Close-up of the active rear wing and yellow bodywork on the Lamborghini Revuelto',
    imagePosition: '50% 50%',
    caption: 'Fig. 02 — Active rear wing. The form study is illustrative, not CFD data.',
    facts: [
      { value: '+66', unit: '%', label: 'Downforce vs. Aventador Ultimae' },
      { value: '+61', unit: '%', label: 'Aero efficiency, high load' },
      { value: '3', unit: 'positions', label: 'Wing strategy by drive mode' },
    ],
    source: 'Lamborghini Revuelto press release, 29 March 2023',
    sourceUrl: 'https://media.lamborghini.com/English/LATEST-NEWS/lamborghini-revuelto--the-first-super-sports-v12-hybrid-hpev/s/a6dcb265-98ec-4a32-8969-2c9b761901c1',
    interactive: 'aero',
  },
  {
    id: 'chassis',
    n: '03',
    title: 'Chassis',
    kicker: 'Carbon monofuselage',
    summary:
      'Revuelto introduces an aeronautics-inspired monofuselage: a complete carbon-fibre monocoque that extends into a front structure made from Forged Composites. Torsional stiffness exceeds 40,000 Nm per degree.',
    image: 'miura-chassis',
    imageAlt: 'Bare Lamborghini Miura chassis with its transverse V12 on display at the 1965 Turin Salon',
    imagePosition: '50% 50%',
    caption: 'Archive — Miura chassis, Turin Salon. The mid-engine architecture that began the bloodline.',
    facts: [
      { value: '>40 000', unit: 'Nm/°', label: 'Torsional stiffness' },
      { value: '-10', unit: '%', label: 'Chassis weight vs. Aventador' },
      { value: '100', unit: '%', label: 'Carbon-fibre monocoque' },
    ],
    source: 'Lamborghini Revuelto — official model page',
    sourceUrl: 'https://www.lamborghini.com/en-en/models/revuelto',
  },
  {
    id: 'carbon',
    n: '04',
    title: 'Carbon fibre',
    kicker: 'Forged Composites',
    summary:
      'Short carbon fibres are bonded in resin and compression-moulded into the front structure. The material was pioneered by Lamborghini on the Sesto Elemento, pictured here, and returns in the Revuelto’s monofuselage.',
    image: 'carbon-sesto',
    imageAlt: 'Macro detail of forged carbon composite bodywork and exhaust on the Lamborghini Sesto Elemento',
    imagePosition: '50% 55%',
    caption: 'Fig. 03 — Forged carbon on the Sesto Elemento, a 999 kg Lamborghini concept.',
    facts: [
      { value: '2008', unit: '', label: 'Sesto Elemento programme' },
      { value: '999', unit: 'kg', label: 'Sesto Elemento dry weight' },
      { value: '10', unit: '%', label: 'Lighter than Aventador chassis' },
    ],
    source: 'Lamborghini Revuelto press material',
    sourceUrl: 'https://media.lamborghini.com/English/LATEST-NEWS/lamborghini-revuelto--the-first-super-sports-v12-hybrid-hpev/s/a6dcb265-98ec-4a32-8969-2c9b761901c1',
  },
  {
    id: 'braking',
    n: '05',
    title: 'Braking',
    kicker: 'CCB Plus',
    summary:
      'Carbon-ceramic discs are gripped by fixed aluminium monobloc calipers: ten pistons at the front, four at the rear. A dedicated cooling circuit keeps temperatures controlled under repeated load.',
    image: 'wheel-carbon',
    imageAlt: 'Carbon-fibre wheel and carbon-ceramic brake disc with a red caliper on the Lamborghini Sesto Elemento',
    imagePosition: '50% 55%',
    caption: 'Fig. 04 — Carbon-ceramic brake hardware shown on the Sesto Elemento; Revuelto uses CCB Plus with 410 mm front discs.',
    facts: [
      { value: '410', unit: 'mm', label: 'Front disc diameter' },
      { value: '390', unit: 'mm', label: 'Rear disc diameter' },
      { value: '10', unit: 'pistons', label: 'Front monobloc caliper' },
    ],
    source: 'Lamborghini Revuelto 2026 digital brochure',
    sourceUrl: 'https://www.lamborghini.com/en-en/models/revuelto',
  },
  {
    id: 'hybrid',
    n: '06',
    title: 'Hybrid',
    kicker: 'Three electric motors',
    summary:
      'Two axial-flux motors drive the front axle and a third sits inside the transverse eight-speed dual-clutch gearbox. A 3.8 kWh pouch-cell battery fills the tunnel where the gearbox once lived, enabling fully electric all-wheel drive.',
    image: 'revuelto-stage',
    imageAlt: 'Rear three-quarter close-up of the Lamborghini Revuelto showing its exposed engine bay and hexagonal exhausts',
    imagePosition: '50% 50%',
    caption: 'Fig. 05 — Rear architecture. 13 drive-mode combinations link the V12 and the three e-motors.',
    facts: [
      { value: '3.8', unit: 'kWh', label: 'Tunnel-mounted battery' },
      { value: '13', unit: 'modes', label: 'Drive-mode combinations' },
      { value: '220', unit: 'kW', label: 'Front e-axle output' },
    ],
    source: 'Lamborghini Revuelto — official model page',
    sourceUrl: 'https://www.lamborghini.com/en-en/models/revuelto',
  },
]

export const ENGINEERING_LEDGER = [
  { value: '1015', unit: 'CV', label: 'Combined system output' },
  { value: '1.75', unit: 'kg/CV', label: 'Weight-to-power ratio' },
  { value: '3.8', unit: 'kWh', label: 'Battery capacity' },
  { value: '8', unit: 'gears', label: 'Transverse dual-clutch gearbox' },
  { value: '9 500', unit: 'rpm', label: 'V12 maximum engine speed' },
  { value: '>350', unit: 'km/h', label: 'Top speed' },
]
