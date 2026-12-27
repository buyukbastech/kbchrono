import type { Product } from "./types";

/** What a product card, the menu, search and filters need. Leaves out photos, texts and variants (they made every page ~5 MB). */
export function lite(p: Product): Product {
  return {
    id: p.id,
    slug: p.slug,
    legacySlug: p.legacySlug,
    reference: p.reference,
    brand: p.brand,
    rawName: p.rawName,
    name: p.name,
    subtitle: "",
    description: "",
    world: p.world,
    worldLabel: p.worldLabel,
    scene: p.scene,
    priceUsd: p.priceUsd,
    stock: p.stock,
    coverImage: p.coverImage,
    galleryImages: [],
    specs: p.specs,
    filterMeta: p.filterMeta,
    variants: [],
    viewsCount: p.viewsCount,
    limited: p.limited,
  };
}
