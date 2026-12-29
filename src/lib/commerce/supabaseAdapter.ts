import { fixCover } from "./coverFix";

/** Taken off the site at the owner's request (to be deleted in the panel too). */
const REMOVED = [
  "d602f266", // Patek Aquanaut Luce 5267/200A blue
  "6bb43829", // Vacheron Overseas Chronograph rose gold black dial
  "56b47c73", // Patek Nautilus 5711/1A grey dial diamond bezel
  "4c0eb232", // Hermès Kelly Pochette 22 Craie
];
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
    // freshness comes from our own 1-minute memory cache; no "no-store" here so pages can be pre-built and served instantly
    fetch: (url, options) => fetch(url, options),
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
  "Jacquemus",
  "Delvaux",
  "The Row",
  "Polène",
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
  "Ferragamo",
  "Salvatore Ferragamo",
  "Jacques Marie Mage",
  "Gentle Monster",
  "Ray-Ban",
  "Persol",
  "Oliver Peoples",
  "Montblanc",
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
  ["so black", "So Black", "#111112"],
  ["rose sakura", "Rose Sakura", "#F1C9CC"],
  ["rose azalee", "Rose Azalée", "#E06C93"],
  ["rose confetti", "Rose Confetti", "#F2A7B8"],
  ["rose pourpre", "Rose Pourpre", "#C5457A"],
  ["rose lipstick", "Rose Lipstick", "#D2386C"],
  ["rose mexico", "Rose Mexico", "#D8336F"],
  ["rose extreme", "Rose Extrême", "#D6407E"],
  ["rose jaipur", "Rose Jaipur", "#E05A8C"],
  ["rose tyrien", "Rose Tyrien", "#D9578A"],
  ["rose ete", "Rose Été", "#F0B4C0"],
  ["rose dragee", "Rose Dragée", "#F1C1CE"],
  ["rose", "Rose", "#E3A1B4"],
  ["fuchsia", "Fuchsia", "#C8326F"],
  ["framboise", "Framboise", "#B8255A"],
  ["mauve sylvestre", "Mauve Sylvestre", "#8C6A9A"],
  ["mauve", "Mauve", "#9C7DA6"],
  ["anemone", "Anémone", "#7A2E6E"],
  ["prune", "Prune", "#4A2234"],
  ["rouge h", "Rouge H", "#6E1F24"],
  ["rouge casaque", "Rouge Casaque", "#C2202C"],
  ["rouge grenat", "Rouge Grenat", "#6A1A2A"],
  ["rouge sellier", "Rouge Sellier", "#7D1F25"],
  ["rouge", "Rouge", "#A62629"],
  ["etoupe", "Etoupe", "#8A7D6F"],
  ["etain", "Etain", "#7B7670"],
  ["graphite", "Graphite", "#4A4B4D"],
  ["gris meyer", "Gris Meyer", "#9A9C9B"],
  ["gris asphalte", "Gris Asphalte", "#5F6163"],
  ["gris perle", "Gris Perle", "#C9C8C2"],
  ["gris", "Gris", "#8C8C8A"],
  ["craie", "Craie", "#E6E0D2"],
  ["nata", "Nata", "#EEE6D2"],
  ["beton", "Béton", "#C8C3B6"],
  ["trench", "Trench", "#C8B79B"],
  ["biscuit", "Biscuit", "#C9A57A"],
  ["chai", "Chai", "#B89B7A"],
  ["gold", "Gold", "#B07A45"],
  ["fauve", "Fauve", "#A4622E"],
  ["cognac", "Cognac", "#9E5B32"],
  ["havane", "Havane", "#5E3B26"],
  ["chocolat", "Chocolat", "#4B2E22"],
  ["ebene", "Ebène", "#3E2D27"],
  ["caramel", "Caramel", "#A86A35"],
  ["cuivre", "Cuivre", "#A5582F"],
  ["orange", "Orange", "#E2652A"],
  ["feu", "Feu", "#E2552A"],
  ["jaune", "Jaune", "#E9C241"],
  ["lime", "Lime", "#D7D24A"],
  ["vert criquet", "Vert Criquet", "#5F9E3A"],
  ["vert amande", "Vert Amande", "#9DAE97"],
  ["vert cypres", "Vert Cyprès", "#2F3B2E"],
  ["vert cyprès", "Vert Cyprès", "#2F3B2E"],
  ["vert bosphore", "Vert Bosphore", "#2C6E6A"],
  ["vert gris", "Vert Gris", "#7E877F"],
  ["vert", "Vert", "#2E6B4A"],
  ["malachite", "Malachite", "#1F5E46"],
  ["bleu nuit", "Bleu Nuit", "#1C2638"],
  ["bleu indigo", "Bleu Indigo", "#26304C"],
  ["bleu de prusse", "Bleu de Prusse", "#22354A"],
  ["bleu jean", "Bleu Jean", "#5F8DB0"],
  ["bleu zanzibar", "Bleu Zanzibar", "#2D6FB6"],
  ["bleu saphir", "Bleu Saphir", "#20407A"],
  ["bleu paon", "Bleu Paon", "#1F6E86"],
  ["bleu agate", "Bleu Agate", "#2F5E8F"],
  ["bleu lin", "Bleu Lin", "#8FA9C2"],
  ["blue jean", "Bleu Jean", "#5F8DB0"],
  ["toile", "Toile", "#D9D0BE"],
  ["denim", "Denim", "#3D5578"],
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
  const hay = `${p.filterMeta.color || ""} ${p.specs.color || ""} ${p.rawName}`
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    // hardware words describe the metal, not the leather colour
    .replace(/\b(rose gold|yellow gold|gold|palladium|silver|ruthenium|so black|brushed gold|champagne|permabrass)\s+(hardware|hw)\b/g, " ")
    .replace(/\b[gpr]hw\b/g, " ");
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

