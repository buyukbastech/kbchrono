import type { SceneId } from "@/lib/scenes";
import type { WorldSlug } from "./types";

/**
 * Third-party house names, iconic model trademarks, and unverifiable claims
 * stripped per Section 2 Integrity Rules #1 and #2.
 */
const THIRD_PARTY_PATTERNS: RegExp[] = [
  /\bpatek\s+philippe\b/gi,
  /\brichard\s+mille\b/gi,
  /\baudemars\s+piguet\b/gi,
  /\bvacheron\s+constantin\b/gi,
  /\bjaeger[-\s]?lecoultre\b/gi,
  /\ba\.?\s*lange\s*&\s*s[öo]hne\b/gi,
  /\bvan\s+cleef\s*(&|and)?\s*arpels?\b/gi,
  /\blouis\s+vuitton\b/gi,
  /\bbottega\s+veneta\b/gi,
  /\bloro\s+piana\b/gi,
  /\bf\.?\s*p\.?\s*journe\b/gi,
  /\brolex\b/gi,
  /\bherm[eè]s\b/gi,
  /\bcartier\b/gi,
  /\bbvlgari\b/gi,
  /\bbulgari\b/gi,
  /\bblvgari\b/gi,
  /\biwc\b/gi,
  /\bomega\b/gi,
  /\bhublot\b/gi,
  /\bchanel\b/gi,
  /\bdior\b/gi,
  /\bgoyard\b/gi,
  /\bgucci\b/gi,
  /\bprada\b/gi,
  /\bfendi\b/gi,
  /\bceline\b/gi,
  /\bchopard\b/gi,
  /\bbreguet\b/gi,
  /\bpanerai\b/gi,
  /\btudor\b/gi,
  /\bzenith\b/gi,
  /\bbreitling\b/gi,
  /\bblancpain\b/gi,
  /\bpiaget\b/gi,
  /\btiffany\s*(&|and)?\s*co\.?\b/gi,
  /\bwhoop\b/gi,
  /\broyal\s+oak\b/gi,
  /\bnautilus\b/gi,
  /\baquanaut\b/gi,
  /\bdatejust\b/gi,
  /\bday[-\s]?date\b/gi,
  /\bdaytona\b/gi,
  /\bsubmariner\b/gi,
  /\bgmt[-\s]?master\b/gi,
  /\bsky[-\s]?dweller\b/gi,
  /\byacht[-\s]?master\b/gi,
  /\bbirkin\b/gi,
  /\bkelly\b/gi,
  /\bconstance\b/gi,
  /\bpicotin\b/gi,
  /\bbolide\b/gi,
  /\blindy\b/gi,
  /\bfaubourg\b/gi,
  /\bhac\s+a\s+dos\b/gi,
  /\bchypre\b/gi,
  /\bbouncing\b/gi,
  /\balhambra\b/gi,
  /\bserpenti\b/gi,
  /\bpanth[eè]re\b/gi,
  /\bjuste\s+un\s+clou\b/gi,
  /\bsantos\b/gi,
  /\brm\s*\d{2,3}[-\s]?\d{0,2}\b/gi,
  /\bap\b/gi,
  /\binspired\s+by\b/gi,
  /\bsince\s+1987\b/gi,
  /\bgeneva\s+atelier\b/gi,
  /\bswiss\s+haute\s+horlogerie\b/gi,
  /\blimited\s+edition(\s+of\s+\d+)?\b/gi,
  /\b1\s+of\s+1\b/gi,
  /\bhandmade\b/gi,
];

const MATERIAL_KEYWORDS = [
  "Rose Gold",
  "White Gold",
  "Yellow Gold",
  "Platinum",
  "Titanium",
  "Stainless Steel",
  "Carbon",
  "Ceramic",
  "Alligator",
  "Crocodile",
  "Ostrich",
  "Togo Leather",
  "Epsom Leather",
  "Calfskin",
  "Suede",
  "Knit",
  "Cashmere",
  "Diamond",
  "Mother of Pearl",
  "Emerald",
  "Sapphire",
  "Onyx",
  "Sterling Silver",
  "925",
];

const COLOR_KEYWORDS = [
  "Midnight",
  "Black",
  "Emerald",
  "Green",
  "Blue",
  "Navy",
  "Burgundy",
  "Oxblood",
  "Red",
  "Gold",
  "Champagne",
  "Camel",
  "Beige",
  "Sand",
  "Etoupe",
  "Taupe",
  "Ivory",
  "White",
  "Pearl",
  "Silver",
  "Grey",
  "Gray",
  "Brown",
];

