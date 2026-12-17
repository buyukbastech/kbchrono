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
import type { CommerceProvider, Product, ProductVariant, WorldSlug } from "./types";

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
  "Loro Piana",
  "Van Cleef & Arpels",
];

function inferBrandFromName(rawName: string): string {
  const lower = rawName.toLowerCase();
  for (const b of KNOWN_WATCH_BRANDS) {
    if (lower.includes(b.toLowerCase())) return b;
  }
  return "";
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

function classifyWorld(rawCategory: string): { world: WorldSlug; label: string } {
  const c = rawCategory.toLowerCase().trim();
  if (c === "rare bags" || c === "bags") return { world: "rare-bags", label: "Rare Bags" };
  if (c === "jewellery" || c === "jewelry") return { world: "jewellery", label: "Jewellery" };
  if (c === "personalization")
    return { world: "personalization", label: "Personalization" };
  if (c === "old money") return { world: "old-money", label: "Old Money" };
  return { world: "collections", label: "Timepieces" };
}

function mapRawRowsToProducts(rows: RawRow[]): Product[] {
  const worldCounters: Record<WorldSlug, number> = {
    collections: 0,
    "rare-bags": 0,
    jewellery: 0,
    personalization: 0,
    "old-money": 0,
  };

  return rows.map((row) => {
    const rawCat = String(row.collection ?? row.category ?? "").trim();
    const { world, label } = classifyWorld(rawCat);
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
    const allPool = (row.images?.length ? row.images : row.galleryImages) || [];
    const transparentAlt =
      /\.jpe?g(\?|$)/i.test(rawCover)
        ? allPool.find((u) => /\.(png|webp)(\?|$)/i.test(u))
        : undefined;
    const coverImage = transparentAlt || rawCover;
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
      ["rare bags", "bags", "jewellery", "jewelry", "personalization", "old money"].includes(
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
      localized,
    };
  });
}

let cachedProducts: Product[] | null = null;
let cachedAt = 0;
const CACHE_TTL_MS = 10 * 1000;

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

export const supabaseCommerceProvider: CommerceProvider = {
  async getAllProducts(): Promise<Product[]> {
    const now = Date.now();
    if (cachedProducts && now - cachedAt < CACHE_TTL_MS) {
      return cachedProducts;
    }
    const raw = await loadRawProducts();
    cachedProducts = mapRawRowsToProducts(raw);
    cachedAt = now;
    return cachedProducts;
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
