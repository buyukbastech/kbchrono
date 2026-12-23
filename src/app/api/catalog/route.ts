import { commerce } from "@/lib/commerce";
import { lite } from "@/lib/commerce/lite";

export const runtime = "nodejs";

/** Menu + search data, loaded once in the background after the page has shown (not inside every page). */
export async function GET() {
  const all = await commerce.getAllProducts();
  return Response.json(all.map(lite), {
    headers: { "Cache-Control": "public, max-age=300, s-maxage=300, stale-while-revalidate=3600" },
  });
}
