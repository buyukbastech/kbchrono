export interface Fix { file: string; src?: string; t: number; b: number; l?: number; r?: number; f: number; w: 1 | 0 }

/**
 * Covers with a damaged edge (half-erased strap end, watermark) or a grey photo box.
 * /api/cover keeps only the clean band of the photo (t..b), fades the cut edges to white (f)
 * and lifts the near-white background to pure white (w). The product itself is never altered.
 * Only applied while the panel still has that exact file as the cover.
 */
export const COVER_FIX: Record<string, Fix> = {
  "ae872173": { file: "gv3m75g7ueh-1796721067242.jpg", t: 0.1, b: 0.86, f: 0.07, w: 1 },
  "f5691148": { file: "r95z1bzmti-1796721167681.jpg", t: 0.11, b: 0.86, f: 0.07, w: 1 },
  "ed7f9f3c": { file: "g3qugvje4ai-1796721144223.jpg", t: 0.12, b: 0.83, f: 0.07, w: 1 },
  "7a66437a": { file: "c6oiwjmmd4t-1785933846252.webp", src: "https://media.rolex.com/image/upload/q_auto/f_png/t_v7-cover-majesty-landscape/c_limit,w_1920/v1/a677b2c664f6/catalogue/2026/upright-c/m228238-0071", t: 0.18, b: 0.86, l: 0.18, r: 0.82, f: 0.06, w: 1 },
  "516ce756": { file: "e137auhyq1p-1797432190660.webp", t: 0.02, b: 0.87, f: 0.07, w: 1 },
  "2f6e5d10": { file: "tjvc51q0jan-1797435137808.webp", t: 0.03, b: 0.86, f: 0.07, w: 1 },
  "53168245": { file: "25eunek5mr2-1797433796736.webp", src: "https://cdn.watchbase.com/watch/audemars-piguet/royal-oak/26331st-oo-1220st-01-e9.png", t: 0.001, b: 0.999, f: 0.07, w: 1 },
  "fa078e3c": { file: "bljf19g40av-1797433474921.webp", src: "https://cdn.watchbase.com/watch/patek-philippe/nautilus/5711-1a-010-fa.png", t: 0, b: 1, f: 0, w: 1 },
  "8c62d26e": { file: "m1k6wjx445c-1797433808230.webp", t: 0.08, b: 0.76, f: 0.08, w: 1 },
  "a674d5cf": { file: "suimg845uks-1797100471750.jpg", t: 0.02, b: 0.86, f: 0.07, w: 1 },
  "56b47c73": { file: "ll56tr8xsnt-1797435274059.webp", t: 0.13, b: 0.87, f: 0.07, w: 1 },
  "3e07ace4": { file: "gwct75p1fqn-1797100592948.jpg", t: 0, b: 1, f: 0, w: 1 },
  "69251190": { file: "3cc1nufl0rq-1797433452573.webp", t: 0, b: 1, f: 0, w: 1 },
  "b8824ac9": { file: "4lgb10avsof-1797433447968.webp", t: 0, b: 1, f: 0, w: 1 },
  "229f3f4f": { file: "t6aeb7k357-1796803539151.png", t: 0, b: 1, f: 0, w: 1 },
  "b2ce7f00": { file: "uiklbe2b5n-1796803515052.png", t: 0, b: 1, f: 0, w: 1 },
  "2055cbd8": { file: "3ir1p8kz1c1-1796803495141.png", t: 0, b: 1, f: 0, w: 1 },
  "48b01756": { file: "ouyn2np8yte-1796721508116.jpg", t: 0.001, b: 0.999, f: 0.07, w: 1 },
  // too small in the frame / strap ends: show the watch itself
  "d602f266": { file: "qmcsusdv7j-1797435273629.webp", t: 0.2, b: 0.64, l: 0.22, r: 0.82, f: 0.1, w: 1 },
  "6bb43829": { file: "uvv17lagps-1797435277823.webp", t: 0.17, b: 0.64, l: 0.22, r: 0.82, f: 0.1, w: 1 },
  "c49a6f46": { file: "vckl1rvpe6i-1785018170669.webp", t: 0.08, b: 0.6, l: 0.28, r: 0.72, f: 0.05, w: 1 },
  // replaced by the brand's own catalogue photo of the same model and colour
  "ce452306": { file: "fjsdylm6-1797667853432.webp", src: "https://media.loropiana.com/PRODUCTS/HYBRIS/FAO/FAO3001/B4NE/FR/33013F2B-D490-4D67-BB19-0C174FF5C07D_FAO3001_B4NE_MEDIUM.jpg", t: 0.5, b: 0.94, l: 0.16, r: 0.88, f: 0, w: 1 },
  "69833573": { file: "972mmmtfxlq-1796742978503.webp", t: 0, b: 1, f: 0, w: 1 },
};
const PANEL = "https://oghxgtjnibzfxnzhddye.supabase.co/storage/v1/object/public/product-images/products/";
export function fixCover(id: string, url: string): string {
  const k = id.slice(0, 8);
  const fx = COVER_FIX[k];
  if (fx && url.endsWith("/" + fx.file)) return `/api/cover?k=${k}&v=8&u=${fx.file}`;
  // every other panel cover goes through the background lift (keeps the file extension last)
  if (url.startsWith(PANEL)) {
    const file = url.slice(PANEL.length);
    if (/^[a-z0-9._-]+\.(webp|jpe?g|png|avif)$/i.test(file)) return `/api/cover?w=2&u=${file}`;
  }
  return url;
}

