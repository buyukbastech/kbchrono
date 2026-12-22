import fs from "fs";
import path from "path";
import { createClient } from "@supabase/supabase-js";
import { parseUsdPrice } from "@/lib/currency";
import { SCENES, type SceneId } from "@/lib/scenes";
import {
  buildProprietaryName,
  getDetailGalleryImages,
  inferSceneFromProduct,
} from "./sanitize";
import type {
  ColorVariation,
  CommerceProvider,
  Product,
  ProductVariant,
  WorldSlug,
} from "./types";

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  "https://oghxgtjnibzfxnzhddye.supabase.co";
const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9naHhndGpuaWJ6ZnhuemhkZHllIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY2MDQxODAsImV4cCI6MjA5MjE4MDE4MH0.rXRG65ZwDKsZYYHf9uogPT9fuvheDk3DxRVgLuQxnf4";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  global: {
    fetch: (url, options) => fetch(url, { ...options, cache: "no-store" }),
  },
});

const KNOWN_WATCH_BRANDS = [
  "Rolex",
  "Patek Philippe",
  "Audemars Piguet",
  "Richard Mille",
  "Vacheron Constantin",
  "Cartier",
  "IWC",
  "F.P. Journe",
  "F.P Journe",
  "Omega",
  "Hublot",
  "Panerai",
  "Tudor",
  "Breitling",
  "Jaeger-LeCoultre",
  "Breguet",
  "Chopard",
  "Bulgari",
  "Bvlgari",
  "Dior",
  "Chanel",
  "Hermès",
  "Hermes",
  "Loro Piana",
  "Zegna",
  "Brunello Cucinelli",
  "Van Cleef & Arpels",
  "Goyard",
  "Louis Vuitton",
  "Rimowa",
  "Celine",
  "Gucci",
  "Bottega Veneta",
  "Chrome Hearts",
  "Saint Laurent",
  "Prada",
  "Fendi",
  "Dolce & Gabbana",
  "Tiffany",
  "Messika",
  "Piaget",
  "A. Lange & Söhne",
  "Lange & Söhne",
  "Jacob & Co",
  "Franck Muller",
  "Frank Muller",
  "Ulysse Nardin",
  "Graff",
  "Boucheron",
  "Chaumet",
  "Pomellato",
  "Balenciaga",
  "Valentino",
  "Givenchy",
  "Versace",
  "Moncler",
  "Burberry",
  "Tom Ford",
  "Berluti",
  "Miu Miu",
  "Loewe",
  "Alaïa",
  "Christian Louboutin",
  "Louboutin",
  "Jimmy Choo",
  "Golden Goose",
  "Off-White",
  "Moynat",
  "Delvaux",
  "Christofle",
  "Baccarat",
  "Lalique",
  "Bernardaud",
  "Fornasetti",
  "Ginori",
  "Apple",
];

function inferBrandFromName(rawName: string): string {
  const lower = rawName.toLowerCase();
  for (const b of KNOWN_WATCH_BRANDS) {
    if (lower.includes(b.toLowerCase())) {
      return b === "Hermes" ? "Hermès" : b;
    }
  }
  return "";
}

