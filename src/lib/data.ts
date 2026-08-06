import { unsplash } from "./utils";

export const BRAND = {
  name: "ATLAS",
  sub: "FORGE",
  tagline: "Forge your strongest self",
  city: "Chennai",
  address: "14 Meridian Wharf, Chennai 600004",
  email: "membership@atlasforge.co",
  phone: "+91 44 4000 0114",
};

/**
 * The site is a handful of short pages rather than one long scroll. Visitors
 * arrive wanting a specific fact — what it costs, who coaches, what is on the
 * floor — and a page they can land on beats a section they have to scroll to.
 */
export const NAV = [
  { href: "/ethos", label: "Ethos", blurb: "Why the room is built this way" },
  { href: "/disciplines", label: "Disciplines", blurb: "Six ways to train" },
  { href: "/arsenal", label: "Arsenal", blurb: "What is on the floor" },
  { href: "/coaches", label: "Coaches", blurb: "Forty-two, all salaried" },
  { href: "/membership", label: "Membership", blurb: "Three ways in" },
] as const;

export type Program = {
  id: string;
  index: string;
  title: string;
  discipline: string;
  blurb: string;
  intensity: number;
  duration: string;
  accent: "volt" | "ember" | "amber";
  image: string;
  stats: [string, string][];
};

export const PROGRAMS: Program[] = [
  {
    id: "strength",
    index: "01",
    title: "Strength",
    discipline: "Raw Force",
    blurb:
      "Progressive overload engineered around your skeleton. Compound lifts, tempo work, and a coach who counts every rep that matters.",
    intensity: 0.86,
    duration: "60 min",
    accent: "volt",
    image: unsplash("photo-1534438327276-14e5300c3a48", 1400),
    stats: [
      ["Load", "Heavy"],
      ["Split", "4 day"],
      ["Focus", "Compound"],
    ],
  },
  {
    id: "crossfit",
    index: "02",
    title: "CrossFit",
    discipline: "Constant Variance",
    blurb:
      "Metabolic chaos, choreographed. Every session is a new problem your body has never solved before — and will never forget.",
    intensity: 0.94,
    duration: "45 min",
    accent: "ember",
    image: unsplash("photo-1534258936925-c58bed479fcb", 1400),
    stats: [
      ["Load", "Variable"],
      ["Split", "6 day"],
      ["Focus", "Engine"],
    ],
  },
  {
    id: "hiit",
    index: "03",
    title: "HIIT",
    discipline: "Threshold Burn",
    blurb:
      "Twenty-eight minutes of controlled violence. Intervals calibrated to your lactate curve, tracked to the heartbeat.",
    intensity: 0.98,
    duration: "28 min",
    accent: "ember",
    image: unsplash("photo-1517838277536-f5f99be501cd", 1400),
    stats: [
      ["Load", "Explosive"],
      ["Split", "3 day"],
      ["Focus", "VO₂ max"],
    ],
  },
  {
    id: "powerlifting",
    index: "04",
    title: "Powerlifting",
    discipline: "The Big Three",
    blurb:
      "Squat. Bench. Deadlift. Nothing else. Platform-grade coaching, calibrated plates, and a peak cycle built for meet day.",
    intensity: 0.91,
    duration: "90 min",
    accent: "volt",
    image: unsplash("photo-1571019613454-1cb2f99b2d8b", 1400),
    stats: [
      ["Load", "Maximal"],
      ["Split", "4 day"],
      ["Focus", "1RM"],
    ],
  },
  {
    id: "yoga",
    index: "05",
    title: "Yoga",
    discipline: "Controlled Stillness",
    blurb:
      "Recovery is not rest. Mobility, breath and fascia work in a heated room built to open what heavy training closes.",
    intensity: 0.42,
    duration: "75 min",
    accent: "amber",
    image: unsplash("photo-1544367567-0f2fcb009e0b", 1400),
    stats: [
      ["Load", "Light"],
      ["Split", "Daily"],
      ["Focus", "Mobility"],
    ],
  },
  {
    id: "bodybuilding",
    index: "06",
    title: "Bodybuilding",
    discipline: "Sculpture",
    blurb:
      "Hypertrophy as an art form. Isolation, time under tension, and a mirror that finally tells the truth.",
    intensity: 0.78,
    duration: "70 min",
    accent: "amber",
    image: unsplash("photo-1583454110551-21f2fa2afe61", 1400),
    stats: [
      ["Load", "Moderate"],
      ["Split", "5 day"],
      ["Focus", "Volume"],
    ],
  },
];

