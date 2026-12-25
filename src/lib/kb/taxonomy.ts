/**
 * Builds departments → brands → models automatically from panel products.
 * Nothing here is hard-coded per product: a new brand or model uploaded in the
 * panel shows up on its own, with its own page and counts.
 */
import type { Product, WorldSlug } from "@/lib/commerce/types";

export type DeptSlug =
  | "collections"
  | "rare-bags"
  | "jewellery"
  | "clothing-shoes"
  | "accessories"
  | "personalization";

export interface Dept {
  slug: DeptSlug;
  title: string;
  ar: string;
  sub: string;
  world: WorldSlug;
}

export const DEPTS: Dept[] = [
  { slug: "collections", title: "Timepieces", ar: "الساعات", sub: "Same-day delivery in Dubai, Abu Dhabi & Istanbul", world: "collections" },
  { slug: "rare-bags", title: "Rare Bags", ar: "حقائب نادرة", sub: "Same-day delivery in Dubai", world: "rare-bags" },
  { slug: "jewellery", title: "Jewellery", ar: "المجوهرات", sub: "18K gold · same-day delivery in Dubai", world: "jewellery" },
  { slug: "clothing-shoes", title: "Clothing & Shoes", ar: "ملابس وأحذية", sub: "Same-day delivery in Dubai", world: "old-money" },
  { slug: "accessories", title: "Accessories", ar: "إكسسوارات", sub: "Belts · sunglasses · charms · key rings · phone cases", world: "accessories" },
  { slug: "personalization", title: "Personalization", ar: "التخصيص", sub: "Straps and rings that fit your exact model", world: "personalization" },
];

export const deptBySlug = (s: string) => DEPTS.find((d) => d.slug === s);
export const deptByWorld = (w: WorldSlug) => DEPTS.find((d) => d.world === w);

export const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Known model names, longest first per brand family, so "Kelly Pochette" wins over "Kelly". */
const MODELS: string[] = [
  // Hermès
  "Birkin Cargo", "Shadow Birkin", "Shoulder Birkin", "Birkin", "Kelly Pochette", "Kelly Cut", "Kelly Lakis",
  "Kelly Doll", "Kelly Messenger", "Kelly Elan", "Kelly Danse", "Mini Kelly", "Kelly", "Constance", "Picotin",
  "Evelyne", "Lindy", "Herbag", "Garden Party", "Bolide", "Hac à Dos", "Haut à Courroies", "Geta", "Roulis",
  // Chanel
  "Classic 11.12", "Classic Flap", "Classic Jumbo", "Classic Mini", "Chanel 22", "22 Bag", "31 Bag", "Boy Bag",
  "Vanity", "Top Handle", "Drawstring",
  // Goyard
  "Saint Louis", "Anjou", "Artois", "Saint Léger", "Bourget", "Muse Vanity", "Mini Hobo", "Hobo", "Boston", "Dome",
  "Belvedere", "Cap-Vert", "Rouette",
  // Loro Piana / travel
  "Extra Pouch", "Extra Bag", "Extra Backpack", "L19", "LP19", "L27", "L33", "Rolling Trunk", "Horizon",
  "Essential", "Original", "Classic Cabin",
  // Watches
  "Daytona", "Submariner", "GMT-Master II", "Day-Date", "Datejust", "Oyster Perpetual", "Sky-Dweller",
  "Yacht-Master", "Explorer", "Air-King", "Nautilus", "Aquanaut", "Calatrava", "Grand Complications",
  "Twenty~4", "Royal Oak Offshore", "Royal Oak Concept", "Royal Oak", "Code 11.59", "Santos", "Tank",
  "Ballon Bleu", "Panthère", "Panthere", "Baignoire", "Ronde", "Speedmaster", "Seamaster", "Big Bang",
  "Limelight",
  // Jewellery
  "Vintage Alhambra", "Sweet Alhambra", "Magic Alhambra", "Alhambra", "Perlée", "Perlee", "Frivole", "Flora",
  "Fauna", "Lucky Spring", "Lucky Animals", "Love", "Juste un Clou", "Clash", "Trinity", "Serpenti", "B.Zero1",
  "Possession", "Tennis",
  // Shoes
  "Chypre", "Oran", "Oasis", "Izmir", "Bouncing", "Giulia", "Kelly Sandal", "Triple Stitch", "Summer Walk",
  "Open Walk", "Babouche", "Lift Slip", "360",
];

const RM_RE = /\bRM\s?-?\s?(\d{2,3})(?:[-\s](\d{2}))?/i;

