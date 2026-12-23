export interface Fix { file: string; src?: string; t: number; b: number; l?: number; r?: number; f: number; w: 1 | 0; wipe?: number[][]; pad?: number; mirror?: { c: number; d0: number; x0: number; x1: number; dir: "down" | "up"; gap?: number }[]; clone?: number[][]; recolor?: { h0: number; h1: number; rows: number[][]; top?: number; k?: number }[] }

/**
 * Covers with a damaged edge (half-erased strap end, watermark) or a grey photo box.
 * /api/cover keeps only the clean band of the photo (t..b), fades the cut edges to white (f)
 * and lifts the near-white background to pure white (w). The product itself is never altered.
 * Only applied while the panel still has that exact file as the cover.
 */
export const COVER_FIX: Record<string, Fix> = {
  "ae872173": { file: "gv3m75g7ueh-1796721067242.jpg", src: "https://www.kbchrono.com/kb/covers/rm-67-02-johannes.jpg", t: 0, b: 1, f: 0, w: 1 },
  "f5691148": { file: "r95z1bzmti-1796721167681.jpg", t: 0, b: 1, f: 0, w: 1, mirror: [{ c: 0.5, d0: 0.815, x0: 0.27, x1: 0.72, dir: "down", gap: 0.04 }] },
  "ed7f9f3c": { file: "g3qugvje4ai-1796721144223.jpg", src: "https://www.kbchrono.com/kb/covers/rm-061-yohan-blake.jpg", t: 0, b: 1, f: 0, w: 1, wipe: [[0, 0, 1, 0.1], [0, 0.9, 1, 1]] },
  "86b3fb54": { file: "p32q66ma3r8-1797097687209.webp", src: "https://sands-uae.com/cdn/shop/files/goyard-vendome-pm-bag-blue-front-view.jpg?v=1736928385&width=1500", t: 0, b: 1, f: 0, w: 1 },
  "2326932e": { file: "bllukunf-1797667233004.webp", src: "https://luxeitfwd.com.au/cdn/shop/files/c14718ch_chanel_classic_flap_mini_square_front_strap.jpg?v=1756999085", t: 0, b: 1, f: 0, w: 1 },
  "cddc56e6": { file: "crmqbpgl-1797667311252.webp", src: "https://www.fashionphile.com/cdn/shop/files/5e6415823b1ae2f53842202e8bacf534.jpg?v=1777742758", t: 0, b: 1, f: 0, w: 1, pad: 0.12 },
  "4b1ee99c": { file: "nbeasmnn-1797667249870.webp", src: "https://madisonavenuecouture.com/cdn/shop/files/C-FN-261202-2-01_1024x1024.jpg?v=1796332141", t: 0, b: 1, f: 0, w: 1 },
  "f7f3c92b": { file: "wjggub9mais-1796460303783.webp", src: "https://madisonavenuecouture.com/cdn/shop/files/VCA-B-240916-3-05_1024x1024.jpg?v=1738950035", t: 0, b: 1, f: 0, w: 1 },
  "04ed735c": { file: "y0r8gncch99-1796291568068.webp", src: "https://sothebys-md.brightspotcdn.com/dims4/default/11f45ad/2147483647/strip/true/crop/850x850+0+0/resize/1024x1024!/quality/90/?url=http%3A%2F%2Fsothebys-brightspot.s3.amazonaws.com%2Fmedia-desk%2F60%2F6f%2F7e4d50b742379e6c73e3c9c22002%2F126n10962-c9lrh-t2-01.jpg", t: 0, b: 1, f: 0, w: 1 },
  "6df5389f": { file: "kfls6wy5u2-1796254391842.webp", src: "https://sothebys-md.brightspotcdn.com/18/f5/e5a6588643e6afc0d9735cdf1b30/hermes-etoupe-togo-birkin-30-gold-hardware-2023.jpg", t: 0, b: 1, f: 0, w: 1 },
  "5cb74481": { file: "9owemiui4qe-1796254341075.webp", src: "https://sothebys-md.brightspotcdn.com/dims4/default/07ceb34/2147483647/strip/true/crop/3543x3543+0+0/resize/1024x1024!/quality/90/?url=http%3A%2F%2Fsothebys-brightspot.s3.amazonaws.com%2Fmedia-desk%2Fba%2F9e%2Ff26d567d4aca9da0348f5c03612e%2Fpf2625-dk7w7-t2-01.jpg", t: 0, b: 1, f: 0, w: 1 },
  "27c2994b": { file: "490nnd2657-1796162495508.webp", src: "https://madisonavenuecouture.com/cdn/shop/files/H-K-240129-1-01_1024x1024.jpg?v=1707517107", t: 0, b: 1, f: 0, w: 1 },
  "07edf04b": { file: "g59278nlb3q-1796163208866.webp", src: "https://cdn.shopify.com/s/files/1/1826/7937/files/Hermes-Kelly-Mini-II-Sellier-Himalayan-Niloticus-Crocodile-Palladium-Hardware.jpg", t: 0, b: 1, f: 0, w: 1, pad: 0.12 },
  "7f39d03c": { file: "e8jcluhr08i-1793190700641.webp", src: "https://madisonavenuecouture.com/cdn/shop/files/H-B-260922-4-01_1024x1024.jpg?v=1795597214", t: 0, b: 1, f: 0, w: 1 },
  "2a187f1b": { file: "sve84znehb-1792148916903.webp", src: "https://luxlexicon.com/cdn/shop/files/CL2609-023553-1.jpg?v=1789107580", t: 0, b: 1, f: 0, w: 1 },
  "69685d1c": { file: "pn57ydvw07c-1792148757608.webp", src: "https://sothebys-md.brightspotcdn.com/dims4/default/44bd20a/2147483647/strip/true/crop/3543x3543+0+0/resize/800x800!/quality/90/?url=http%3A%2F%2Fsothebys-brightspot.s3.amazonaws.com%2Fmedia-desk%2F87%2Fba%2F16e040c14b30a415ba643a45c5db%2F094n10962-c9cfh-t2-01.jpg", t: 0, b: 1, f: 0, w: 1 },
  "86a516b2": { file: "9wnl00kmw1-1785288635813.webp", t: 0, b: 1, f: 0, w: 1, wipe: [[0.19, 0.15, 0.226, 0.31], [0.245, 0.155, 0.31, 0.198], [0.255, 0.215, 0.325, 0.30]] },
  "7a66437a": { file: "c6oiwjmmd4t-1785933846252.webp", src: "https://media.rolex.com/image/upload/q_auto/f_png/t_v7-cover-majesty-landscape/c_limit,w_1920/v1/a677b2c664f6/catalogue/2026/upright-c/m228238-0071", t: 0.18, b: 0.86, l: 0.18, r: 0.82, f: 0.06, w: 1 },
  "516ce756": { file: "e137auhyq1p-1797432190660.webp", src: "https://amz.luxewatches.co.uk/app/uploads/2020/10/27114315/Richard-Mille-RM-055-Bubba-Watson-White-Edition-AM-Ti-F-1.png", t: 0, b: 1, f: 0, w: 0, pad: 0.5 },
  "2f6e5d10": { file: "tjvc51q0jan-1797435137808.webp", src: "https://oghxgtjnibzfxnzhddye.supabase.co/storage/v1/object/public/product-images/products/7lvwvfu4zxr-1796743874381.webp", t: 0, b: 1, f: 0, w: 1, recolor: [{ h0: 330, h1: 25, rows: [[0, 0.26], [0.76, 1]] }] },
  "53168245": { file: "25eunek5mr2-1797433796736.webp", src: "https://cdn.watchbase.com/watch/audemars-piguet/royal-oak/26331st-oo-1220st-01-e9.png", t: 0.001, b: 0.999, f: 0.07, w: 1 },
  "fa078e3c": { file: "bljf19g40av-1797433474921.webp", src: "https://cdn.watchbase.com/watch/patek-philippe/nautilus/5711-1a-010-fa.png", t: 0, b: 1, f: 0, w: 1 },
  "8c62d26e": { file: "m1k6wjx445c-1797433808230.webp", t: 0.08, b: 0.76, f: 0.08, w: 1 },
  "a674d5cf": { file: "suimg845uks-1797100471750.jpg", src: "https://oghxgtjnibzfxnzhddye.supabase.co/storage/v1/object/public/product-images/products/xwp8kcea35g-1796757187199.webp", t: 0, b: 1, f: 0, w: 1, recolor: [{ h0: 30, h1: 75, rows: [[0, 0.29], [0.72, 1]] }] },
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
  if (fx && url.endsWith("/" + fx.file)) return `/api/cover?k=${k}&v=18&u=${fx.file}`;
  // every other panel cover goes through the background lift (keeps the file extension last)
  if (url.startsWith(PANEL)) {
    const file = url.slice(PANEL.length);
    if (/^[a-z0-9._-]+\.(webp|jpe?g|png|avif)$/i.test(file)) return `/api/cover?w=2&u=${file}`;
  }
  return url;
}


