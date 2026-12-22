import type { LocaleCode, Product, ProductSpecs, WorldSlug } from "./types";

const WORLD_LABELS: Record<WorldSlug, Record<LocaleCode, string>> = {
  collections: { en: "Timepieces", tr: "Saatler", ar: "الساعات" },
  "rare-bags": { en: "Rare Bags", tr: "Nadir Çantalar", ar: "حقائب نادرة" },
  jewellery: { en: "Jewellery", tr: "Mücevher", ar: "المجوهرات" },
  personalization: { en: "Personalization", tr: "Kişiselleştirme", ar: "التخصيص" },
  "old-money": { en: "Clothing & Shoes", tr: "Giyim & Ayakkabı", ar: "ملابس وأحذية" },
  accessories: { en: "Accessories", tr: "Aksesuar", ar: "إكسسوارات" },
};

/** Exact phrase / term dictionary (case-insensitive lookup) */
const TERM_DICT: Record<string, Record<LocaleCode, string>> = {
  // Common panel taglines & subtitles
  "atölyemizden yeni bir başyapıt": {
    en: "A new masterpiece from our atelier",
    tr: "Atölyemizden yeni bir başyapıt",
    ar: "تحفة جديدة من مشغلنا",
  },
  "mechanical timepiece": {
    en: "Mechanical timepiece",
    tr: "Mekanik saat",
    ar: "ساعة ميكانيكية",
  },
  "structured leather archive piece": {
    en: "Structured leather archive piece",
    tr: "Arşiv deri çanta",
    ar: "قطعة جلدية أرشيفية",
  },
  "fine jewellery piece": {
    en: "Fine jewellery piece",
    tr: "İnce mücevher parçası",
    ar: "قطعة مجوهرات راقية",
  },
  "bespoke commission": {
    en: "Bespoke commission",
    tr: "Özel atölye tasarımı",
    ar: "تصميم خاص حسب الطلب",
  },
  "tailored leather & knitwear": {
    en: "Tailored leather & knitwear",
    tr: "Özel deri ve triko",
    ar: "جلد وحياكة فاخرة",
  },
  // Genders
  erkek: { en: "Men", tr: "Erkek", ar: "رجال" },
  men: { en: "Men", tr: "Erkek", ar: "رجال" },
  man: { en: "Men", tr: "Erkek", ar: "رجال" },
  kadın: { en: "Women", tr: "Kadın", ar: "نساء" },
  women: { en: "Women", tr: "Kadın", ar: "نساء" },
  woman: { en: "Women", tr: "Kadın", ar: "نساء" },
  unisex: { en: "Unisex", tr: "Unisex", ar: "للجنسين" },
  // Movements / Types
  automatic: { en: "Automatic", tr: "Otomatik", ar: "أوتوماتيكي" },
  otomatik: { en: "Automatic", tr: "Otomatik", ar: "أوتوماتيكي" },
  manual: { en: "Manual", tr: "Kurmalı", ar: "يدوي" },
  "manual winding": { en: "Manual Winding", tr: "El ile Kurmalı", ar: "تعبئة يدوية" },
  quartz: { en: "Quartz", tr: "Kuvars", ar: "كوارتز" },
  chronograph: { en: "Chronograph", tr: "Kronograf", ar: "كرونوغراف" },
  tourbillon: { en: "Tourbillon", tr: "Tourbillon", ar: "توربيون" },
  skeleton: { en: "Skeleton", tr: "İskelet", ar: "هيكلي" },
  gmt: { en: "GMT", tr: "GMT", ar: "GMT" },
  diver: { en: "Diver", tr: "Dalgıç", ar: "غوص" },
  dress: { en: "Dress", tr: "Klasik", ar: "كلاسيكي" },
  sport: { en: "Sport", tr: "Spor", ar: "رياضي" },
  classic: { en: "Classic", tr: "Klasik", ar: "كلاسيكي" },
  // Materials
  "rose gold": { en: "Rose Gold", tr: "Pembe Altın", ar: "ذهب وردي" },
  "white gold": { en: "White Gold", tr: "Beyaz Altın", ar: "ذهب أبيض" },
  "yellow gold": { en: "Yellow Gold", tr: "Sarı Altın", ar: "ذهب أصفر" },
  gold: { en: "Gold", tr: "Altın", ar: "ذهبي" },
  altın: { en: "Gold", tr: "Altın", ar: "ذهبي" },
  platinum: { en: "Platinum", tr: "Platin", ar: "بلاتين" },
  platin: { en: "Platinum", tr: "Platin", ar: "بلاتين" },
  titanium: { en: "Titanium", tr: "Titanyum", ar: "تيتانيوم" },
  titanyum: { en: "Titanium", tr: "Titanyum", ar: "تيتانيوم" },
  "stainless steel": { en: "Stainless Steel", tr: "Paslanmaz Çelik", ar: "فولاذ مقاوم للصدأ" },
  steel: { en: "Steel", tr: "Çelik", ar: "فولاذ" },
  çelik: { en: "Steel", tr: "Çelik", ar: "فولاذ" },
  oystersteel: { en: "Oystersteel", tr: "Oystersteel Çelik", ar: "فولاذ أويستر" },
  carbon: { en: "Carbon", tr: "Karbon", ar: "كربون" },
  ceramic: { en: "Ceramic", tr: "Seramik", ar: "سيراميك" },
  seramik: { en: "Ceramic", tr: "Seramik", ar: "سيراميك" },
  sapphire: { en: "Sapphire", tr: "Safir", ar: "ياقوت أزرق" },
  "sapphire crystal": { en: "Sapphire Crystal", tr: "Safir Cam", ar: "زجاج ياقوتي" },
  diamond: { en: "Diamond", tr: "Pırlanta", ar: "ألماس" },
  "mother of pearl": { en: "Mother of Pearl", tr: "Sedef", ar: "عرق اللؤلؤ" },
  leather: { en: "Leather", tr: "Deri", ar: "جلد" },
  deri: { en: "Leather", tr: "Deri", ar: "جلد" },
  calfskin: { en: "Calfskin", tr: "Dana Derisi", ar: "جلد العجل" },
  alligator: { en: "Alligator", tr: "Timsah Derisi", ar: "جلد التمساح" },
  crocodile: { en: "Crocodile", tr: "Krokodil Derisi", ar: "جلد التمساح" },
  ostrich: { en: "Ostrich", tr: "Devekuşu Derisi", ar: "جلد النعام" },
  suede: { en: "Suede", tr: "Süet", ar: "شامواه" },
  rubber: { en: "Rubber", tr: "Kauçuk", ar: "مطاط" },
  // Colours
  black: { en: "Black", tr: "Siyah", ar: "أسود" },
  siyah: { en: "Black", tr: "Siyah", ar: "أسود" },
  white: { en: "White", tr: "Beyaz", ar: "أبيض" },
  beyaz: { en: "White", tr: "Beyaz", ar: "أبيض" },
  green: { en: "Green", tr: "Yeşil", ar: "أخضر" },
  yeşil: { en: "Green", tr: "Yeşil", ar: "أخضر" },
  "olive green": { en: "Olive Green", tr: "Zeytin Yeşili", ar: "أخضر زيتوني" },
  emerald: { en: "Emerald", tr: "Zümrüt", ar: "زمردي" },
  blue: { en: "Blue", tr: "Mavi", ar: "أزرق" },
  mavi: { en: "Blue", tr: "Mavi", ar: "أزرق" },
  "ice blue": { en: "Ice Blue", tr: "Buz Mavisi", ar: "أزرق جليدي" },
  navy: { en: "Navy", tr: "Lacivert", ar: "كحلي" },
  red: { en: "Red", tr: "Kırmızı", ar: "أحمر" },
  kırmızı: { en: "Red", tr: "Kırmızı", ar: "أحمر" },
  burgundy: { en: "Burgundy", tr: "Bordo", ar: "عنابي" },
  brown: { en: "Brown", tr: "Kahverengi", ar: "بني" },
  chocolate: { en: "Chocolate", tr: "Çikolata", ar: "شوكولاتة" },
  silver: { en: "Silver", tr: "Gümüş", ar: "فضي" },
  gümüş: { en: "Silver", tr: "Gümüş", ar: "فضي" },
  grey: { en: "Grey", tr: "Gri", ar: "رمادي" },
  gray: { en: "Grey", tr: "Gri", ar: "رمادي" },
  gri: { en: "Grey", tr: "Gri", ar: "رمادي" },
  champagne: { en: "Champagne", tr: "Şampanya", ar: "شامبانيا" },
  beige: { en: "Beige", tr: "Bej", ar: "بيج" },
  sand: { en: "Sand", tr: "Kum", ar: "رملي" },
  camel: { en: "Camel", tr: "Devetüyü", ar: "كاميل" },
  pink: { en: "Pink", tr: "Pembe", ar: "وردي" },
  yellow: { en: "Yellow", tr: "Sarı", ar: "أصفر" },
  sarı: { en: "Yellow", tr: "Sarı", ar: "أصفر" },
  orange: { en: "Orange", tr: "Turuncu", ar: "برتقالي" },
  purple: { en: "Purple", tr: "Mor", ar: "بنفسجي" },
  ivory: { en: "Ivory", tr: "Fildişi", ar: "عاجي" },
  pearl: { en: "Pearl", tr: "İnci", ar: "لؤلؤي" },
  midnight: { en: "Midnight", tr: "Gece Mavisi", ar: "منتصف الليل" },
  "two-tone": { en: "Two-Tone", tr: "Çift Renk", ar: "ثنائي اللون" },
  "bi-color": { en: "Two-Tone", tr: "Çift Renk", ar: "ثنائي اللون" },
  "rare bags": { en: "Rare Bags", tr: "Nadir Çantalar", ar: "حقائب نادرة" },
  jewellery: { en: "Jewellery", tr: "Mücevher", ar: "المجوهرات" },
  personalization: { en: "Personalization", tr: "Kişiselleştirme", ar: "التخصيص" },
  timepieces: { en: "Timepieces", tr: "Saatler", ar: "الساعات" },
};

