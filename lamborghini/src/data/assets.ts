export type PhotoCredit = {
  files: string[]
  title: string
  author: string
  license: string
  licenseUrl: string
  sourceUrl: string
  changes: string
}

const C = 'https://creativecommons.org/licenses/'

export const PHOTO_CREDITS: PhotoCredit[] = [
  {
    files: ['hero-revuelto', 'revuelto-cut-lit'],
    title: 'Lamborghini Revuelto Opera Unica 001',
    author: 'JustAnotherCarDesigner',
    license: 'CC0 1.0',
    licenseUrl: C + 'publicdomain/zero/1.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Lamborghini_Revuelto_Opera_Unica_001.jpg',
    changes: 'Resized, colour-graded, encoded to AVIF/WebP; cut-out version isolated for the atelier.',
  },
  {
    files: ['finale-revuelto'],
    title: 'Lamborghini Revuelto Opera Unica 002 (cropped)',
    author: 'JustAnotherCarDesigner',
    license: 'CC0 1.0',
    licenseUrl: C + 'publicdomain/zero/1.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Lamborghini_Revuelto_Opera_Unica_002_(cropped).jpg',
    changes: 'Resized and encoded to AVIF/WebP; used as a masked finale plate.',
  },
  {
    files: ['revuelto-stage', 'revuelto-cut-rear'],
    title: '2023 Lamborghini Revuelto Rear',
    author: 'MrWalkr',
    license: 'CC BY-SA 4.0',
    licenseUrl: C + 'by-sa/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:2023_Lamborghini_Revuelto_Rear.jpg',
    changes: 'Resized, colour-graded, encoded to AVIF/WebP; cut-out version isolated for the atelier.',
  },
  {
    files: ['revuelto-yellow', 'revuelto-cut-front'],
    title: '2024 Lamborghini Revuelto 7',
    author: 'Calreyn88',
    license: 'CC BY-SA 4.0',
    licenseUrl: C + 'by-sa/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:2024_Lamborghini_Revuelto_7.jpg',
    changes: 'Resized, encoded to AVIF/WebP; cut-out version isolated for the atelier and colour studies.',
  },
  {
    files: ['revuelto-black'],
    title: 'Black Lamborghini Revuelto LC25',
    author: 'MrWalkr',
    license: 'CC BY-SA 4.0',
    licenseUrl: C + 'by-sa/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Black_Lamborghini_Revuelto_LC25.jpg',
    changes: 'Resized, colour-graded and encoded to AVIF/WebP.',
  },
  {
    files: ['temerario-stage'],
    title: 'Lamborghini Temerario MYLE Festival 2025 DSC 9743',
    author: 'Alexander Migl',
    license: 'CC BY-SA 4.0',
    licenseUrl: C + 'by-sa/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Lamborghini_Temerario_MYLE_Festival_2025_DSC_9743.jpg',
    changes: 'Resized, colour-graded and encoded to AVIF/WebP.',
  },
  {
    files: ['temerario-rear'],
    title: 'Lamborghini Temerario MYLE Festival 2025 DSC 9744',
    author: 'Alexander Migl',
    license: 'CC BY-SA 4.0',
    licenseUrl: C + 'by-sa/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Lamborghini_Temerario_MYLE_Festival_2025_DSC_9744.jpg',
    changes: 'Resized and encoded to AVIF/WebP.',
  },
  {
    files: ['urus-se-stage'],
    title: 'Lamborghini Urus SE 2025 2',
    author: 'Calreyn88',
    license: 'CC BY-SA 4.0',
    licenseUrl: C + 'by-sa/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Lamborghini_Urus_SE_2025_2.jpg',
    changes: 'Resized, colour-graded and encoded to AVIF/WebP.',
  },
  {
    files: ['urus-se-orange'],
    title: 'Lamborghini Urus SE 2025 3',
    author: 'Calreyn88',
    license: 'CC BY-SA 4.0',
    licenseUrl: C + 'by-sa/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Lamborghini_Urus_SE_2025_3.jpg',
    changes: 'Resized and encoded to AVIF/WebP.',
  },
  {
    files: ['aventador-svj'],
    title: 'Lamborghini Aventador SVJ, Paris Motor Show 2018, IMG 0656',
    author: 'Alexander Migl',
    license: 'CC BY-SA 4.0',
    licenseUrl: C + 'by-sa/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Lamborghini_Aventador_SVJ,_Paris_Motor_Show_2018,_IMG_0656.jpg',
    changes: 'Resized, colour-graded and encoded to AVIF/WebP.',
  },
  {
    files: ['heritage-miura'],
    title: '1966 Lamborghini Miura P400 (4445525383)',
    author: 'Davide Oliva',
    license: 'CC BY-SA 2.0',
    licenseUrl: C + 'by-sa/2.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:1966_Lamborghini_Miura_P400_(4445525383).jpg',
    changes: 'Cropped, resized, colour-graded and encoded to AVIF/WebP.',
  },
  {
    files: ['heritage-countach'],
    title: 'DSC03425-Lamborghini Countach-Artcurial-Le Mans Classic',
    author: 'Y.Leclercq',
    license: 'CC BY-SA 4.0',
    licenseUrl: C + 'by-sa/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:DSC03425-Lamborghini_Countach-Artcurial-Le_Mans_Classic.jpg',
    changes: 'Cropped, resized, colour-graded and encoded to AVIF/WebP.',
  },
  {
    files: ['heritage-diablo'],
    title: 'Lamborghini Diablo SV Monaco',
    author: 'Calreyn88',
    license: 'CC BY-SA 4.0',
    licenseUrl: C + 'by-sa/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Lamborghini_Diablo_SV_Monaco.jpg',
    changes: 'Resized, encoded to AVIF/WebP and graded per era in the interface.',
  },
  {
    files: ['heritage-murcielago'],
    title: '2007 Lamborghini Murcielago 7',
    author: 'Calreyn88',
    license: 'CC BY-SA 4.0',
    licenseUrl: C + 'by-sa/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:2007_Lamborghini_Murcielago_7.jpg',
    changes: 'Resized, encoded to AVIF/WebP and graded per era in the interface.',
  },
  {
    files: ['cockpit-wide'],
    title: 'Lamborghini Revuelto intérieur 01',
    author: 'Y.Leclercq',
    license: 'CC BY-SA 4.0',
    licenseUrl: C + 'by-sa/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Lamborghini_Revuelto_int%C3%A9rieur_01.jpg',
    changes: 'Cropped to remove the show-floor background, resized, encoded to AVIF/WebP.',
  },
  {
    files: ['cockpit-dark'],
    title: 'Lamborghini Revuelto Auto Zuerich 2023 1X7A1364',
    author: 'Alexander-93',
    license: 'CC BY-SA 4.0',
    licenseUrl: C + 'by-sa/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Lamborghini_Revuelto_Auto_Zuerich_2023_1X7A1364.jpg',
    changes: 'Resized, encoded to AVIF/WebP; used for interior detail crops.',
  },
  {
    files: ['engine-revuelto'],
    title: 'Lamborghini Revuelto (rear view) at EV LIFE KOBE 2026',
    author: 'Aos.1905',
    license: 'CC BY 4.0',
    licenseUrl: C + 'by/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Lamborghini_Revuelto_(rear_view)_at_EV_LIFE_KOBE_2026.jpg',
    changes: 'Resized, encoded to AVIF/WebP.',
  },
  {
    files: ['aero-wing'],
    title: 'Lamborghini Revuelto (2024) (53620872937)',
    author: 'Charles from Port Chester, New York',
    license: 'CC BY 2.0',
    licenseUrl: C + 'by/2.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Lamborghini_Revuelto_(2024)_(53620872937).jpg',
    changes: 'Resized, colour-graded and encoded to AVIF/WebP.',
  },
  {
    files: ['carbon-sesto'],
    title: 'Fuel (22448892217)',
    author: 'Rob Oo from NL',
    license: 'CC BY 2.0',
    licenseUrl: C + 'by/2.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Fuel_(22448892217).jpg',
    changes: 'Resized, colour-graded and encoded to AVIF/WebP.',
  },
  {
    files: ['wheel-carbon'],
    title: 'Lamborghini Sesto Elemento wheel',
    author: 'pelican-actor',
    license: 'CC BY 2.0',
    licenseUrl: C + 'by/2.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Lamborghini_Sesto_Elemento_wheel.jpg',
    changes: 'Resized, colour-graded and encoded to AVIF/WebP.',
  },
  {
    files: ['miura-chassis'],
    title: '1965 Turin Salon Miura Chassis -1',
    author: 'Miuragirl (original uploader, English Wikipedia)',
    license: 'CC BY-SA 3.0',
    licenseUrl: C + 'by-sa/3.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:1965_Turin_Salon_Miura_Chassis_-1.jpg',
    changes: 'Resized and encoded to AVIF/WebP.',
  },
  {
    files: ['revuelto-sill'],
    title: 'Lamborghini Revuelto (2024) (53622199935)',
    author: 'Charles from Port Chester, New York',
    license: 'CC BY 2.0',
    licenseUrl: C + 'by/2.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Lamborghini_Revuelto_(2024)_(53622199935).jpg',
    changes: 'Resized, colour-graded and encoded to AVIF/WebP.',
  },
  {
    files: ['heritage-350gt'],
    title: 'ATMS 13 - Lamborghini',
    author: 'Herranderssvensson',
    license: 'CC BY-SA 3.0',
    licenseUrl: C + 'by-sa/3.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:ATMS_13_-_Lamborghini.jpg',
    changes: 'Resized and encoded to AVIF/WebP.',
  },
]

