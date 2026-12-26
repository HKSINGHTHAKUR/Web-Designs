export type DriveMode = "normal" | "sport" | "track";

export type ModePreset = {
  id: DriveMode;
  label: string;
  tagline: string;
  description: string;
  accent: string;
  accentRgb: string;
  rpm: number;
  speed: number;
  gear: string;
  trackSpeed: number;
  throttle: number;
  intensity: number;
  camera: string;
  light: string;
  cluster: string;
  soundHz: number;
};

export const MODE_ORDER: DriveMode[] = ["normal", "sport", "track"];

export const MODE_PRESETS: Record<DriveMode, ModePreset> = {
  normal: {
    id: "normal",
    label: "NORMAL",
    tagline: "Composed. Quiet. Effortless.",
    description: "Light response, relaxed shift points and a calm cabin. The car shrinks around you and the horizon arrives without drama.",
    accent: "#F4F4F2",
    accentRgb: "244, 244, 242",
    rpm: 2800,
    speed: 88,
    gear: "5",
    trackSpeed: 112,
    throttle: 0.28,
    intensity: 0.55,
    camera: "Stabilised · long lens · low vibration",
    light: "Porcelain studio · cool daylight",
    cluster: "Minimal · speed and range forward",
    soundHz: 52,
  },
  sport: {
    id: "sport",
    label: "SPORT",
    tagline: "Lower. Faster. Sharper.",
    description: "Throttle maps sharpen, the PDK holds gears longer and the chassis tightens. Everything you touch answers with more urgency.",
    accent: "#E21B2D",
    accentRgb: "226, 27, 45",
    rpm: 5900,
    speed: 176,
    gear: "4",
    trackSpeed: 208,
    throttle: 0.68,
    intensity: 0.82,
    camera: "Closer · quicker cut-ins · more roll",
    light: "Red rim light · asphalt haze",
    cluster: "Sport · tachometer centred, boost live",
    soundHz: 78,
  },
  track: {
    id: "track",
    label: "TRACK",
    tagline: "Nothing left in reserve.",
    description: "Launch control armed, shifts at the redline, maximum downforce. The instrument cluster becomes a single purpose: the next apex.",
    accent: "#E21B2D",
    accentRgb: "226, 27, 45",
    rpm: 8650,
    speed: 286,
    gear: "6",
    trackSpeed: 286,
    throttle: 1,
    intensity: 1.2,
    camera: "Trackside · aggressive pan · speed blur",
    light: "Night circuit · sodium flare · redline",
    cluster: "Track · shift lights, lap delta, oil temp",
    soundHz: 118,
  },
};