/** Bags: colour swatches only between true colour variants — same model, same size, same edition
 *  (Shadow, Cargo, Touch, Sellier…) and same leather family (crocodile / alligator / ostrich / lizard / leather). */
const BAG_EDITIONS = /\b(shadow|cargo|touch|sellier|retourn[eé]|mini|micro|nano|pochette|faubourg|picnic|in[- ]and[- ]out|so black|verso|himalaya|bicolor|tricolor|casaque|wicker|eclat|[eé]clat|lucky daisy)\b/gi;
function bagVariantKey(p: Product): string {
  const name = (p.rawName || p.name || "").toLowerCase();
  const model = String(p.filterMeta.model || "").trim().toLowerCase() || (normalizeModelKey(p) || "").replace(/\d+$/, "");
  if (!model) return "";
  const size = (name.match(/\b(\d{2})\s?(cm)?\b/) || [])[1] || "";
  const editions = Array.from(new Set((name.match(BAG_EDITIONS) || []).map((w) => w.replace(/é/g, "e")))).sort().join("+");
  const embossed = /(pattern|embossed|print)/.test(name);
  const leather = embossed ? "leather"
    : /(crocodile|croc\b|niloticus|porosus)/.test(name) ? "croc"
    : /alligator/.test(name) ? "alligator"
    : /ostrich/.test(name) ? "ostrich"
    : /lizard/.test(name) ? "lizard" : "leather";
  return `${model.replace(/[^a-z0-9]+/g, "")}|${size}|${editions}|${leather}`;
}

