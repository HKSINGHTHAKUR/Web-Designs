/**
 * Every image set in /public/assets/images, with the widths that were rendered
 * to AVIF and WebP. SmartImage uses these to build responsive srcsets.
 */
export const IMAGE_SETS = {
  'hero-revuelto': { widths: [640, 1280, 2400], width: 3133, height: 2350 },
  'finale-revuelto': { widths: [640, 1280, 2400], width: 3226, height: 2419 },
  'revuelto-stage': { widths: [640, 1280, 1920], width: 2380, height: 1300 },
  'temerario-stage': { widths: [640, 1280, 2400], width: 3840, height: 2583 },
  'temerario-rear': { widths: [640, 1280], width: 3840, height: 2064 },
  'urus-se-stage': { widths: [640, 1280, 2400], width: 3584, height: 2834 },
  'urus-se-orange': { widths: [640, 1280], width: 3840, height: 2055 },
  'revuelto-yellow': { widths: [640, 1280, 2400], width: 3840, height: 2733 },
  'revuelto-black': { widths: [640, 1280], width: 3576, height: 1729 },
  'aventador-svj': { widths: [640, 1280, 1920], width: 3840, height: 2008 },
  'heritage-miura': { widths: [640, 1280], width: 1600, height: 1200 },
  'heritage-countach': { widths: [640, 1280], width: 1600, height: 1067 },
  'heritage-diablo': { widths: [640, 1280], width: 1280, height: 712 },
  'heritage-murcielago': { widths: [640, 1280], width: 1280, height: 804 },
  'heritage-350gt': { widths: [640, 1280], width: 1600, height: 1037 },
  'cockpit-wide': { widths: [640, 1280, 2400], width: 2560, height: 1102 },
  'cockpit-dark': { widths: [640, 1280], width: 1600, height: 1068 },
  'engine-revuelto': { widths: [800, 1600], width: 1276, height: 1462 },
  'aero-wing': { widths: [640, 1280], width: 1600, height: 1200 },
  'carbon-sesto': { widths: [640, 1280], width: 1600, height: 1060 },
  'wheel-carbon': { widths: [640, 1280], width: 1600, height: 1200 },
  'miura-chassis': { widths: [640, 1280], width: 1600, height: 1067 },
  'revuelto-sill': { widths: [640, 1280], width: 1600, height: 1200 },
  'revuelto-cut-front': { widths: [800, 1400], width: 1475, height: 1049 },
  'revuelto-cut-lit': { widths: [800, 1400], width: 1579, height: 738 },
  'revuelto-cut-rear': { widths: [800, 1400], width: 1756, height: 952 },
} as const

export type ImageName = keyof typeof IMAGE_SETS