export type Equip = {
  id: string;
  name: string;
  kind:
    | "dumbbell"
    | "kettlebell"
    | "plate"
    | "barbell"
    | "rack"
    | "bench"
    | "cable"
    | "bag";
  origin: string;
  spec: string;
  detail: string;
  weight: string;
  /** A real photograph. See PROMPT.md for the sourcing rule. */
  image: string;
};

export const EQUIPMENT: Equip[] = [
  {
    id: "dumbbell",
    name: "Forged Dumbbell",
    kind: "dumbbell",
    origin: "Sheffield, UK",
    spec: "2.5 – 60 kg",
    detail:
      "Single-piece cast head, knurled steel handle, tolerance held to ±0.5%.",
    weight: "60",
    image: unsplash("photo-1638536532686-d610adfc8e5c", 1600),
  },
  {
    id: "barbell",
    name: "Olympic Barbell",
    kind: "barbell",
    origin: "Ohio, USA",
    spec: "20 kg · 1500 lb tensile",
    detail:
      "Bright zinc shaft, dual marks, bronze bushings tuned for a slow, deep whip.",
    weight: "20",
    image: unsplash("photo-1517963879433-6ad2b056d712", 1600),
  },
  {
    id: "plate",
    name: "Calibrated Plate",
    kind: "plate",
    origin: "Eleiko Spec",
    spec: "0.25 – 25 kg",
    detail:
      "Competition steel, powder coat, certified to within ten grams of true.",
    weight: "25",
    image: unsplash("photo-1521804906057-1df8fdb718b7", 1600),
  },
  {
    id: "kettlebell",
    name: "Competition Bell",
    kind: "kettlebell",
    origin: "Riga, Latvia",
    spec: "8 – 48 kg",
    detail:
      "Uniform 35 mm handle across the range so technique never has to change.",
    weight: "48",
    image: unsplash("photo-1601422407692-ec4eeec1d9b3", 1600),
  },
  {
    id: "rack",
    name: "Monolith Rack",
    kind: "rack",
    origin: "In-house",
    spec: "11-gauge · 3×3",
    detail:
      "Laser-cut uprights on a 25 mm pitch, bolted through 40 mm of concrete.",
    weight: "310",
    image: unsplash("photo-1596357395217-80de13130e92", 1600),
  },
  {
    id: "bench",
    name: "Zero-Gap Bench",
    kind: "bench",
    origin: "In-house",
    spec: "17 in · IPF legal",
    detail: "Vinyl over high-density foam, welded frame, no flex under a triple.",
    weight: "48",
    image: unsplash("photo-1623874514711-0f321325f318", 1600),
  },
];

export type Trainer = {
  id: string;
  name: string;
  role: string;
  discipline: string;
  years: string;
  image: string;
  quote: string;
  credentials: string[];
};

