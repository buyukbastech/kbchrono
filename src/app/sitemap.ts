import type { MetadataRoute } from "next";
import { commerce } from "@/lib/commerce";
import { routing } from "@/i18n/routing";

const BASE = "https://www.kbchrono.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPaths = [
    "",
    "/collections",
    "/rare-bags",
    "/limited-edition",
    "/jewellery",
    "/personalization",
    "/old-money",
    "/about",
    "/contact",
    "/faq",
    "/delivery-returns",
    "/privacy",
    "/terms",
  ];

  const entries: MetadataRoute.Sitemap = [];
  const now = new Date();

  for (const locale of routing.locales) {
    for (const p of staticPaths) {
      entries.push({
        url: `${BASE}/${locale}${p}`,
        lastModified: now,
        changeFrequency: p === "" ? "daily" : "weekly",
        priority: p === "" ? 1 : 0.8,
      });
    }
  }

  const products = await commerce.getAllProducts();
  for (const product of products) {
    for (const locale of routing.locales) {
      entries.push({
        url: `${BASE}/${locale}/watch/${product.legacySlug || product.slug}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.7,
      });
    }
  }

  return entries;
}
