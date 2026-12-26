export type Paint = {
  id: string;
  name: string;
  code: string;
  hex: string;
  swatch: string;
  metalness: number;
};

export type WheelStyle = {
  id: string;
  name: string;
  code: string;
  spokes: number;
  rim: string;
  rimHi: string;
  tire: string;
  dish: number;
};

export type Caliper = { id: string; name: string; hex: string; code: string };
export type Interior = { id: string; name: string; hex: string; code: string; wash: string };
export type Styling = { id: string; name: string; code: string; note: string };

export const PAINTS: Paint[] = [
  { id: "ice-grey", name: "Ice Grey Metallic", code: "M7S", hex: "#B7BCC1", swatch: "#B7BCC1", metalness: 0.92 },
  { id: "guards-red", name: "Guards Red", code: "G1", hex: "#C8101E", swatch: "#D5001C", metalness: 0.7 },
  { id: "shark-blue", name: "Shark Blue", code: "D5D", hex: "#2F5FA8", swatch: "#3B6DB5", metalness: 0.86 },
  { id: "racing-yellow", name: "Racing Yellow", code: "M1A", hex: "#ECCB13", swatch: "#F3D400", metalness: 0.62 },
  { id: "python-green", name: "Python Green", code: "2Q9", hex: "#66743F", swatch: "#6E7B45", metalness: 0.82 },
  { id: "gt-silver", name: "GT Silver Metallic", code: "M7Z", hex: "#9FA4A8", swatch: "#A5A8AB", metalness: 1.0 },
  { id: "jet-black", name: "Jet Black Metallic", code: "C9X", hex: "#111418", swatch: "#1A1C20", metalness: 0.95 },
];

export const WHEELS: WheelStyle[] = [
  { id: "magnesium", name: "Forged Magnesium", code: "1N0", spokes: 7, rim: "#202327", rimHi: "#777C80", tire: "#0D0E10", dish: 0.56 },
  { id: "aluminium", name: "Forged Aluminium", code: "1NC", spokes: 10, rim: "#8D9194", rimHi: "#E4E5E3", tire: "#0E0F11", dish: 0.5 },
  { id: "satin-black", name: "Satin Black", code: "1NV", spokes: 5, rim: "#131416", rimHi: "#5C5F62", tire: "#0C0D0E", dish: 0.62 },
  { id: "neodyme", name: "Neodyme", code: "1NI", spokes: 7, rim: "#A28E6A", rimHi: "#E2D1AA", tire: "#0D0E10", dish: 0.54 },
];

export const CALIPERS: Caliper[] = [
  { id: "red", name: "Racing Red", hex: "#E21B2D", code: "CAL-RED" },
  { id: "yellow", name: "Racing Yellow", hex: "#F0D21A", code: "CAL-YEL" },
  { id: "black", name: "Satin Black", hex: "#1A1B1D", code: "CAL-BLK" },
  { id: "white", name: "PCCB White", hex: "#ECEBE6", code: "CAL-WHT" },
];

export const INTERIORS: Interior[] = [
  { id: "race-tex", name: "Black leather / Race-Tex", hex: "#17181A", code: "76", wash: "#141414" },
  { id: "bordeaux", name: "Bordeaux Red leather", hex: "#7D1B24", code: "JM", wash: "#8A1F27" },
  { id: "slate", name: "Slate Grey leather", hex: "#575D61", code: "PQ", wash: "#5C656A" },
  { id: "cognac", name: "Cognac leather", hex: "#A46A3C", code: "TQ", wash: "#A56F42" },
];

export const STYLING: Styling[] = [
  { id: "weissach", name: "Weissach Package", code: "04C", note: "Exposed carbon fibre on the bonnet, roof and rear wing." },
  { id: "decal", name: "GT3 RS decal set", code: "AMT", note: "Tone-on-tone side script and racing number roundels." },
  { id: "drs", name: "DRS rear wing", code: "PAA", note: "Two-part active rear wing with drag-reduction system." },
];
