import sharp from "sharp";

export const runtime = "nodejs";

const BASE = "https://oghxgtjnibzfxnzhddye.supabase.co/storage/v1/object/public/product-images/products/";

/**
 * Cleans a panel cover photo without touching the product itself:
 *  - t / b: keep only this vertical band (fractions 0..1) — used to drop a damaged strap end or a watermark
 *  - f: soft fade to white at the cut edges (fraction of the band height)
 *  - w=1: background lift — near-white pixels connected to the border become pure white (removes grey boxes)
 */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const file = q.get("u") || "";
  if (!/^[a-z0-9._-]+\.(webp|jpe?g|png|avif)$/i.test(file)) return new Response("bad", { status: 400 });
  const t = Math.max(0, Math.min(0.9, Number(q.get("t") || 0)));
  const b = Math.max(t + 0.1, Math.min(1, Number(q.get("b") || 1)));
  const f = Math.max(0, Math.min(0.3, Number(q.get("f") || 0)));
  const whiten = q.get("w") === "1";

  const res = await fetch(BASE + file, { cache: "force-cache" });
  if (!res.ok) return new Response("not found", { status: 404 });
  const src = Buffer.from(await res.arrayBuffer());

  const img = sharp(src).flatten({ background: "#ffffff" }).removeAlpha();
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, C = info.channels;
  const y0 = Math.round(t * H), y1 = Math.round(b * H), h = y1 - y0;
  const out = Buffer.alloc(W * h * 3);
  for (let y = 0; y < h; y++) data.copy(out, y * W * 3, ((y0 + y) * W) * C, ((y0 + y) * W + W) * C);

  if (whiten) {
    const seen = new Uint8Array(W * h);
    const ok = (i: number) => {
      const r = out[i * 3], g = out[i * 3 + 1], bl = out[i * 3 + 2];
      const mn = Math.min(r, g, bl), mx = Math.max(r, g, bl);
      return mn >= 232 && mx - mn <= 14;
    };
    const stack: number[] = [];
    for (let x = 0; x < W; x++) { stack.push(x, (h - 1) * W + x); }
    for (let y = 0; y < h; y++) { stack.push(y * W, y * W + W - 1); }
    while (stack.length) {
      const i = stack.pop()!;
      if (seen[i] || !ok(i)) continue;
      seen[i] = 1;
      out[i * 3] = out[i * 3 + 1] = out[i * 3 + 2] = 255;
      const x = i % W, y = (i / W) | 0;
      if (x > 0) stack.push(i - 1);
      if (x < W - 1) stack.push(i + 1);
      if (y > 0) stack.push(i - W);
      if (y < h - 1) stack.push(i + W);
    }
  }

  if (f > 0) {
    const fh = Math.max(1, Math.round(f * h));
    for (let y = 0; y < h; y++) {
      const d = Math.min(t > 0 ? y : fh, b < 1 ? h - 1 - y : fh);
      if (d >= fh) continue;
      let s = d / fh; s = s * s * (3 - 2 * s);
      for (let x = 0; x < W; x++) {
        const k = (y * W + x) * 3;
        for (let c = 0; c < 3; c++) out[k + c] = Math.round(255 - (255 - out[k + c]) * s);
      }
    }
  }

  const webp = await sharp(out, { raw: { width: W, height: h, channels: 3 } }).webp({ quality: 90 }).toBuffer();
  return new Response(new Uint8Array(webp), {
    headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable" },
  });
}
