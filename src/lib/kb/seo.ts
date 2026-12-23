import type { Product } from "@/lib/commerce/types";
import { arText } from "./ar";

const BASE = "https://www.kbchrono.com";
const PLACEHOLDER = /masterpiece|başyapıt|atelier|atölye|مشغل/i;

/** The address product cards link to: the readable one (with brand and model in it). */
export const productPath = (locale: string, p: Product) => `/${locale}/watch/${p.legacySlug || p.slug}`;
export const absUrl = (u: string) => (u.startsWith("/") ? BASE + u : u);

function fullName(p: Product) {
  const n = (p.rawName || p.name || "").trim();
  return p.brand && !n.toLowerCase().startsWith(p.brand.toLowerCase()) ? `${p.brand} ${n}` : n;
}

/** Google title + description for a product, written per language (no Turkish filler on English pages). */
export function productSeo(p: Product, locale: string) {
  const name = fullName(p);
  const own = [p.description, p.subtitle].map((t) => (t || "").trim()).find((t) => t.length > 20 && !PLACEHOLDER.test(t));
  const colour = [p.filterMeta?.color, p.filterMeta?.material].filter((x) => x && !/[\u0600-\u06FF]/.test(x)).join(", ");
  const city = p.world === "collections" ? "Dubai" : "Dubai";
  const text: Record<string, { title: string; desc: string }> = {
    en: {
      title: `${name} – ${city}`,
      desc: `${name}${colour ? ` · ${colour}` : ""}. Brand-new, ready in Dubai. Same-day delivery in Dubai, Abu Dhabi & Istanbul, pay on delivery. Free worldwide express shipping.`,
    },
    ar: {
      title: `${arText(name, "ar")} – دبي`,
      desc: `${arText(name, "ar")}. جديد بالكامل وجاهز في دبي. توصيل في نفس اليوم في دبي وأبوظبي وإسطنبول، والدفع عند الاستلام. شحن سريع مجاني لجميع أنحاء العالم.`,
    },
    tr: {
      title: `${name} – Dubai & İstanbul`,
      desc: `${name}${colour ? ` · ${colour}` : ""}. Sıfır, Dubai ve İstanbul’da hazır. Dubai, Abu Dabi ve İstanbul’da aynı gün teslimat, kapıda ödeme. Dünyanın her yerine ücretsiz ekspres kargo.`,
    },
  };
  const t = text[locale] || text.en;
  const desc = own && locale === "en" ? `${own} ${t.desc}` : t.desc;
  return { title: t.title, description: desc.length > 300 ? desc.slice(0, 297) + "…" : desc, name };
}