export function sanitizeCopy(input: string | null | undefined): string {
  if (!input) return "";
  let out = String(input);
  for (const rx of THIRD_PARTY_PATTERNS) {
    out = out.replace(rx, "");
  }
  out = out
    .replace(/\s{2,}/g, " ")
    .replace(/^[\s,.\-–—•:]+/, "")
    .replace(/[\s\-–—•:]+$/, "")
    .replace(/!/g, ".")
    .trim();
  return out;
}

export function extractFinishSummary(rawName: string): string {
  const found: string[] = [];
  const lower = rawName.toLowerCase();

  const sizeMatch = rawName.match(/\b(\d{2}(?:\.\d)?\s?mm|\d{2}\s?cm)\b/i);
  if (sizeMatch) found.push(sizeMatch[1].replace(/\s+/g, " "));

  for (const mat of MATERIAL_KEYWORDS) {
    if (lower.includes(mat.toLowerCase()) && found.length < 3) {
      found.push(mat);
    }
  }
  for (const col of COLOR_KEYWORDS) {
    if (lower.includes(col.toLowerCase()) && found.length < 4) {
      if (!found.some((f) => f.toLowerCase().includes(col.toLowerCase()))) {
        found.push(col);
      }
    }
  }
  return found.join(", ");
}

export function inferSceneFromProduct(rawText: string, world: WorldSlug): SceneId {
  const lower = rawText.toLowerCase();
  if (lower.includes("green") || lower.includes("emerald") || lower.includes("vert") || lower.includes("olive")) {
    return "EMERALD";
  }
  if (lower.includes("red") || lower.includes("burgundy") || lower.includes("bordeaux") || lower.includes("oxblood") || lower.includes("rouge") || lower.includes("rose gold")) {
    return "OXBLOOD";
  }
  if (lower.includes("gold") || lower.includes("camel") || lower.includes("sand") || lower.includes("beige") || lower.includes("taupe") || lower.includes("etoupe") || lower.includes("brown") || lower.includes("sahara")) {
    return "SAHARA";
  }
  if (lower.includes("white") || lower.includes("ivory") || lower.includes("pearl") || lower.includes("blanc") || lower.includes("silver") || lower.includes("craie") || world === "jewellery") {
    return "PEARL";
  }
  if (world === "rare-bags") return "OXBLOOD";
  return "MIDNIGHT";
}

const SCENE_EPITHETS: Record<SceneId, string> = {
  MIDNIGHT: "Midnight",
  SAHARA: "Sahara",
  EMERALD: "Emerald",
  OXBLOOD: "Oxblood",
  PEARL: "Pearl",
};

/**
 * Generates kbchrono's proprietary product title per Section 2 Rule #1:
 * - Timepieces: `kb·01 Midnight` (+ material cue)
 * - Rare Bags: `Archive Bag No. 001`
 * - Jewellery: `Jewel No. 01`
 * - Personalization: `Atelier Piece No. 01`
 * - Old Money: `Wardrobe No. 01`
 */
export function buildProprietaryName(
  world: WorldSlug,
  index: number,
  scene: SceneId,
  rawName: string
): { name: string; reference: string; subtitle: string } {
  const num2 = String(index + 1).padStart(2, "0");
  const num3 = String(index + 1).padStart(3, "0");
  const finish = extractFinishSummary(rawName);
  const epithet = SCENE_EPITHETS[scene];

  switch (world) {
    case "collections":
      return {
        name: `kb·${num2} ${epithet}`,
        reference: `KB-TP-${num3}`,
        subtitle: finish || "Mechanical timepiece",
      };
    case "rare-bags":
      return {
        name: `Archive Bag No. ${num3}`,
        reference: `KB-AB-${num3}`,
        subtitle: finish || "Structured leather archive piece",
      };
    case "jewellery":
      return {
        name: `Jewel No. ${num2}`,
        reference: `KB-JW-${num3}`,
        subtitle: finish || "Fine jewellery piece",
      };
    case "personalization":
      return {
        name: `Atelier Piece No. ${num2}`,
        reference: `KB-AT-${num3}`,
        subtitle: finish || "Bespoke commission",
      };
    case "accessories":
      return {
        name: `Accessory No. ${num2}`,
        reference: `KB-AC-${num3}`,
        subtitle: finish || "Accessory",
      };
    case "old-money":
      return {
        name: `Wardrobe No. ${num2}`,
        reference: `KB-OM-${num3}`,
        subtitle: finish || "Tailored leather & knitwear",
      };
  }
}

export function getDetailGalleryImages(
  coverImage: string | null,
  rawImages: unknown
): string[] {
  const list = Array.isArray(rawImages)
    ? rawImages.filter(
        (img): img is string => typeof img === "string" && img.trim().length > 0
      ).map((img) => img.trim())
    : [];
  const unique = Array.from(new Set(list));
  if (!coverImage) return unique.slice(1);

  const normalizedCover = coverImage.trim();
  return unique.filter((image) => image !== normalizedCover);
}