export const TRAINERS: Trainer[] = [
  {
    id: "kaya",
    name: "Kaya Renner",
    role: "Head of Strength",
    discipline: "Powerlifting",
    years: "14",
    image: unsplash("photo-1594737625785-a6cbdabd333c", 1000),
    quote: "The bar is honest. It never negotiates and it never lies to you.",
    credentials: ["IPF Coach", "NSCA-CSCS", "3× National Medalist"],
  },
  {
    id: "idris",
    name: "Idris Vale",
    role: "Conditioning Lead",
    discipline: "CrossFit · HIIT",
    years: "11",
    image: unsplash("photo-1567013127542-490d757e51fc", 1000),
    quote: "Your engine is built in the minute after you want to stop.",
    credentials: ["CF-L3", "Sports Science MSc", "Games Regional"],
  },
  {
    id: "noor",
    name: "Noor Farrell",
    role: "Movement Director",
    discipline: "Mobility · Yoga",
    years: "9",
    image: unsplash("photo-1549060279-7e168fcee0c2", 1000),
    quote: "Range of motion is the only asset that compounds while you rest.",
    credentials: ["FRC Mobility Spec.", "E-RYT 500", "Rehab Cert."],
  },
  {
    id: "sol",
    name: "Sol Amara",
    role: "Hypertrophy Coach",
    discipline: "Bodybuilding",
    years: "12",
    image: unsplash("photo-1541534741688-6078c6bfb5c5", 1000),
    quote: "Symmetry is patience made visible. There is no shortcut to it.",
    credentials: ["IFBB Pro Card", "Precision Nutrition", "Contest Prep"],
  },
];

export const GALLERY = [
  {
    id: "g1",
    src: unsplash("photo-1534438327276-14e5300c3a48", 1600),
    title: "The Platform",
    meta: "Level 01 · Strength Hall",
    span: "tall",
  },
  {
    id: "g2",
    src: unsplash("photo-1517836357463-d25dfeac3438", 1600),
    title: "Iron Row",
    meta: "Level 01 · Free Weights",
    span: "wide",
  },
  {
    id: "g3",
    src: unsplash("photo-1581009146145-b5ef050c2e1e", 1600),
    title: "Night Shift",
    meta: "Open 24 hours",
    span: "std",
  },
  {
    id: "g4",
    src: unsplash("photo-1558611848-73f7eb4001a1", 1600),
    title: "The Engine Room",
    meta: "Level 02 · Conditioning",
    span: "std",
  },
  {
    id: "g5",
    src: unsplash("photo-1540497077202-7c8a3999166f", 1600),
    title: "Recovery Suite",
    meta: "Level 03 · Contrast Therapy",
    span: "wide",
  },
  {
    id: "g6",
    src: unsplash("photo-1593079831268-3381b0db4a77", 1600),
    title: "The Cage",
    meta: "Level 02 · Combat",
    span: "tall",
  },
] as const;

export type Transformation = {
  id: string;
  name: string;
  weeks: number;
  program: string;
  before: string;
  after: string;
  metrics: { label: string; from: number; to: number; unit: string }[];
  note: string;
};

export const TRANSFORMATIONS: Transformation[] = [
  {
    id: "t1",
    name: "Marcus O.",
    weeks: 24,
    program: "Strength · Powerlifting",
    before: unsplash("photo-1532384748853-8f54a8f476e2", 900),
    after: unsplash("photo-1583454110551-21f2fa2afe61", 900),
    metrics: [
      { label: "Deadlift", from: 120, to: 245, unit: "kg" },
      { label: "Body fat", from: 26, to: 13, unit: "%" },
      { label: "Lean mass", from: 61, to: 74, unit: "kg" },
    ],
    note: "Two sessions a week, twenty-four weeks, zero missed check-ins.",
  },
  {
    id: "t2",
    name: "Anaya R.",
    weeks: 18,
    program: "HIIT · Hypertrophy",
    before: unsplash("photo-1546483875-ad9014c88eba", 900),
    after: unsplash("photo-1594737625785-a6cbdabd333c", 900),
    metrics: [
      { label: "VO₂ max", from: 32, to: 49, unit: "" },
      { label: "Resting HR", from: 78, to: 52, unit: "bpm" },
      { label: "Back squat", from: 40, to: 105, unit: "kg" },
    ],
    note: "Came in for the cardio. Stayed for a triple-bodyweight deadlift.",
  },
  {
    id: "t3",
    name: "Dev K.",
    weeks: 32,
    program: "Bodybuilding",
    before: unsplash("photo-1605296867304-46d5465a13f1", 900),
    after: unsplash("photo-1571019613454-1cb2f99b2d8b", 900),
    metrics: [
      { label: "Lean mass", from: 58, to: 76, unit: "kg" },
      { label: "Body fat", from: 22, to: 9, unit: "%" },
      { label: "Bench", from: 55, to: 130, unit: "kg" },
    ],
    note: "Eight months of unglamorous consistency. The photo is the receipt.",
  },
];

