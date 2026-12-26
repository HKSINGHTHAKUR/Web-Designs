export type Era = {
  id: string;
  year: string;
  title: string;
  car: string;
  category: string;
  copy: string;
  fact: string;
  factLabel: string;
  image: string;
  alt: string;
  tone: "light" | "dark" | "red";
  layout: "left" | "right";
  position: string;
  archive?: boolean;
};

export const HERITAGE: Era[] = [
  {
    id: "550",
    year: "1953",
    title: "Small car.\nLarge trouble.",
    car: "550 Spyder",
    category: "Lightweight beginnings",
    copy: "A 1.5-litre air-cooled flat-four, a featherweight chassis and a lesson that still shapes every Porsche: less mass is more speed. The 550 turns a small roadster into a giant killer.",
    fact: "550",
    factLabel: "kg of automotive minimalism",
    image: "/images/heritage-550.webp",
    alt: "Silver Porsche 550 Spyder cornering on a circuit with two helmeted drivers",
    tone: "light",
    layout: "left",
    position: "50% 55%",
  },
  {
    id: "904",
    year: "1964",
    title: "The shape\nof things to come.",
    car: "904 Carrera GTS",
    category: "Mid-engine clarity",
    copy: "A fibreglass coupe built for both road and racetrack. Low, light and aerodynamically clean, the 904 takes the mid-engine idea and makes it a Porsche signature.",
    fact: "0.68",
    factLabel: "metres of roof height",
    image: "/images/heritage-904.webp",
    alt: "Silver Porsche 904 Carrera GTS racing on a circuit",
    tone: "dark",
    layout: "right",
    position: "55% 50%",
    archive: true,
  },
  {
    id: "917",
    year: "1970",
    title: "First overall.\nForever.",
    car: "917 KH",
    category: "Le Mans, finally ours",
    copy: "Porsche had won classes at Le Mans. In 1970 it won the race. The 917 KH of Hans Herrmann and Richard Attwood led home a 1–2 finish and a 4.5-litre flat-12 howl.",
    fact: "01",
    factLabel: "first outright Le Mans win",
    image: "/images/heritage-917.webp",
    alt: "Porsche 917-20 in pink livery displayed at the 70 Years Porsche Sports Car exhibition in Berlin",
    tone: "red",
    layout: "left",
    position: "50% 52%",
  },
  {
    id: "956",
    year: "1982",
    title: "Air, bent\nto our will.",
    car: "956",
    category: "Ground-effect prototype",
    copy: "An aluminium monocoque, ground-effect underbody and a turbocharged flat-six. The 956 brings the laboratory to endurance racing and wins Le Mans on its debut in 1982.",
    fact: "7",
    factLabel: "straight Le Mans wins, 1981–1987",
    image: "/images/heritage-956.webp",
    alt: "Orange Jägermeister-liveried Porsche 956 racing at speed",
    tone: "dark",
    layout: "right",
    position: "50% 50%",
    archive: true,
  },
  {
    id: "962",
    year: "1987",
    title: "The people's\nprototype.",
    car: "962 C",
    category: "Customer racing, perfected",
    copy: "Robust, fast and built for privateers. The 962 turns Porsche's factory know-how into a machine that customers can buy, run and win with — on both sides of the Atlantic.",
    fact: "962",
    factLabel: "the prototype that raced everywhere",
    image: "/images/heritage-962.webp",
    alt: "White and blue Rothmans-liveried Porsche 962 C on display",
    tone: "light",
    layout: "left",
    position: "50% 50%",
  },
  {
    id: "919",
    year: "2017",
    title: "Hybrid.\nAnd hungry.",
    car: "919 Hybrid",
    category: "Three straight at La Sarthe",
    copy: "A turbocharged V4, two energy-recovery systems and a chassis built to race for 24 hours. The 919 wins Le Mans in 2015, 2016 and 2017, then evolves into an unrestricted record machine.",
    fact: "3",
    factLabel: "consecutive Le Mans wins, 2015–2017",
    image: "/images/heritage-919.webp",
    alt: "Porsche 919 Hybrid on the Porsche stand at the Geneva motor show",
    tone: "dark",
    layout: "right",
    position: "50% 55%",
  },
  {
    id: "963",
    year: "2023",
    title: "The next\nlap starts now.",
    car: "963",
    category: "LMDh · the hybrid era continues",
    copy: "Porsche returns to the top class at Le Mans with a customer-ready LMDh prototype. The 963 carries the hybrid lesson of the 919 into a new generation of endurance racing.",
    fact: "963",
    factLabel: "the chapter being written",
    image: "/images/heritage-963.webp",
    alt: "Porsche 963 LMDh prototype in white and red Penske livery on a display stage",
    tone: "red",
    layout: "left",
    position: "50% 52%",
  },
];
