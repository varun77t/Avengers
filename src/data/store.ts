import type { GarmentType } from "@/lib/garments";

/**
 * ─────────────────────────────────────────────────────────────
 *  Make it yours: brand, copy and products all live in this file.
 * ─────────────────────────────────────────────────────────────
 */
export const STORE = {
  /** Shown in the header and as the giant cut-out word. Short words (3–6 letters) work best. */
  brand: "VERA",
  season: "Autumn 26",
  collection: "The Autumn Rail",
  currency: "$",
  freeShippingOver: 200,
  returnsDays: 30,
  /** Photo revealed through the letters. null = generated studio scene. e.g. "/images/studio.jpg" */
  studioImage: null as string | null,
  studio: {
    place: "The studio, Lisbon",
    days: "Thursday to Saturday",
    hours: "11:00 – 19:00",
  },
  socials: [
    { label: "Instagram", href: "#" },
    { label: "Pinterest", href: "#" },
    { label: "Journal", href: "#" },
  ],
};

/**
 * Editorial sections between the rail and the shop. Every `image` is your own
 * photo (put it in /public/images); leave it null to show a drawn placeholder.
 */
export const EDITORIAL = {
  /** full-screen photo revealed by shrinking tiles */
  street: {
    image: null as string | null, // landscape, e.g. 1920 × 1280
    title: ["Out early,", "home late."],
    productId: "coat-coal",
  },
  /** one look on the figure, with a "shop the look" card */
  worn: {
    image: null as string | null, // transparent PNG of a person, 800 × 2000
    label: "Lookbook — 01",
    title: ["Lived in,", "not dressed up."],
    body: "The chore jacket over a white tee and wide wool trousers. It's the outfit we reach for most, so it's the one we shot.",
    productId: "chore-olive",
    note: "Olive canvas, garment-dyed",
    /** where the tappable dot sits on the photo (percent of its width / height) */
    hotspot: { x: 56, y: 31 },
  },
  /** text shown once the letters have zoomed into the studio photo */
  studio: {
    body: "Every piece begins on one table: a paper pattern, a length of cloth and a pair of shears. We cut a few hundred at a time and repair them for as long as you keep them.",
    productId: "cord-rust",
  },
  /** sideways-scrolling photo gallery */
  gallery: {
    label: "Around town",
    title: ["Made for", "the everyday."],
    items: [
      { image: null as string | null, title: "Before the first coffee", productId: "crew-ink" },
      { image: null as string | null, title: "Wind off the water", productId: "hoodie-oat" },
      { image: null as string | null, title: "When the rain stops", productId: "mock-ash" },
      { image: null as string | null, title: "Against the courtyard wall", productId: "camp-stone" },
      { image: null as string | null, title: "Every cloth, one table", productId: null as string | null },
    ],
  },
};

export type Product = {
  id: string;
  name: string;
  color: string;
  hex: string;
  /** Background tint of the detail view. Optional: worked out from `hex` when left out. */
  backdrop?: string;
  type: GarmentType;
  category: string;
  price: number;
  desc: string;
  material: string;
  fit: string;
  madeIn: string;
  sizes: string[];
  soldOut?: string[];
  /** Your own photos (put files in /public/images). Leave null to use generated art. */
  images: { front: string | null; back: string | null; look: string | null };
};

const noImages = { front: null, back: null, look: null };

export const PRODUCTS: Product[] = [
  {
    id: "hoodie-oat",
    name: "Hoodie",
    color: "Oat",
    hex: "#cdbfa8",
    backdrop: "#e6ddce",
    type: "hoodie",
    category: "Jersey",
    price: 120,
    desc: "Dense loopback cotton and a lined hood that keeps its shape. Nothing printed on it, nothing to fiddle with.",
    material: "Loopback cotton, 460 gsm",
    fit: "Boxy, dropped shoulder",
    madeIn: "Portugal",
    sizes: ["XS", "S", "M", "L", "XL"],
    images: noImages,
  },
  {
    id: "overshirt-bone",
    name: "Overshirt",
    color: "Bone",
    hex: "#e4ddcf",
    backdrop: "#e7e2d7",
    type: "shirt",
    category: "Shirting",
    price: 145,
    desc: "Cut like a light jacket: two flap pockets, a box pleat at the back, and a twill that softens with every wash.",
    material: "Cotton twill, 320 gsm",
    fit: "Relaxed, hip length",
    madeIn: "Portugal",
    sizes: ["S", "M", "L", "XL"],
    images: noImages,
  },
  {
    id: "camp-stone",
    name: "Camp Shirt",
    color: "Stone",
    hex: "#8e8c88",
    backdrop: "#dededa",
    type: "camp",
    category: "Shirting",
    price: 110,
    desc: "Washed linen with a flat, open collar. Button it to the top or wear it loose over a tee.",
    material: "Washed linen",
    fit: "Straight, long sleeve",
    madeIn: "Lithuania",
    sizes: ["XS", "S", "M", "L", "XL"],
    soldOut: ["XL"],
    images: noImages,
  },
  {
    id: "chore-olive",
    name: "Chore Jacket",
    color: "Olive",
    hex: "#5f6642",
    backdrop: "#dcdecf",
    type: "chore",
    category: "Outerwear",
    price: 185,
    desc: "Three patch pockets and corozo buttons. Made for work, worn for everything else.",
    material: "Cotton canvas, 12 oz",
    fit: "Boxy, hip length",
    madeIn: "Portugal",
    sizes: ["S", "M", "L", "XL"],
    images: noImages,
  },
  {
    id: "coat-coal",
    name: "Field Coat",
    color: "Coal",
    hex: "#2e2f31",
    backdrop: "#d9d7d4",
    type: "coat",
    category: "Outerwear",
    price: 290,
    desc: "A long, quiet coat in brushed wool. Notched collar, deep pockets, a half belt at the back.",
    material: "Brushed wool blend",
    fit: "Relaxed, knee length",
    madeIn: "Italy",
    sizes: ["S", "M", "L", "XL"],
    soldOut: ["S"],
    images: noImages,
  },
  {
    id: "crew-ink",
    name: "Crew Knit",
    color: "Ink",
    hex: "#2a3350",
    backdrop: "#d8dbe1",
    type: "knit",
    category: "Knitwear",
    price: 160,
    desc: "Lambswool knitted on old flatbed machines, finished by hand at the collar.",
    material: "Lambswool",
    fit: "Regular, ribbed hem",
    madeIn: "Scotland",
    sizes: ["XS", "S", "M", "L", "XL"],
    images: noImages,
  },
  {
    id: "cord-rust",
    name: "Cord Jacket",
    color: "Rust",
    hex: "#b0532b",
    backdrop: "#ecdbcd",
    type: "cord",
    category: "Outerwear",
    price: 210,
    desc: "Wide-wale corduroy that fades where you wear it most. Gets better the longer you keep it.",
    material: "Cotton corduroy, 8 wale",
    fit: "Boxy, cropped",
    madeIn: "Portugal",
    sizes: ["S", "M", "L", "XL"],
    images: noImages,
  },
  {
    id: "mock-ash",
    name: "Mock Knit",
    color: "Ash",
    hex: "#9b9a97",
    backdrop: "#dfdedb",
    type: "mock",
    category: "Knitwear",
    price: 150,
    desc: "A soft mock neck in fine merino, light enough to wear under the coat all winter.",
    material: "Extra-fine merino",
    fit: "Slim, mock neck",
    madeIn: "Italy",
    sizes: ["XS", "S", "M", "L"],
    images: noImages,
  },
];