const FALLBACK_CONCIERGE_SUFFIX: Record<LocaleCode, string> = {
  en: "Available through private concierge in Dubai and Istanbul.",
  tr: "Dubai ve İstanbul'da özel danışmanımız aracılığıyla temin edilebilir.",
  ar: "متاح عبر الكونسيرج الخاص في دبي وإسطنبول.",
};

export function normalizeLocale(locale: string): LocaleCode {
  if (locale === "tr" || locale === "ar") return locale;
  return "en";
}

export function getWorldLabel(world: WorldSlug, locale: string): string {
  const loc = normalizeLocale(locale);
  return WORLD_LABELS[world]?.[loc] || WORLD_LABELS.collections[loc];
}

/**
 * Translates a single term or comma-separated finish/spec summary into the target locale.
 */
export function localizeTerm(value: string | undefined, locale: string): string {
  if (!value) return "";
  const loc = normalizeLocale(locale);
  const trimmed = value.trim();
  if (!trimmed) return "";

  const direct = TERM_DICT[trimmed.toLowerCase()];
  if (direct) return direct[loc];

  // Handle comma-separated lists like "40 mm, Platinum, Green"
  if (trimmed.includes(",")) {
    return trimmed
      .split(",")
      .map((part) => {
        const p = part.trim();
        const hit = TERM_DICT[p.toLowerCase()];
        return hit ? hit[loc] : p;
      })
      .join(", ");
  }

  return trimmed;
}

