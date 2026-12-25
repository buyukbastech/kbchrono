"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

/** Colour of each swatch = the real colour of that variant's cover photo (sampled in the browser). */
const cache = new Map<string, string>();

function sample(src: string): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => {
      try {
        const S = 64;
        const c = document.createElement("canvas");
        c.width = S;
        c.height = S;
        const ctx = c.getContext("2d", { willReadFrequently: true });
        if (!ctx) return resolve(null);
        ctx.drawImage(img, 0, 0, S, S);
        const d = ctx.getImageData(0, 0, S, S).data;
        const rs: number[] = [], gs: number[] = [], bs: number[] = [];
        // central area holds the product body; skip transparent and backdrop-like pixels
        for (let y = Math.floor(S * 0.25); y < Math.floor(S * 0.85); y++) {
          for (let x = Math.floor(S * 0.2); x < Math.floor(S * 0.8); x++) {
            const i = (y * S + x) * 4;
            const r = d[i], g = d[i + 1], b = d[i + 2], a = d[i + 3];
            if (a < 200) continue;
            const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
            if (mn > 225 && mx - mn < 18) continue; // white / light grey studio background
            rs.push(r); gs.push(g); bs.push(b);
          }
        }
        if (rs.length < 30) return resolve(null);
        const med = (a: number[]) => a.sort((p, q) => p - q)[Math.floor(a.length / 2)];
        const hex = "#" + [med(rs), med(gs), med(bs)].map((v) => v.toString(16).padStart(2, "0")).join("");
        resolve(hex);
      } catch {
        resolve(null); // tainted canvas etc. → keep the name-based colour
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export function TrueSwatch({ href, title, image, fallback, active }: { href: string; title: string; image?: string | null; fallback: string; active: boolean }) {
  const [hex, setHex] = useState<string>(() => (image && cache.get(image)) || fallback);
  useEffect(() => {
    if (!image) return;
    const hit = cache.get(image);
    if (hit) { setHex(hit); return; }
    let alive = true;
    sample(image).then((h) => {
      if (!h) return;
      cache.set(image, h);
      if (alive) setHex(h);
    });
    return () => { alive = false; };
  }, [image]);
  return (
    <Link
      href={href}
      title={title}
      aria-label={title}
      className={`h-[22px] w-[22px] rounded-full ${active ? "outline outline-2 outline-offset-2 outline-[var(--kb-ink)]" : ""}`}
      style={{ background: hex, border: "1px solid #CFCAC0" }}
    />
  );
}