/** Same cover as a real transparent cut-out (no white box behind the product, ever). */
export function cutout(url: string, tight = false): string {
  return url.startsWith("/api/cover?") ? url.replace("/api/cover?", `/api/cover?a=1&z=4&${tight ? "tight=1&" : ""}`) : url;
}

/** Card-size copy of a cover (same look, about a third of the bytes). */
export function cardSize(url: string): string {
  return url.startsWith("/api/cover?") ? url.replace("/api/cover?", "/api/cover?s=640&") : url;
}

/** A detail photo from the panel at a given width (small, fast); other links are left as they are. */
export function sized(url: string, w: number): string {
  if (url.startsWith(PANEL)) {
    const file = url.slice(PANEL.length);
    if (/^[a-z0-9._-]+\.(webp|jpe?g|png|avif)$/i.test(file)) return `/api/img?w=${w}&u=${file}`;
  }
  return url;
}

/** Cover cropped to the product (white kept, used with the multiply blend) — for wide thin pieces like belts. */
export function tightCover(url: string, card = false, clear = false): string {
  return url.startsWith("/api/cover?") ? url.replace("/api/cover?", `/api/cover?tight=1&t2=1&${clear ? "m=1&" : ""}${card ? "s=640&" : ""}`) : url;
}

/** The cover photo exactly as uploaded (its own studio backdrop), at a given width — for tiles that show the whole photo. */
export function rawCover(url: string, w: number): string {
  const m = url.match(/^\/api\/cover\?.*?\bu=([a-z0-9._-]+\.(?:webp|jpe?g|png|avif))$/i);
  if (m) return `/api/img?w=${w}&u=${m[1]}`;
  return sized(url, w);
}