const COLOR_HEX_MAP: Array<[string, string, string]> = [
  ["black", "Black", "#161618"],
  ["noir", "Black", "#161618"],
  ["white", "White", "#F4F3EF"],
  ["cream", "Cream", "#EAE4D3"],
  ["ivory", "Ivory", "#EFECE2"],
  ["baby blue", "Baby Blue", "#8EC5E8"],
  ["ice blue", "Ice Blue", "#A9D3EA"],
  ["tiffany", "Tiffany Blue", "#81D8D0"],
  ["navy", "Navy", "#1A2B4C"],
  ["bleu", "Blue", "#1D4E89"],
  ["blue", "Blue", "#1D4E89"],
  ["olive", "Olive Green", "#4D6242"],
  ["emerald", "Emerald", "#0E6B47"],
  ["green", "Green", "#176B45"],
  ["burgundy", "Burgundy", "#6B1D27"],
  ["bordeaux", "Burgundy", "#6B1D27"],
  ["red", "Red", "#A62629"],
  ["pink", "Pink", "#D98A9E"],
  ["rose gold", "Rose Gold", "#C89D7C"],
  ["yellow gold", "Yellow Gold", "#D4AF37"],
  ["gold", "Gold", "#C9A96E"],
  ["yellow", "Yellow", "#E2B93B"],
  ["orange", "Orange", "#D96B27"],
  ["brown", "Brown", "#5C3D28"],
  ["cognac", "Cognac", "#9E5B32"],
  ["camel", "Camel", "#C19A6B"],
  ["sand", "Sand", "#D2C1A5"],
  ["beige", "Beige", "#D6CBB8"],
  ["taupe", "Taupe", "#8B7D70"],
  ["etoupe", "Etoupe", "#7E746B"],
  ["grey", "Grey", "#7C7F85"],
  ["gray", "Grey", "#7C7F85"],
  ["silver", "Silver", "#C6C9CE"],
  ["purple", "Purple", "#6F4E8A"],
];

function extractColorFromProduct(p: Product): { label: string; hex: string } {
  const hay = `${p.filterMeta.color || ""} ${p.specs.color || ""} ${p.rawName}`.toLowerCase();
  for (const [needle, label, hex] of COLOR_HEX_MAP) {
    if (hay.includes(needle)) {
      return {
        label: p.filterMeta.color?.trim() || label,
        hex,
      };
    }
  }
  return {
    label: p.filterMeta.color?.trim() || p.scene,
    hex: SCENES[p.scene].bg,
  };
}

function normalizeModelKey(p: Product): string {
  const metaModel = String(p.filterMeta.model || "").trim();
  if (metaModel) {
    return metaModel.toLowerCase().replace(/[^a-z0-9]+/g, "");
  }
  const name = p.rawName || p.name || "";
  // Match iconic watch/shoe/bag model codes like RM 35-03, RM 67-02, 126710, 5711, Triple Stitch, Summer Walk, Bouncing, Birkin 25
  const codeMatch =
    name.match(/\brm\s*\d{2,3}[-\s]?\d{2}\b/i) ||
    name.match(/\b\d{2,3}-\d{2}\b/) ||
    name.match(/\b\d{5,6}[a-z]{0,4}\b/i) ||
    name.match(/\b(triple\s+stitch|summer\s+walk|open\s+walk|bouncing|chypre|lift\s+slip|birkin\s*\d{2}|kelly\s*\d{2}|picotin\s*\d{2}|constance\s*\d{2}|royal\s+oak|nautilus|aquanaut|daytona|submariner|day-date|datejust|gmt\s*master\s*ii)\b/i);
  if (codeMatch) {
    return codeMatch[0].toLowerCase().replace(/^rm\s*/i, "").replace(/[^a-z0-9]+/g, "");
  }
  return "";
}

function attachColorVariations(products: Product[]): Product[] {
  const groups = new Map<string, Product[]>();
  for (const p of products) {
    const modelKey = normalizeModelKey(p);
    if (!modelKey) continue;
    const brandKey = (p.brand || p.world).toLowerCase().replace(/[^a-z0-9]+/g, "");
    const key = `${p.world}::${brandKey}::${modelKey}`;
    const list = groups.get(key) || [];
    list.push(p);
    groups.set(key, list);
  }

  for (const list of groups.values()) {
    if (list.length < 2) continue;
    const variations: ColorVariation[] = list.map((item) => {
      const { label, hex } = extractColorFromProduct(item);
      return {
        id: item.id,
        slug: item.slug,
        name: item.name,
        colorLabel: label,
        colorHex: hex,
        image: item.coverImage,
        priceUsd: item.priceUsd,
      };
    });
    for (const item of list) {
      item.colorVariations = variations;
    }
  }
  return products;
}

