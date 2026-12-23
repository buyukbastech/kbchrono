import sharp from "sharp";
import { COVER_FIX } from "@/lib/commerce/coverFix";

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
  let fx = COVER_FIX[q.get("k") || ""];
  if (!fx) {
    // any panel cover: background lift only (removes grey photo boxes), product untouched
    const u = q.get("u") || "";
    if (!/^[a-z0-9._-]+\.(webp|jpe?g|png|avif)$/i.test(u)) return new Response("bad", { status: 400 });
    fx = { file: u, t: 0, b: 1, f: 0, w: 1 };
  }
  const { t, b, f } = fx;
  const l = fx.l ?? 0, rr = fx.r ?? 1;
  const whiten = fx.w === 1;

  const res = await fetch(fx.src || BASE + fx.file, { cache: "force-cache" });
  if (!res.ok) return new Response("not found", { status: 404 });
  const src = Buffer.from(await res.arrayBuffer());

  // s=<px>: smaller copy for product cards (a card is ~200 px wide on a phone)
  const box = Math.min(1400, Math.max(300, Number(q.get("s")) || 1400));
  const img = sharp(src)
    .resize({ width: box, height: box, fit: "inside", withoutEnlargement: true })
    .flatten({ background: "#ffffff" })
    .removeAlpha();
  if (fx.pad) {
    // tightly framed catalogue shot: give it white margins so it sits like the other covers
    const m = await img.clone().metadata();
    const r0 = await img.clone().toBuffer({ resolveWithObject: true });
    const px = Math.round(r0.info.width * fx.pad), py = Math.round(r0.info.height * fx.pad);
    img.extend({ top: py, bottom: py, left: px, right: px, background: "#ffffff" });
    void m;
  }
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  const IW = info.width, H = info.height, C = info.channels;
  // mirror: rebuild a damaged strap end from the clean strap on the other side of the case
  // (case is symmetric top/bottom around row c); rows from d0 to the edge, columns x0..x1
  for (const m of fx.mirror || []) {
    const cy = m.c * H, ya = m.dir === "down" ? Math.round(m.d0 * H) : 0, yb = m.dir === "down" ? H : Math.round(m.d0 * H);
    for (let y = ya; y < yb; y++) {
      const sy = Math.min(H - 1, Math.max(0, Math.round(2 * cy - y)));
      for (let x = Math.round(m.x0 * IW); x < Math.round(m.x1 * IW); x++) {
        const di = (y * IW + x) * C, si = (sy * IW + x) * C;
        data[di] = data[si]; data[di + 1] = data[si + 1]; data[di + 2] = data[si + 2];
      }
    }
    // close a thin white gap between case and rebuilt strap: copy only where the photo shows background
    if (m.gap) {
      const ga = m.dir === "down" ? Math.round((m.d0 - m.gap) * H) : Math.round(m.d0 * H);
      const gb = m.dir === "down" ? Math.round(m.d0 * H) : Math.round((m.d0 + m.gap) * H);
      for (let y = ga; y < gb; y++) {
        const sy = Math.min(H - 1, Math.max(0, Math.round(2 * cy - y)));
        for (let x = Math.round(m.x0 * IW); x < Math.round(m.x1 * IW); x++) {
          const di = (y * IW + x) * C, si = (sy * IW + x) * C;
          if (Math.min(data[di], data[di + 1], data[di + 2]) < 225) continue;
          data[di] = data[si]; data[di + 1] = data[si + 1]; data[di + 2] = data[si + 2];
        }
      }
    }
  }
  // recolor: turn a coloured strap into white rubber (same watch, other strap colour); only hues h0..h1 in the given rows
  for (const rc of fx.recolor || []) {
    for (const [ra, rb] of rc.rows) {
      for (let y = Math.round(ra * H); y < Math.round(rb * H); y++)
        for (let x = 0; x < IW; x++) {
          const i = (y * IW + x) * C, r = data[i], g = data[i + 1], b2 = data[i + 2];
          const mx = Math.max(r, g, b2), mn = Math.min(r, g, b2);
          if (mx === 0) continue;
          const sat = (mx - mn) / mx;
          // the strap itself is strongly coloured; its soft edge pixels are light; dark low-saturation pixels (case) stay
          if (!(sat > 0.35 || (sat > 0.05 && mx > 200))) continue;
          const d = mx - mn;
          let hue = mx === r ? ((g - b2) / d) * 60 : mx === g ? ((b2 - r) / d) * 60 + 120 : ((r - g) / d) * 60 + 240;
          if (hue < 0) hue += 360;
          const inRange = rc.h0 <= rc.h1 ? hue >= rc.h0 && hue <= rc.h1 : hue >= rc.h0 || hue <= rc.h1;
          if (!inRange) continue;
          const v = Math.round(Math.max(190, Math.min(244, 241 - Math.max(0, (rc.top ?? 245) - mx) * (rc.k ?? 0.6) + (sat < 0.35 ? (255 - 241) * (1 - sat / 0.35) : 0))));
          data[i] = data[i + 1] = data[i + 2] = v;
        }
    }
  }
  // clone: cover a mark with the texture dy rows above it, rects as fractions [x0,y0,x1,y1,dy]
  for (const [a, bb, c, d, dy] of fx.clone || []) {
    const off = Math.round(dy * H);
    for (let y = Math.round(bb * H); y < Math.round(d * H); y++)
      for (let x = Math.round(a * IW); x < Math.round(c * IW); x++) {
        const di = (y * IW + x) * C, si = ((y - off) * IW + x) * C;
        data[di] = data[si]; data[di + 1] = data[si + 1]; data[di + 2] = data[si + 2];
      }
  }
  // wipe: paint small leftover marks (stuffing ghosts etc.) in the backdrop white; rects as fractions [x0,y0,x1,y1]
  for (const [a, bb, c, d] of fx.wipe || []) {
    for (let y = Math.round(bb * H); y < Math.round(d * H); y++)
      for (let x = Math.round(a * IW); x < Math.round(c * IW); x++) { const i = (y * IW + x) * C; data[i] = data[i + 1] = data[i + 2] = 255; }
  }
  const y0 = Math.round(t * H), y1 = Math.round(b * H), h = y1 - y0;
  const x0 = Math.round(l * IW), W = Math.round(rr * IW) - x0;
  const out = Buffer.alloc(W * h * 3);
  for (let y = 0; y < h; y++) data.copy(out, y * W * 3, ((y0 + y) * IW + x0) * C, ((y0 + y) * IW + x0 + W) * C);

  // background colour = median of the border pixels
  const border: number[] = [];
  for (let x = 0; x < W; x += 2) border.push(x, (h - 1) * W + x);
  for (let y = 0; y < h; y += 2) border.push(y * W, y * W + W - 1);
  const med = (c: number) => { const v = border.map((i) => out[i * 3 + c]).sort((a, b) => a - b); return v[v.length >> 1]; };
  const bg = [med(0), med(1), med(2)];
  // only lift a light, flat off-white backdrop; a pure-white one is left alone (protects white products)
  const bmin = Math.min(...bg);
  // flat off-white backdrop: lift exactly that colour; near-white catalogue backdrop: lift only very light pixels
  const doLift = whiten && bmin >= 225;
  if (doLift) {
    const seen = new Uint8Array(W * h);
    const ok = bmin < 252
      ? (i: number) => Math.abs(out[i * 3] - bg[0]) <= 6 && Math.abs(out[i * 3 + 1] - bg[1]) <= 6 && Math.abs(out[i * 3 + 2] - bg[2]) <= 6
      : (i: number) => { const r = out[i * 3], g = out[i * 3 + 1], b2 = out[i * 3 + 2]; return Math.min(r, g, b2) >= 246 && Math.max(r, g, b2) - Math.min(r, g, b2) <= 6; };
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

  const fadeS = new Float32Array(h).fill(1);
  const unfaded = Buffer.from(out);
  if (f > 0) {
    const fh = Math.max(1, Math.round(f * h));
    for (let y = 0; y < h; y++) {
      const d = Math.min(t > 0 ? y : fh, b < 1 ? h - 1 - y : fh);
      if (d >= fh) continue;
      let s = d / fh; s = s * s * (3 - 2 * s);
      fadeS[y] = s;
      for (let x = 0; x < W; x++) {
        const k = (y * W + x) * 3;
        for (let c = 0; c < 3; c++) out[k + c] = Math.round(255 - (255 - out[k + c]) * s);
      }
    }
  }

  // a=1: real transparent background (product cut out), so no white box can ever show behind it
  if (q.get("a") === "1") {
    const N = W * h, rgba = Buffer.alloc(N * 4), bgm = new Uint8Array(N);
    // the photo's own backdrop colour (light grey studio or white), read from the frame
    const fr: number[] = [];
    for (let x = 0; x < W; x += 3) fr.push(x, (h - 1) * W + x);
    for (let y = 0; y < h; y += 3) fr.push(y * W, y * W + W - 1);
    const md = (c: number) => { const v = fr.map((i) => out[i * 3 + c]).sort((a, b) => a - b); return v[v.length >> 1]; };
    const bgc = [md(0), md(1), md(2)];
    const dist = (i: number) => Math.max(Math.abs(out[i * 3] - bgc[0]), Math.abs(out[i * 3 + 1] - bgc[1]), Math.abs(out[i * 3 + 2] - bgc[2]));
    const bgMin = Math.min(...bgc);
    // backdrop = its own colour, or the lighter studio glow around the product (neutral and at least as light as the backdrop)
    const glow = (i: number) => { const r = out[i * 3], g = out[i * 3 + 1], b2 = out[i * 3 + 2], mn = Math.min(r, g, b2); return mn >= bgMin - 4 && Math.max(r, g, b2) - mn <= 12; };
    const isBg = (i: number) => { const r = out[i * 3], g = out[i * 3 + 1], b2 = out[i * 3 + 2], mn = Math.min(r, g, b2); return dist(i) <= 14 || glow(i) || (mn >= 238 && Math.max(r, g, b2) - mn <= 10); };
    const st: number[] = [];
    for (let x = 0; x < W; x++) st.push(x, (h - 1) * W + x);
    for (let y = 0; y < h; y++) st.push(y * W, y * W + W - 1);
    while (st.length) {
      const i = st.pop()!;
      if (bgm[i] || !isBg(i)) continue;
      bgm[i] = 1;
      const x = i % W, y = (i / W) | 0;
      if (x > 0) st.push(i - 1);
      if (x < W - 1) st.push(i + 1);
      if (y > 0) st.push(i - W);
      if (y < h - 1) st.push(i + W);
    }
    // enclosed pure-white holes (inside a bracelet, under a bag handle): background too, if big enough
    const hole = (i: number) => { const r = out[i * 3], g = out[i * 3 + 1], b2 = out[i * 3 + 2], mn = Math.min(r, g, b2); return mn >= 249 && Math.max(r, g, b2) - mn <= 4; };
    const vis = new Uint8Array(N);
    for (let s0 = 0; s0 < N; s0++) {
      if (bgm[s0] || vis[s0] || !hole(s0)) continue;
      const comp: number[] = [], q2 = [s0];
      vis[s0] = 1;
      while (q2.length) {
        const i = q2.pop()!;
        comp.push(i);
        const x = i % W, y = (i / W) | 0;
        for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, y > 0 ? i - W : -1, y < h - 1 ? i + W : -1])
          if (j >= 0 && !vis[j] && !bgm[j] && hole(j)) { vis[j] = 1; q2.push(j); }
      }
      if (comp.length >= N * 0.002) for (const i of comp) bgm[i] = 1;
    }
    // ring of 2 px around the background: soft edge, colour un-mixed from the white backdrop
    const near = new Uint8Array(N);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (bgm[i]) continue;
        for (let dy = -2; dy <= 2 && !near[i]; dy++)
          for (let dx = -2; dx <= 2; dx++) {
            const xx = x + dx, yy = y + dy;
            if (xx >= 0 && yy >= 0 && xx < W && yy < h && bgm[yy * W + xx]) { near[i] = 1; break; }
          }
      }
    for (let i = 0; i < N; i++) {
      const fs = fadeS[(i / W) | 0];
      const src = fs < 1 ? unfaded : out;
      const r = src[i * 3], g = src[i * 3 + 1], b2 = src[i * 3 + 2], o = i * 4;
      if (bgm[i]) { rgba[o + 3] = 0; continue; }
      let a = 1;
      // soft edge: how far the pixel is from the backdrop colour; colour un-mixed from that backdrop (no light halo)
      if (near[i]) a = glow(i) ? 0.04 : Math.max(0.04, Math.min(1, (dist(i) - 8) / 48));
      const un = (c: number, k: number) => Math.max(0, Math.min(255, Math.round(bgc[k] + (c - bgc[k]) / a)));
      rgba[o] = a < 1 ? un(r, 0) : r; rgba[o + 1] = a < 1 ? un(g, 1) : g; rgba[o + 2] = a < 1 ? un(b2, 2) : b2; rgba[o + 3] = Math.round(a * fs * 255);
    }
    let pic = sharp(rgba, { raw: { width: W, height: h, channels: 4 } });
    // tight=1: crop to the product itself (small margin), so a wide belt fills its tile instead of floating in empty space
    if (q.get("tight") === "1") {
      let x0 = W, y0 = h, x1 = -1, y1 = -1;
      for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) if (rgba[(y * W + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 > x0 && y1 > y0) {
        const m = Math.round(Math.max(x1 - x0, y1 - y0) * 0.03);
        const left = Math.max(0, x0 - m), top = Math.max(0, y0 - m);
        pic = sharp(await pic.png().toBuffer()).extract({ left, top, width: Math.min(W, x1 + m + 1) - left, height: Math.min(h, y1 + m + 1) - top });
      }
    }
    const png = await pic.webp({ quality: 90, alphaQuality: 100 }).toBuffer();
    return new Response(new Uint8Array(png), {
      headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable", "Access-Control-Allow-Origin": "https://panel.kbchrono.com" },
    });
  }

  let flat = sharp(out, { raw: { width: W, height: h, channels: 3 } });
  // m=1: "white to transparent" — looks exactly like the multiply blend on any background, but works everywhere
  if (q.get("m") === "1") {
    const N = W * h, rgba = Buffer.alloc(N * 4);
    for (let i = 0; i < N; i++) {
      const r = out[i * 3], g = out[i * 3 + 1], b2 = out[i * 3 + 2], o = i * 4;
      const a = 1 - Math.min(r, g, b2) / 255;
      if (a <= 0.004) { rgba[o + 3] = 0; continue; }
      rgba[o] = Math.round(255 - (255 - r) / a); rgba[o + 1] = Math.round(255 - (255 - g) / a); rgba[o + 2] = Math.round(255 - (255 - b2) / a);
      rgba[o + 3] = Math.round(a * 255);
    }
    flat = sharp(rgba, { raw: { width: W, height: h, channels: 4 } });
  }
  // tight=1 (no cut-out): crop to the product so wide thin pieces (belts, sunglasses) fill their tile; shown with the multiply blend
  if (q.get("tight") === "1") {
    let x0 = W, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) { const k = (y * W + x) * 3; if (Math.min(out[k], out[k + 1], out[k + 2]) < 228) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
    if (x1 > x0 && y1 > y0) {
      const m = Math.round(Math.max(x1 - x0, y1 - y0) * 0.04);
      const left = Math.max(0, x0 - m), top = Math.max(0, y0 - m);
      flat = sharp(await flat.png().toBuffer()).extract({ left, top, width: Math.min(W, x1 + m + 1) - left, height: Math.min(h, y1 + m + 1) - top });
    }
  }
  const webp = await flat.webp({ quality: 90, alphaQuality: 100 }).toBuffer();
  return new Response(new Uint8Array(webp), {
    headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable", "Access-Control-Allow-Origin": "https://panel.kbchrono.com" },
  });
}
