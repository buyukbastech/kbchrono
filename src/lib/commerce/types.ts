import type { SceneId } from "@/lib/scenes";

export type WorldSlug =
  | "collections"
  | "rare-bags"
  | "jewellery"
  | "personalization"
  | "old-money"
  | "accessories";

export interface ProductVariant {
  id: string;
  label: string;
  scene: SceneId;
  colorHex: string;
  image: string;
  priceUsd: number | null;
}

export interface ProductSpecs {
  movement?: string;
  caseMaterial?: string;
  caseSize?: string;
  waterResistance?: string;
  powerReserve?: string;
  crystal?: string;
  material?: string;
  color?: string;
  gender?: string;
  type?: string;
}

export interface ProductFilterMeta {
  collection: string;
  model: string;
  concept: string;
  gender: string;
  type: string;
  material: string;
  color: string;
}

export type LocaleCode = "en" | "tr" | "ar";

export interface ProductLocaleOverride {
  name?: string;
  collection?: string;
  tagline?: string;
  description?: string;
}

export interface ColorVariation {
  id: string;
  slug: string;
  name: string;
  colorLabel: string;
  colorHex: string;
  image: string;
  priceUsd: number | null;
}

export interface Product {
  id: string;
  slug: string;
  legacySlug: string | null;
  /** Earlier addresses of this listing (links already shared keep working and forward to the new one). */
  oldSlugs?: string[];
  reference: string;
  brand: string;
  rawName: string;
  name: string;
  subtitle: string;
  description: string;
  world: WorldSlug;
  worldLabel: string;
  scene: SceneId;
  priceUsd: number | null;
  stock: number | null;
  coverImage: string;
  galleryImages: string[];
  specs: ProductSpecs;
  filterMeta: ProductFilterMeta;
  variants: ProductVariant[];
  colorVariations?: ColorVariation[];
  viewsCount: number;
  /** Product video from the panel: Instagram / TikTok / YouTube link or an uploaded video file. */
  video?: string;
  /** Panel stock status "Satıldı": buy buttons become "Notify me when available". */
  soldOut?: boolean;
  /** Sizes from the panel: `in` = in stock, `out` = shown grey, asked on WhatsApp. */
  sizes?: { in: string[]; out: string[] };
  localized?: Partial<Record<LocaleCode, ProductLocaleOverride>>;
  /** Limited Edition collection (panel metadata `limited`): edition number, price hidden ("Price on request"), sold. */
  limited?: { no?: string; of?: string; hidePrice?: boolean; sold?: boolean };
}

export interface CommerceProvider {
  getAllProducts(): Promise<Product[]>;
  getProductsByWorld(world: WorldSlug): Promise<Product[]>;
  getProductBySlug(slug: string): Promise<Product | null>;
  getHeroProducts(): Promise<Record<SceneId, Product | null>>;
}
