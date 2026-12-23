import { commerce } from "@/lib/commerce";
import { sized } from "@/lib/commerce/coverFix";
import { accCatOf, brandOf, deptByWorld, modelOf, slugify } from "@/lib/kb/taxonomy";

export const runtime = "nodejs";

/** Every page and photo size a visitor can open — fetched after each deploy so nothing is built while a customer waits. */
export async function GET() {
  const all = await commerce.getAllProducts();
  const pages = new Set<string>();
  const imgs = new Set<string>();
  for (const l of ["en", "ar", "tr"]) {
    for (const p of ["", "/collections", "/rare-bags", "/jewellery", "/clothing-shoes", "/accessories", "/personalization", "/just-arrived"]) pages.add(`/${l}${p}`);
  }
  for (const p of all) {
    const slug = p.legacySlug || p.slug;
    const d = deptByWorld(p.world);
    for (const l of ["en", "ar", "tr"]) {
      pages.add(`/${l}/watch/${slug}`);
      if (d) {
        pages.add(`/${l}/${d.slug}/${slugify(brandOf(p))}`);
        if (modelOf(p)) pages.add(`/${l}/${d.slug}/${slugify(brandOf(p))}/${slugify(modelOf(p))}`);
        if (p.world === "accessories") {
          pages.add(`/${l}/accessories/${accCatOf(p)}`);
          pages.add(`/${l}/accessories/${accCatOf(p)}/${slugify(brandOf(p))}`);
        }
      }
    }
    imgs.add(p.coverImage);
    imgs.add(p.coverImage.replace("/api/cover?", "/api/cover?s=640&"));
    p.galleryImages.forEach((u, i) => {
      if (i < 4) imgs.add(sized(u, 1080));
      imgs.add(sized(u, 200));
    });
  }
  return Response.json(
    { pages: [...pages], imgs: [...imgs].filter((u) => u.startsWith("/api/")) },
    { headers: { "Cache-Control": "no-store" } }
  );
}
