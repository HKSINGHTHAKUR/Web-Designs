export type PorscheModel = {
  id: string;
  name: string;
  family: string;
  code: string;
  image: string;
  alt: string;
  position: string;
  theme: "red" | "ice" | "white" | "amber" | "graphite" | "volt";
  kicker: string;
  title: string;
  copy: string;
  power: string;
  powerKw: string;
  torque: string;
  zero: string;
  top: string;
  detailLabel: string;
  detailValue: string;
  detailNote: string;
  specs: { label: string; value: string; unit: string; note: string }[];
  layout: "left" | "right" | "center" | "low";
};

export const MODELS: PorscheModel[] = [
  {
    id: "gt3-rs",
    name: "911 GT3 RS",
    family: "911",
    code: "992 · 2022",
    image: "/images/model-gt3rs.webp",
    alt: "Porsche 911 GT3 RS (992) in grey, rear three-quarter view, fitted with the large swan-neck rear wing",
    position: "50% 52%",
    theme: "red",
    kicker: "Track weapon / Naturally aspirated",
    title: "Downforce,\nwith a number plate.",
    copy: "A road-legal race car built around one idea: use every surface to push the tyres into the circuit. The 4.0-litre flat-six screams to 9,000 rpm while active aero keeps the chassis planted.",
    power: "525",
    powerKw: "386 kW",
    torque: "465 Nm",
    zero: "3.2 s",
    top: "296 km/h",
    detailLabel: "Peak downforce",
    detailValue: "860 kg",
    detailNote: "At 285 km/h",
    specs: [
      { label: "Power", value: "525", unit: "PS", note: "386 kW · at 8,500 rpm" },
      { label: "0–100 km/h", value: "3.2", unit: "s", note: "With PDK" },
      { label: "Top speed", value: "296", unit: "km/h", note: "7th gear" },
      { label: "Redline", value: "9,000", unit: "rpm", note: "4,000 cc flat-six" },
    ],
    layout: "left",
  },
  {
    id: "turbo-s",
    name: "911 Turbo S",
    family: "911",
    code: "992 · 2020",
    image: "/images/model-turbo-s.webp",
    alt: "Porsche 911 Turbo S (992) in silver under cool exhibition lighting, front three-quarter view",
    position: "52% 50%",
    theme: "ice",
    kicker: "Everyday icon / Twin-turbo flat-six",
    title: "The quiet\nbetween two storms.",
    copy: "Wider, calmer, faster than it has any right to be. Two variable-turbine chargers, active all-wheel drive and an eight-speed PDK turn brutal acceleration into something almost serene.",
    power: "650",
    powerKw: "478 kW",
    torque: "800 Nm",
    zero: "2.7 s",
    top: "330 km/h",
    detailLabel: "Torque plateau",
    detailValue: "800 Nm",
    detailNote: "2,500–4,000 rpm",
    specs: [
      { label: "Power", value: "650", unit: "PS", note: "478 kW · at 6,750 rpm" },
      { label: "0–100 km/h", value: "2.7", unit: "s", note: "With Sport Chrono" },
      { label: "Top speed", value: "330", unit: "km/h", note: "Summer tyres" },
      { label: "Torque", value: "800", unit: "Nm", note: "3,745 cc twin-turbo" },
    ],
    layout: "right",
  },
  {
    id: "taycan",
    name: "Taycan Turbo S",
    family: "Taycan",
    code: "J1 II · 2024",
    image: "/images/model-taycan.webp",
    alt: "Porsche Taycan Turbo S in white on a dark exhibition stage, front three-quarter view",
    position: "50% 52%",
    theme: "white",
    kicker: "Electric athlete / 800-volt architecture",
    title: "Silence,\nrecalibrated.",
    copy: "No pistons. No delay. Just 700 kW of overboost, a two-speed rear gearbox and a chassis that turns two tonnes of electric grand tourer into a scalpel.",
    power: "952",
    powerKw: "700 kW",
    torque: "1,110 Nm",
    zero: "2.4 s",
    top: "260 km/h",
    detailLabel: "Peak overboost",
    detailValue: "700 kW",
    detailNote: "With Launch Control",
    specs: [
      { label: "Overboost", value: "952", unit: "PS", note: "700 kW · Launch Control" },
      { label: "0–100 km/h", value: "2.4", unit: "s", note: "With Launch Control" },
      { label: "Top speed", value: "260", unit: "km/h", note: "Electronically limited" },
      { label: "Battery", value: "105", unit: "kWh", note: "Gross · 800 V" },
    ],
    layout: "left",
  },
  {
    id: "gt4-rs",
    name: "718 Cayman GT4 RS",
    family: "718",
    code: "982 · 2021",
    image: "/images/model-gt4rs.webp",
    alt: "Porsche 718 Cayman GT4 RS with Manthey racing livery under dramatic exhibition lights, rear three-quarter view",
    position: "50% 50%",
    theme: "amber",
    kicker: "Mid-engined scalpel / GT3 engine",
    title: "Light on its feet.\nHeavy on intent.",
    copy: "Porsche took the engine from the 911 GT3, bolted it behind the seats and stripped the Cayman to its essentials. The result is a rear wing with a car attached.",
    power: "500",
    powerKw: "368 kW",
    torque: "450 Nm",
    zero: "3.4 s",
    top: "315 km/h",
    detailLabel: "Nürburgring",
    detailValue: "7:04.5",
    detailNote: "Nordschleife · 20.6 km",
    specs: [
      { label: "Power", value: "500", unit: "PS", note: "368 kW · at 8,400 rpm" },
      { label: "0–100 km/h", value: "3.4", unit: "s", note: "With PDK" },
      { label: "Top speed", value: "315", unit: "km/h", note: "On a closed circuit" },
      { label: "Redline", value: "9,000", unit: "rpm", note: "4,000 cc flat-six" },
    ],
    layout: "right",
  },
  {
    id: "panamera",
    name: "Panamera Turbo S E-Hybrid",
    family: "Panamera",
    code: "971 · 2021",
    image: "/images/model-panamera.webp",
    alt: "Porsche Panamera Turbo S E-Hybrid Sport Turismo in dark grey, low rear three-quarter view",
    position: "50% 56%",
    theme: "graphite",
    kicker: "Four seats / Hybrid V8 Gran Turismo",
    title: "Four seats.\nOne obsession.",
    copy: "A long-roof grand tourer with a twin-turbo V8, an electric motor and enough torque to bend the horizon. It carries people and luggage without ever apologising for the pace.",
    power: "700",
    powerKw: "515 kW",
    torque: "870 Nm",
    zero: "3.2 s",
    top: "315 km/h",
    detailLabel: "System torque",
    detailValue: "870 Nm",
    detailNote: "V8 + electric motor",
    specs: [
      { label: "System power", value: "700", unit: "PS", note: "515 kW combined" },
      { label: "0–100 km/h", value: "3.2", unit: "s", note: "Sport Chrono" },
      { label: "Top speed", value: "315", unit: "km/h", note: "Sport Turismo" },
      { label: "System torque", value: "870", unit: "Nm", note: "4,000 cc V8 PHEV" },
    ],
    layout: "left",
  },
  {
    id: "macan",
    name: "Macan Turbo Electric",
    family: "Macan",
    code: "XAB · 2024",
    image: "/images/model-macan.webp",
    alt: "Porsche Macan Turbo Electric in grey, front three-quarter view",
    position: "50% 48%",
    theme: "volt",
    kicker: "All-electric SUV / 800-volt performance",
    title: "The family car\nwith a launch button.",
    copy: "A daily SUV with 1,130 Nm on tap. The Macan Turbo Electric pairs 800-volt charging with a chassis that hides its mass until you look at the horizon in the mirror.",
    power: "639",
    powerKw: "470 kW",
    torque: "1,130 Nm",
    zero: "3.3 s",
    top: "260 km/h",
    detailLabel: "DC fast charge",
    detailValue: "21 min",
    detailNote: "10–80% · up to 270 kW",
    specs: [
      { label: "Overboost", value: "639", unit: "PS", note: "470 kW · Launch Control" },
      { label: "0–100 km/h", value: "3.3", unit: "s", note: "With Launch Control" },
      { label: "Top speed", value: "260", unit: "km/h", note: "Summer tyres" },
      { label: "Torque", value: "1,130", unit: "Nm", note: "With Launch Control" },
    ],
    layout: "right",
  },
];
