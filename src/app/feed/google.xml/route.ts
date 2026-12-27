import { commerce } from "@/lib/commerce";
import { productPath, productSeo } from "@/lib/kb/seo";

export const revalidate = 3600;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const abs = (u: string) => (u.startsWith("http") ? u : `https://www.kbchrono.com${u}`);
const CAT: Record<string, string> = {
  collections: "Apparel & Accessories > Jewelry > Watches",
  "rare-bags": "Apparel & Accessories > Handbags, Wallets & Cases > Handbags",
  jewellery: "Apparel & Accessories > Jewelry",
  "old-money": "Apparel & Accessories",
  accessories: "Apparel & Accessories",
};

/** Google Merchant Center product feed (free Shopping listings): live, priced products. */
export async function GET() {
  const all = await commerce.getAllProducts();
  const items = all
    .filter((p) => p.priceUsd && !p.limited?.hidePrice && p.coverImage && p.world !== "personalization")
    .map((p) => {
      const imgs = (p.galleryImages || []).slice(0, 8).map((u) => `<g:additional_image_link>${esc(abs(u))}</g:additional_image_link>`).join("");
      return `<item><g:id>${esc(p.reference || p.id)}</g:id><title>${esc((p.rawName || p.name).slice(0, 150))}</title><description>${esc(
        productSeo(p, "en").description.slice(0, 4900)
      )}</description><link>${esc(abs(productPath("en", p)))}</link><g:image_link>${esc(abs(p.coverImage))}</g:image_link>${imgs}<g:availability>in_stock</g:availability><g:condition>new</g:condition><g:price>${p.priceUsd} USD</g:price><g:brand>${esc(p.brand || "KBCHRONO")}</g:brand><g:identifier_exists>no</g:identifier_exists><g:google_product_category>${esc(CAT[p.world] || "Apparel & Accessories")}</g:google_product_category></item>`;
    })
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>KBCHRONO</title><link>https://www.kbchrono.com</link><description>KBCHRONO products</description>\n${items}\n</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, s-maxage=3600" } });
}