interface RawRow {
  id: string;
  slug?: string | null;
  name?: string | null;
  sku?: string | null;
  collection?: string | null;
  category?: string | null;
  price?: string | number | null;
  stock?: number | null;
  tagline?: string | null;
  description?: string | null;
  story?: string | null;
  image?: string | null;
  coverImage?: string | null;
  images?: string[] | null;
  galleryImages?: string[] | null;
  movement?: string | null;
  case_material?: string | null;
  case_size?: string | null;
  water_resistance?: string | null;
  power_reserve?: string | null;
  crystal?: string | null;
  specs?: Record<string, string | null> | null;
  translations?: any;
  views_count?: number | null;
  status?: string | null;
}

/** Panel category left empty: guess it from the product name so nothing lands in the wrong place. */
function inferCategoryFromName(name: string): string {
  const n = name.toLowerCase();
  // Anything that is clearly a watch stays in Timepieces, even if the name says "bracelet"
  if (/\b(rolex|omega|patek|audemars|richard mille|hublot|iwc|tudor|breitling|panerai|vacheron|jaeger|seamaster|speedmaster|constellation|cartier|ronde|ballon|tank|santos|baignoire|panth[eè]re|piaget|limelight|chopard|daytona|submariner|nautilus|aquanaut|royal oak|chronograph|watch|dial|\d{2} ?mm)\b/.test(n)) return "";
  if (/\b(belt|sunglass|glasses|eyewear|charm|key ?ring|keychain|wallet|card holder|phone|iphone|magsafe|scarf|scarves|twilly)\b/.test(n)) return "accessories";
  if (/\b(strap|volume ring|bezel)\b/.test(n)) return "personalization";
  if (/\b(sneaker|sandal|loafer|shoe|slipper|mule|boot)\b/.test(n)) return "old money";
  if (/\b(bracelet|necklace|ring|earring|pendant|alhambra|love|juste un clou|serpenti)\b/.test(n) && !/\b(watch|oyster|daytona|dial)\b/.test(n)) return "jewellery";
  if (/\b(bag|birkin|kelly|tote|pouch|backpack|trunk|luggage|suitcase)\b/.test(n)) return "rare bags";
  return "";
}

/**
 * Covers with a damaged edge (half-erased strap end, watermark) or a grey photo box.
 * /api/cover keeps only the clean band of the photo (t..b), fades the cut edges to white (f)
 * and lifts the near-white background to pure white (w). The product itself is never altered.
 * Only applied while the panel still has that exact file as the cover.
 */
const COVER_FIX: Record<string, { file: string; t: number; b: number; f: number; w: 1 | 0 }> = {
  "ae872173": { file: "gv3m75g7ueh-1796721067242.jpg", t: 0.1, b: 0.86, f: 0.07, w: 1 },
  "f5691148": { file: "r95z1bzmti-1796721167681.jpg", t: 0.11, b: 0.86, f: 0.07, w: 1 },
  "ed7f9f3c": { file: "g3qugvje4ai-1796721144223.jpg", t: 0.12, b: 0.83, f: 0.07, w: 1 },
  "7a66437a": { file: "c6oiwjmmd4t-1785933846252.webp", t: 0.13, b: 0.69, f: 0.08, w: 1 },
  "516ce756": { file: "e137auhyq1p-1797432190660.webp", t: 0.02, b: 0.87, f: 0.07, w: 1 },
  "2f6e5d10": { file: "tjvc51q0jan-1797435137808.webp", t: 0.03, b: 0.86, f: 0.07, w: 1 },
  "53168245": { file: "25eunek5mr2-1797433796736.webp", t: 0.1, b: 0.76, f: 0.07, w: 1 },
  "fa078e3c": { file: "bljf19g40av-1797433474921.webp", t: 0.1, b: 0.8, f: 0.1, w: 1 },
  "8c62d26e": { file: "m1k6wjx445c-1797433808230.webp", t: 0.08, b: 0.76, f: 0.08, w: 1 },
  "a674d5cf": { file: "suimg845uks-1797100471750.jpg", t: 0.02, b: 0.86, f: 0.07, w: 1 },
  "56b47c73": { file: "ll56tr8xsnt-1797435274059.webp", t: 0.13, b: 0.87, f: 0.07, w: 1 },
  "3e07ace4": { file: "gwct75p1fqn-1797100592948.jpg", t: 0, b: 1, f: 0, w: 1 },
  "69251190": { file: "3cc1nufl0rq-1797433452573.webp", t: 0, b: 1, f: 0, w: 1 },
  "b8824ac9": { file: "4lgb10avsof-1797433447968.webp", t: 0, b: 1, f: 0, w: 1 },
  "229f3f4f": { file: "t6aeb7k357-1796803539151.png", t: 0, b: 1, f: 0, w: 1 },
  "b2ce7f00": { file: "uiklbe2b5n-1796803515052.png", t: 0, b: 1, f: 0, w: 1 },
  "2055cbd8": { file: "3ir1p8kz1c1-1796803495141.png", t: 0, b: 1, f: 0, w: 1 },
  "48b01756": { file: "k5dbxjuhtt-1796721040756.jpg", t: 0.001, b: 0.999, f: 0.07, w: 1 },
  "69833573": { file: "972mmmtfxlq-1796742978503.webp", t: 0, b: 1, f: 0, w: 1 },
};
function fixCover(id: string, url: string): string {
  const fx = COVER_FIX[id.slice(0, 8)];
  if (!fx || !url.endsWith("/" + fx.file)) return url;
  return `/api/cover?u=${fx.file}&t=${fx.t}&b=${fx.b}&f=${fx.f}&w=${fx.w}&v=1`;
}