export function modelOf(p: Product): string {
  const meta = String(p.filterMeta?.model || "").trim();
  if (meta) return /^\d{2,3}-\d{2}$/.test(meta) && /richard mille/i.test(p.brand) ? `RM ${meta}` : meta;
  const name = `${p.rawName || p.name}`;
  const rm = name.match(RM_RE);
  if (rm) return `RM ${rm[1]}${rm[2] ? `-${rm[2]}` : ""}`.toUpperCase();
  const fold = (x: string) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const low = fold(name);
  for (const m of MODELS) {
    const re = new RegExp(`(^|[^a-z])${fold(m).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z]|$)`);
    if (re.test(low)) {
      if (m === "Panthere") return "Panthère";
      if (m === "Perlee") return "Perlée";
      return m;
    }
  }
  // Fallback: first two meaningful words after the brand
  const rest = name.replace(new RegExp(p.brand || "^$", "i"), "").trim().split(/\s+/).slice(0, 2).join(" ");
  return rest || "Other";
}

const TRAVEL_RE = /\b(trunk|trolley|luggage|suitcase|horizon|rimowa|bourget|cabin|check-in|rolling)\b/i;
export const isTravel = (p: Product) => p.world === "rare-bags" && TRAVEL_RE.test(p.rawName || p.name);

/** Accessory sub-categories; a tile switches from SOON to its own photo once one product exists. */
export const ACC_CATS = [
  { slug: "belts", title: "Belts", re: /\bbelt\b/i },
  { slug: "sunglasses", title: "Sunglasses", re: /\b(sunglass|glasses|eyewear)\w*/i },
  { slug: "bag-charms", title: "Bag Charms", re: /\b(charm|rodeo|twilly)\b/i },
  { slug: "key-rings", title: "Key Rings", re: /\b(key ?ring|keychain|key holder)\b/i },
  { slug: "phone-cases", title: "Phone Cases & MagSafe", re: /\b(phone|iphone|magsafe|case)\b/i },
  { slug: "wallets", title: "Wallets & Card Holders", re: /\b(wallet|card holder|cardholder|calvi|bearn)\b/i },
  { slug: "scarves", title: "Scarves", re: /\b(scarf|scarves|carré|carre|shawl)\b/i },
  { slug: "home", title: "Home Accessories", re: /\b(plates?|bowls?|cups?|mugs?|trays?|vases?|candles?|cushions?|pillows?|blankets?|plaid|tableware|dinnerware|teapot|ashtray|home|decor)\b/i },
] as const;

/** Panel collection → accessory sub-category (wins over the name guess). */
const ACC_BY_COLLECTION: Record<string, string> = {
  belts: "belts", sunglasses: "sunglasses", "bag charms": "bag-charms", "key rings": "key-rings", keychains: "key-rings",
  "phone cases": "phone-cases", "phone cases & magsafe": "phone-cases", magsafe: "phone-cases",
  wallets: "wallets", "wallets & card holders": "wallets", scarves: "scarves",
  "home accessories": "home", home: "home", tableware: "home",
};

export function accCatOf(p: Product): string {
  const byCol = ACC_BY_COLLECTION[(p.filterMeta?.collection || "").toLowerCase().trim()];
  if (byCol) return byCol;
  const t = `${p.filterMeta?.type || ""} ${p.rawName}`;
  return ACC_CATS.find((c) => c.re.test(t))?.slug || "other";
}

export interface Group {
  key: string;
  label: string;
  count: number;
  cover: Product;
  items: Product[];
}

export function groupBy(products: Product[], keyOf: (p: Product) => string): Group[] {
  const map = new Map<string, Group>();
  for (const p of products) {
    const label = keyOf(p) || "Other";
    const key = slugify(label);
    const g = map.get(key) || { key, label, count: 0, cover: p, items: [] };
    g.count++;
    g.items.push(p);
    // Prefer a cover with a transparent PNG/WebP
    const score = (x: Product) =>
      (/\.(png|webp)/i.test(x.coverImage) ? 2 : 0) +
      (/custom|picto|patch|graffiti|stud|clou|doll|rodeo|shadow|faubourg|cargo|lucky|limited/i.test(x.rawName) ? 0 : 1);
    if (score(p) > score(g.cover)) g.cover = p;
    map.set(key, g);
  }
  return [...map.values()].sort((a, b) => b.count - a.count);
}

// Dior and Chanel jewellery on the site are 925 silver pieces (owner's rule), whatever the name says.
const SILVER_BRANDS = /^(dior|chanel)\b/i;
export const isSilver = (p: Product) =>
  p.world === "jewellery" &&
  (/\b(925|silver|moissanite|mossanite|zirconia)\b/i.test(p.rawName || p.name) || SILVER_BRANDS.test(p.brand || "") || SILVER_BRANDS.test(p.rawName || p.name));