/**
 * Returns localized display strings for a product without ever hiding its real brand/model name.
 */
export function localizeProduct(
  product: Product,
  locale: string
): {
  name: string;
  brand: string;
  worldLabel: string;
  subtitle: string;
  description: string;
  specs: ProductSpecs;
} {
  const loc = normalizeLocale(locale);
  const ov = product.localized?.[loc];

  const worldLabel = getWorldLabel(product.world, loc);

  // Keep real brand (translate only if it's a generic category label like "Rare Bags")
  const brandHit = TERM_DICT[product.brand.toLowerCase().trim()];
  const brand = brandHit ? brandHit[loc] : product.brand;

  // Subtitle: prefer explicit DB locale tagline -> dictionary translation of subtitle
  const rawSubtitle = ov?.tagline?.trim() || product.subtitle;
  const subtitle = localizeTerm(rawSubtitle, loc);

  // Description: prefer explicit DB locale description -> translate known fallback/tagline
  let description = ov?.description?.trim() || product.description;
  const descLower = description.toLowerCase().trim();
  if (
    descLower.includes("available through private concierge in dubai and istanbul") ||
    descLower === "atölyemizden yeni bir başyapıt" ||
    descLower === rawSubtitle.toLowerCase().trim()
  ) {
    description = `${subtitle}. ${FALLBACK_CONCIERGE_SUFFIX[loc]}`;
  } else {
    const exactDesc = TERM_DICT[descLower];
    if (exactDesc) {
      description = `${exactDesc[loc]}. ${FALLBACK_CONCIERGE_SUFFIX[loc]}`;
    }
  }

  const specs: ProductSpecs = {
    movement: localizeTerm(product.specs.movement, loc) || undefined,
    caseMaterial: localizeTerm(product.specs.caseMaterial, loc) || undefined,
    caseSize: product.specs.caseSize,
    waterResistance: product.specs.waterResistance,
    powerReserve: product.specs.powerReserve,
    crystal: localizeTerm(product.specs.crystal, loc) || undefined,
    material: localizeTerm(product.specs.material, loc) || undefined,
    color: localizeTerm(product.specs.color, loc) || undefined,
    gender: localizeTerm(product.specs.gender, loc) || undefined,
    type: localizeTerm(product.specs.type, loc) || undefined,
  };

  return {
    name: product.name,
    brand,
    worldLabel,
    subtitle,
    description,
    specs,
  };
}