/** Panel collections that belong to the Accessories department (lower-case). */
const ACC_COLLECTIONS = [
  "accessories", "belts", "sunglasses", "bag charms", "key rings", "keychains", "phone cases",
  "phone cases & magsafe", "magsafe", "wallets", "wallets & card holders", "scarves", "straps & volume rings",
  "home accessories", "home", "tableware",
];
function classifyWorld(rawCategory: string): { world: WorldSlug; label: string } {
  const c = rawCategory.toLowerCase().trim();
  if (c === "rare bags" || c === "bags") return { world: "rare-bags", label: "Rare Bags" };
  if (c === "jewellery" || c === "jewelry") return { world: "jewellery", label: "Jewellery" };
  if (c === "personalization")
    return { world: "personalization", label: "Personalization" };
  if (c === "old money" || c === "clothing & shoes" || c === "clothing" || c === "shoes")
    return { world: "old-money", label: "Clothing & Shoes" };
  if (ACC_COLLECTIONS.includes(c))
    return { world: "accessories", label: "Accessories" };
  return { world: "collections", label: "Timepieces" };
}

function readSizes(raw: unknown): { in: string[]; out: string[] } | undefined {
  try {
    const v = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (!v || typeof v !== "object") return undefined;
    const arr = (x: unknown) => (Array.isArray(x) ? x.map((s) => String(s)) : []);
    const out = { in: arr((v as any).in), out: arr((v as any).out) };
    return out.in.length || out.out.length ? out : undefined;
  } catch {
    return undefined;
  }
}