const CLOTHING_RE = /\b(shirt|t-shirt|polo|jacket|coat|sweater|knit|cardigan|trousers|pants|jeans|shorts|hoodie|dress|skirt|blazer|vest|gilet)\b/i;
export const isClothing = (p: Product) => p.world === "old-money" && CLOTHING_RE.test(p.rawName || p.name);

export const brandOf = (p: Product) =>
  isTravel(p) ? "Travel" : isSilver(p) && !SILVER_BRANDS.test(p.brand || "") ? "925 Silver" : p.brand || "Other";

const GENERIC = ["other", "rare bags", "bags", "jewellery", "jewelry", "old money", "timepieces", "clothing & shoes", "accessories", "personalization"];
export function brandsIn(products: Product[]) {
  return groupBy(products, brandOf).filter((g) => !GENERIC.includes(g.label.toLowerCase()));
}

export function modelsIn(products: Product[]) {
  return groupBy(products, modelOf);
}

/** Gender from panel metadata; if the panel has none, a careful guess from the name. */
const HER: Partial<Record<WorldSlug, RegExp>> = {
  collections: /\b(lady|ladies|women|limelight|baignoire|panth[eè]re|pink|purple|rose dial|2[0-9] ?mm|3[0-4] ?mm|aquanaut luce|twenty~?4|happy|rm ?07|rm ?037|rm ?71|rendez-vous|heure h|la d|chanel|bonbon|constellation 29)\b/i,
  "rare-bags": /\b(birkin|kelly|constance|picotin|lindy|evelyne|garden party|bolide|classic|flap|vanity|22 bag|31 bag|boy|muse|hobo|anjou|saint louis|drawstring|raffia|shopping|charm|mini)\b/i,
  "old-money": /\b(oran|oasis|santorini|giulia|kelly|women|lady|heel|heeled|pump|pumps|ballerina|slingback|mary jane|kitten|miss|rose|pink|chanel)\b/i,
};
const HIM: Partial<Record<WorldSlug, RegExp>> = {
  // men's bags and travel pieces; every other bag is a women's bag
  "rare-bags": /\b(hac|haut [aà] courroies|messenger|backpack|briefcase|d[eé]p[eê]ches|plumet|extra backpack|cap-vert|belvedere|keepall|christopher|avenue|district|discovery|horizon|trunk|trolley|suitcase|rolling|duffle|duffel|weekender|travel|boston|boeing|croisi[eè]re|r\.?m\.?s\.?|rimowa|steamer|s-lock|pochette voyage|amb[eé]rieu|sac plat|cabin)\b/i,
};
export function genderOf(p: Product): "men" | "women" | "" {
  const g = `${p.filterMeta?.gender || ""} ${p.specs?.gender || ""}`.toLowerCase();
  if (/wom|kad|lady|her/.test(g)) return "women";
  if (/\bmen\b|erkek|him/.test(g)) return "men";
  const n = p.rawName || p.name || "";
  if (p.world === "rare-bags" && /\bchanel\b.*\bbackpack\b/i.test(n)) return "women";
  // women's bags whose names contain words used for men's pieces
  if (p.world === "rare-bags" && /\bloro piana\b/i.test(n) && !/\b(messenger|backpack|briefcase|travel|duffle|weekender)\b/i.test(n)) return "women";
  if (p.world === "rare-bags" && /\b(side trunk|petit sac plat|petite malle|nano)\b/i.test(n)) return "women";
  if (HIM[p.world]?.test(n)) return "men";
  if (HER[p.world]?.test(n)) return "women";
  if (p.world === "rare-bags") return "women";
  return p.world === "collections" || p.world === "old-money" ? "men" : "";
}

export const isNew = (p: Product, idx: number) => idx < 8;

/** Straps, volume rings and similar parts (vs. complete custom watches) in Personalization. */
export const isPart = (p: Product) =>
  /\b(straps?|volume rings?|bezels?|charms?|rodeo)\b/i.test(p.rawName) &&
  !/\b(watch|dial|ronde|tank|santos|baignoire|ballon|panth[eè]re|de cartier|royal oak|nautilus|aquanaut|calendar|automatic|diamonds?|\d{2} ?mm)\b/i.test(p.rawName);

/** The ?for= choice on a department page (men / women / gold / silver / clothing / shoes / an accessory type). */
export function filterFor(dept: DeptSlug, filter: string | null | undefined, products: Product[]): Product[] {
  if (!filter) return products;
  if (filter === "men" || filter === "women") return products.filter((p) => genderOf(p) === filter);
  if (filter === "gold") return products.filter((p) => !isSilver(p));
  if (filter === "silver") return products.filter(isSilver);
  if (filter === "clothing") return products.filter(isClothing);
  if (filter === "shoes") return products.filter((p) => !isClothing(p));
  if (dept === "accessories") return products.filter((p) => accCatOf(p) === filter);
  return products;
}