export type Plan = {
  id: string;
  name: string;
  price: number;
  cadence: string;
  tagline: string;
  features: string[];
  featured?: boolean;
  badge?: string;
};

export const PLANS: Plan[] = [
  {
    id: "core",
    name: "Core",
    price: 89,
    cadence: "month",
    tagline: "Full floor access, on your own terms.",
    features: [
      "24/7 access to all three floors",
      "Unlimited open-gym training",
      "Body composition scan, quarterly",
      "Recovery suite — 2 sessions monthly",
      "Guest pass, one per month",
    ],
  },
  {
    id: "forge",
    name: "Forge",
    price: 189,
    cadence: "month",
    tagline: "Coaching, programming and the room to use both.",
    features: [
      "Everything in Core",
      "Unlimited coached group sessions",
      "Personalised 12-week programming",
      "Monthly 1:1 with a lead coach",
      "Full recovery & contrast therapy",
      "Nutrition protocol and review",
      "Priority platform booking",
    ],
    featured: true,
    badge: "Most chosen",
  },
  {
    id: "atlas",
    name: "Atlas",
    price: 420,
    cadence: "month",
    tagline: "A private team, built around one athlete.",
    features: [
      "Everything in Forge",
      "Two private sessions weekly",
      "Dedicated coach and physio pair",
      "Bloodwork panel twice yearly",
      "Off-hours private floor access",
      "Competition prep and cornering",
      "Two transferable guest memberships",
    ],
  },
];

export const TESTIMONIALS = [
  {
    id: "q1",
    quote:
      "I have trained in eleven cities. This is the first floor that felt designed rather than filled — every plate calibrated, every coach present.",
    name: "Rhea Kapoor",
    role: "National Weightlifter",
    image: unsplash("photo-1549060279-7e168fcee0c2", 320),
  },
  {
    id: "q2",
    quote:
      "The programming found a weakness in my hips that four physios had missed. Six weeks later I pulled a lifetime best.",
    name: "Tomás Iyer",
    role: "Member, 3 years",
    image: unsplash("photo-1567013127542-490d757e51fc", 320),
  },
  {
    id: "q3",
    quote:
      "It is quiet at 5am and it is quiet at midnight. That is not an accident — they cap the floor so the room never owns you.",
    name: "Leyla Sarin",
    role: "Founder, Meridian Studio",
    image: unsplash("photo-1546483875-ad9014c88eba", 320),
  },
  {
    id: "q4",
    quote:
      "I came back from a torn ACL here. The coaches read my scans before they wrote a single set. Nobody else does that.",
    name: "Daniel Okoye",
    role: "Semi-pro Footballer",
    image: unsplash("photo-1541534741688-6078c6bfb5c5", 320),
  },
  {
    id: "q5",
    quote:
      "Luxury usually means soft. Here it means the equipment never fails you and the coaching never flatters you.",
    name: "Mira Chandran",
    role: "Member, 5 years",
    image: unsplash("photo-1594737625785-a6cbdabd333c", 320),
  },
];

export const STATS = [
  { value: 24, suffix: "/7", label: "Floor access" },
  { value: 3, suffix: "", label: "Training levels" },
  { value: 42, suffix: "", label: "Coaches on staff" },
  { value: 96, suffix: "%", label: "Retain past year one" },
];

export const MANIFESTO = [
  "We do not sell motivation.",
  "We build the room where it becomes unnecessary.",
];