function mapRawRowsToProducts(rows: RawRow[]): Product[] {
  const worldCounters: Record<WorldSlug, number> = {
    collections: 0,
    "rare-bags": 0,
    jewellery: 0,
    personalization: 0,
    "old-money": 0,
    accessories: 0,
  };

  return attachColorVariations(
    rows.map((row) => {
    const rawCat = String(row.collection ?? row.category ?? "").trim();
    const { world, label } = rawCat
      ? classifyWorld(rawCat)
      : classifyWorld(inferCategoryFromName(String(row.name || "")));
    const idx = worldCounters[world]++;
    const rawName = String(row.name || "").trim();
    const scene = inferSceneFromProduct(
      `${rawName} ${row.translations?.metadata?.color || ""} ${row.translations?.metadata?.material || ""}`,
      world
    );

    const proprietary = buildProprietaryName(world, idx, scene, rawName);
    const name = rawName || proprietary.name;
    const reference = String(row.sku || "").trim() || proprietary.reference;
    const rawTagline = String(row.tagline || "").trim();
    const subtitle = rawTagline || proprietary.subtitle;
    const rawCover =
      row.image ||
      row.coverImage ||
      row.images?.[0] ||
      row.galleryImages?.[0] ||
      "/og-image.png";
    // The cover is exactly the one chosen in the panel (never swapped for a gallery photo)
    const coverImage = fixCover(String(row.id || ""), rawCover);
    const galleryImages = getDetailGalleryImages(
      coverImage,
      row.images?.length ? row.images : row.galleryImages
    );
    const priceUsd = parseUsdPrice(row.price);

    const rawDesc = String(row.description || row.tagline || "").trim();
    const cleanDesc =
      rawDesc ||
      `${subtitle}. Available through private concierge in Dubai and Istanbul.`;

    const meta = row.translations?.metadata || {};
    const cleanField = (v: string | null | undefined) =>
      v ? String(v).trim() || undefined : undefined;
    const specs = {
      movement: cleanField(row.movement || row.specs?.movement),
      caseMaterial: cleanField(row.case_material || row.specs?.case_material),
      caseSize: cleanField(row.case_size || row.specs?.case_size),
      waterResistance: cleanField(
        row.water_resistance || row.specs?.water_resistance
      ),
      powerReserve: cleanField(row.power_reserve || row.specs?.power_reserve),
      crystal: cleanField(row.crystal || row.specs?.crystal),
      material: cleanField(meta.material),
      color: cleanField(meta.color),
      gender: cleanField(meta.range),
      type: cleanField(meta.type),
    };

    const isGenericWorld =
      rawCat.toLowerCase() === label.toLowerCase() ||
      ["rare bags", "bags", "jewellery", "jewelry", "personalization", "old money", "clothing & shoes", "clothing", "shoes", ...ACC_COLLECTIONS].includes(
        rawCat.toLowerCase()
      );
    const metaModel = String(meta.model || "").trim();
    const inferredBrand = inferBrandFromName(rawName);
    const brand =
      (!isGenericWorld && rawCat) || inferredBrand || metaModel || rawCat || label;
    const filterMeta = {
      collection: rawCat || inferredBrand,
      model: String(meta.model || "").trim(),
      concept: String(meta.concept || "").trim(),
      gender: String(meta.range || "").trim(),
      type: String(meta.type || "").trim(),
      material: String(meta.material || "").trim(),
      color: String(meta.color || "").trim(),
    };

    const slug = `${proprietary.reference.toLowerCase()}-${scene.toLowerCase()}`;
    const legacySlug = row.slug ? String(row.slug) : null;

    // Build real photo-based scene variants from the product's actual gallery angles
    const variantScenes: SceneId[] = [
      scene,
      scene === "MIDNIGHT" ? "SAHARA" : "MIDNIGHT",
      scene === "EMERALD" ? "OXBLOOD" : "EMERALD",
      scene === "PEARL" ? "OXBLOOD" : "PEARL",
    ];
    const variantPool = [coverImage, ...galleryImages].slice(0, 4);
    const variants: ProductVariant[] = variantPool.map((img, vIdx) => {
      const vScene = variantScenes[vIdx % variantScenes.length];
      return {
        id: `${row.id}-v${vIdx}`,
        label: vIdx === 0 ? SCENES[vScene].id : `${SCENES[vScene].id} · 0${vIdx + 1}`,
        scene: vScene,
        colorHex: SCENES[vScene].bg,
        image: img,
        priceUsd,
      };
    });

    const trObj = row.translations || {};
    const pickLocale = (key: "en" | "tr" | "ar") => {
      const entry = trObj?.[key];
      if (!entry || typeof entry !== "object") return undefined;
      const out = {
        name: cleanField(entry.name),
        collection: cleanField(entry.collection),
        tagline: cleanField(entry.tagline),
        description: cleanField(entry.description),
      };
      return out.name || out.collection || out.tagline || out.description
        ? out
        : undefined;
    };
    const localized = {
      en: pickLocale("en"),
      tr: pickLocale("tr"),
      ar: pickLocale("ar"),
    };

    return {
      id: String(row.id),
      slug,
      legacySlug,
      reference,
      brand,
      rawName,
      name,
      subtitle,
      description: cleanDesc,
      world,
      worldLabel: label,
      scene,
      priceUsd,
      stock: row.stock != null ? Number(row.stock) : null,
      coverImage,
      galleryImages,
      specs,
      filterMeta,
      variants,
      viewsCount: Number(row.views_count || 0),
      sizes: readSizes(meta.sizes),
      localized,
    };
  })
  );
}