function attachColorVariations(products: Product[]): Product[] {
  const groups = new Map<string, Product[]>();
  for (const p of products) {
    const modelKey = p.world === "rare-bags" ? bagVariantKey(p) : normalizeModelKey(p);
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
/** Limited Edition flag from the panel: metadata.limited = true or { no, of, hidePrice, sold }.
 *  LIMITED_PREVIEW (local preview only, never set on the live site): name fragments marked limited, "!" in front = price hidden. */
function readLimited(meta: Record<string, unknown>, rawName: string, rawCat = ""): Product["limited"] | undefined {
  const v = meta.limited as unknown;
  if (v === null || v === false) return undefined;
  if (v === undefined && /^limited edition/i.test(rawCat)) return {};
  if (v === true || v === "true") return {};
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    const str = (x: unknown) => (x === undefined || x === null || x === "" ? undefined : String(x));
    return { no: str(o.no), of: str(o.of), hidePrice: o.hidePrice === true || o.hidePrice === "true", sold: o.sold === true || o.sold === "true" };
  }
  const prev = process.env.NODE_ENV !== "production" ? process.env.LIMITED_PREVIEW : "";
  if (prev) {
    for (const [i, raw] of prev.split("|").entries()) {
      const hide = raw.startsWith("!");
      const sold = raw.startsWith("x");
      const frag = raw.replace(/^[!x]/, "").toLowerCase();
      if (frag && rawName.toLowerCase() === frag) return { no: String(i + 1).padStart(2, "0"), hidePrice: hide, sold };
    }
  }
  return undefined;
}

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

/** Panel collections that belong to the Accessories department (lower-case). */
const ACC_COLLECTIONS = [
  "accessories", "belts", "sunglasses", "bag charms", "key rings", "keychains", "phone cases",
  "phone cases & magsafe", "magsafe", "wallets", "wallets & card holders", "scarves", "straps & volume rings",
  "home accessories", "home", "tableware",
];
function classifyWorld(rawCategory: string): { world: WorldSlug; label: string } {
  const c = rawCategory.toLowerCase().trim();
  if (c === "rare bags" || c === "bags" || c.startsWith("limited edition")) return { world: "rare-bags", label: "Rare Bags" };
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
      rawCat.toLowerCase().startsWith("limited edition") ||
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

    const limited = readLimited(meta, rawName, rawCat);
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
      oldSlugs: Array.isArray(meta.old_slugs) ? (meta.old_slugs as unknown[]).map(String) : undefined,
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
      ...(limited ? { limited } : {}),
      video: typeof meta.video === "string" && /^https?:\/\//.test(meta.video) ? meta.video : undefined,
      soldOut: (meta.stock as { status?: string } | undefined)?.status === "sold" || undefined,
      sizes: readSizes(meta.sizes),
      localized,
    };
  })
  );
}

// Wallets & card holders are offline while the whole category is being redone (owner's request, Dec 2026).
const HIDDEN_COLLECTIONS = new Set(["wallets & card holders", "wallets"]);
const isHiddenRow = (r: RawRow) => HIDDEN_COLLECTIONS.has(String(r.collection || "").toLowerCase().trim());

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
    if (all.length > 0) return all.filter((r) => !isHiddenRow(r) && !REMOVED.some((id) => String(r.id || "").startsWith(id)));
  } catch {
    // Fall through to audited local snapshot
  }

  try {
    const auditPath = path.join(process.cwd(), "content", "audit.json");
    if (fs.existsSync(auditPath)) {
      const parsed = JSON.parse(fs.readFileSync(auditPath, "utf8"));
      if (Array.isArray(parsed.products)) return (parsed.products as RawRow[]).filter((r) => !isHiddenRow(r));
    }
  } catch {
    // Empty fallback
  }

  return [];
}

let inflightProducts: Promise<Product[]> | null = null;
// The catalogue stays in memory; every 10 s a tiny query checks whether anything changed in the panel
// (number of live products + latest edit time). Only then is the full catalogue reloaded.
let cached: { at: number; data: Product[]; sig: string } | null = null;
let checkedAt = 0;

async function catalogueSignature(): Promise<string | null> {
  try {
    const { data, count, error } = await supabase
      .from("products")
      .select("updated_at", { count: "exact" })
      .eq("status", "yayinda")
      .order("updated_at", { ascending: false })
      .limit(1);
    if (error) return null;
    return `${count ?? 0}|${(data && data[0] && (data[0] as { updated_at?: string }).updated_at) || ""}`;
  } catch {
    return null;
  }
}

export const supabaseCommerceProvider: CommerceProvider = {
  async getAllProducts(): Promise<Product[]> {
    if (cached && Date.now() - checkedAt < 10_000) return cached.data;
    if (inflightProducts) return inflightProducts;
    inflightProducts = (async () => {
      const sig = await catalogueSignature();
      if (cached && sig && sig === cached.sig) {
        checkedAt = Date.now();
        return cached.data;
      }
      if (cached && !sig && Date.now() - cached.at < 10 * 60_000) {
        checkedAt = Date.now(); // database unreachable: keep serving what we have
        return cached.data;
      }
      const data = mapRawRowsToProducts(await loadRawProducts());
      if (data.length) {
        cached = { at: Date.now(), data, sig: sig || "" };
        checkedAt = Date.now();
      }
      return data.length ? data : cached?.data || data;
    })().finally(() => {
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
          p.id.toLowerCase() === target ||
          (p.oldSlugs || []).some((o) => o.toLowerCase() === target)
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