export const MODEL_CREDITS = [
  {
    title: 'Free Lamborghini Revuelto',
    author: 'ALIEEEN',
    license: 'CC BY 4.0',
    licenseUrl: C + 'by/4.0/',
    sourceUrl: 'https://sketchfab.com/3d-models/free-lamborghini-revuelto-cf52245eb68f48daa909c7ad2a8deaa3',
    changes: 'Loaded unmodified inside the official Sketchfab viewer. Body, rim, caliper and interior accent materials are recoloured at runtime for the exhibition controls.',
  },
]

export const TECH_SOURCES = [
  {
    label: 'Revuelto — official model page and technical data',
    url: 'https://www.lamborghini.com/en-en/models/revuelto',
  },
  {
    label: 'Revuelto — launch press release, 29 March 2023',
    url: 'https://media.lamborghini.com/English/LATEST-NEWS/lamborghini-revuelto--the-first-super-sports-v12-hybrid-hpev/s/a6dcb265-98ec-4a32-8969-2c9b761901c1',
  },
  {
    label: 'Temerario — official model page and technical data',
    url: 'https://www.lamborghini.com/en-en/models/temerario-models/temerario',
  },
  {
    label: 'Urus SE — official model page and technical data',
    url: 'https://www.lamborghini.com/en-en/models/urus/urus-se',
  },
  {
    label: 'Lamborghini Milestones — Miura, Countach, Diablo, Murciélago',
    url: 'https://www.lamborghini.com/en-en/history/milestones',
  },
  {
    label: 'Aventador SVJ — official technical specifications',
    url: 'https://www.lamborghini.com/en-en/history/aventador-svj',
  },
  {
    label: 'Revuelto digital brochure 2026 — brakes, dimensions, powertrain',
    url: 'https://www.lamborghini.com/en-en/models/revuelto',
  },
]

export const FONT_CREDITS = [
  { name: 'Big Shoulders Display', author: 'Production Type', license: 'SIL Open Font License 1.1', source: 'https://fonts.google.com/specimen/Big+Shoulders+Display' },
  { name: 'Archivo', author: 'Omnibus-Type', license: 'SIL Open Font License 1.1', source: 'https://fonts.google.com/specimen/Archivo' },
  { name: 'JetBrains Mono', author: 'JetBrains', license: 'SIL Open Font License 1.1', source: 'https://fonts.google.com/specimen/JetBrains+Mono' },
]