async function loadRawProducts(): Promise<RawRow[]> {
  try {
    const all: RawRow[] = [];
    let offset = 0;
    const pageSize = 500;
    while (true) {
      const { data, error } = await supabase
        .from("products")
        .select(
          "id,slug,name,sku,collection,price,tagline,description,image,images,movement,case_material,case_size,water_resistance,power_reserve,crystal,translations,status,created_at"
        )
        .eq("status", "yayinda")
        .order("created_at", { ascending: false })
        .order("id", { ascending: true })
        .range(offset, offset + pageSize - 1);

      if (error || !data || data.length === 0) break;
      all.push(...(data as RawRow[]));
      if (data.length < pageSize) break;
      offset += pageSize;
    }
    if (all.length > 0) return all;
  } catch {
    // Fall through to audited local snapshot
  }

  try {
    const auditPath = path.join(process.cwd(), "content", "audit.json");
    if (fs.existsSync(auditPath)) {
      const parsed = JSON.parse(fs.readFileSync(auditPath, "utf8"));
      if (Array.isArray(parsed.products)) return parsed.products as RawRow[];
    }
  } catch {
    // Empty fallback
  }

  return [];
}

let inflightProducts: Promise<Product[]> | null = null;
// Keep the catalogue for 60 s so moving between pages is instant; new panel uploads show within a minute.
let cached: { at: number; data: Product[] } | null = null;

export const supabaseCommerceProvider: CommerceProvider = {
  async getAllProducts(): Promise<Product[]> {
    if (cached && Date.now() - cached.at < 60_000) return cached.data;
    if (inflightProducts) return inflightProducts;
    inflightProducts = loadRawProducts()
      .then((raw) => mapRawRowsToProducts(raw))
      .then((data) => {
        if (data.length) cached = { at: Date.now(), data };
        return data;
      })
      .finally(() => {
        inflightProducts = null;
      });
    return inflightProducts;
  },

  async getProductsByWorld(world: WorldSlug): Promise<Product[]> {
    const all = await this.getAllProducts();
    return all.filter((p) => p.world === world);
  },

  async getProductBySlug(slug: string): Promise<Product | null> {
    const all = await this.getAllProducts();
    const target = decodeURIComponent(slug).toLowerCase().trim();
    return (
      all.find(
        (p) =>
          p.slug.toLowerCase() === target ||
          (p.legacySlug && p.legacySlug.toLowerCase() === target) ||
          p.id.toLowerCase() === target
      ) || null
    );
  },

  async getHeroProducts(): Promise<Record<SceneId, Product | null>> {
    const all = await this.getAllProducts();
    const watches = all.filter((p) => p.world === "collections");
    const bags = all.filter((p) => p.world === "rare-bags");
    const jewels = all.filter((p) => p.world === "jewellery");

    const pick = (pool: Product[], scene: SceneId, fallbackIdx: number) =>
      pool.find((p) => p.scene === scene && p.coverImage) ||
      pool[fallbackIdx] ||
      all[fallbackIdx] ||
      null;

    const hulk = watches.find((p) => {
      const n = p.rawName.toLowerCase();
      return n.includes("hulk") && n.includes("116610");
    });

    return {
      MIDNIGHT: pick(watches, "MIDNIGHT", 0),
      SAHARA: pick(watches, "SAHARA", 1),
      EMERALD: hulk || pick(watches, "EMERALD", 2),
      OXBLOOD: pick(bags, "OXBLOOD", 0),
      PEARL: pick(jewels, "PEARL", 0),
    };
  },
};
