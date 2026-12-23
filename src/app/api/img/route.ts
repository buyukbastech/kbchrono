import sharp from "sharp";

export const runtime = "nodejs";

const BASE = "https://oghxgtjnibzfxnzhddye.supabase.co/storage/v1/object/public/product-images/products/";

/** Product detail photo at the size the screen needs (originals are ~600 KB each; this is ~60–120 KB). Cached for good. */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const u = q.get("u") || "";
  if (!/^[a-z0-9._-]+\.(webp|jpe?g|png|avif)$/i.test(u)) return new Response("bad", { status: 400 });
  const w = Math.min(1800, Math.max(120, Number(q.get("w")) || 1080));
  const res = await fetch(BASE + u, { cache: "force-cache" });
  if (!res.ok) return new Response("not found", { status: 404 });
  const out = await sharp(Buffer.from(await res.arrayBuffer()))
    .rotate()
    .resize({ width: w, height: w, fit: "inside", withoutEnlargement: true })
    .webp({ quality: w <= 300 ? 70 : 80 })
    .toBuffer();
  return new Response(new Uint8Array(out), {
    headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable" },
  });
}
