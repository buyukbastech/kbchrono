"use client";

import { useEffect, useState } from "react";

const processedCache = new Map<string, string>();
const pending = new Map<string, Promise<string>>();

/**
 * Policy: the 1st (cover) photo of every product is always a transparent PNG cutout.
 * If the uploaded cover still has an opaque white studio box, strip it via a safe
 * border-only flood-fill (never touches transparent PNGs or interior highlights).
 */
export function cutoutImage(src: string): Promise<string> {
  if (!src || typeof window === "undefined") return Promise.resolve(src);
  const cached = processedCache.get(src);
  if (cached) return Promise.resolve(cached);
  const inflight = pending.get(src);
  if (inflight) return inflight;

  const job = new Promise<string>((resolve) => {
    const done = (value: string) => {
      processedCache.set(src, value);
      pending.delete(src);
      resolve(value);
    };

    const img = new Image();
    if (!src.startsWith("data:") && !src.startsWith("blob:")) {
      img.crossOrigin = "anonymous";
    }

    img.onerror = () => done(src);
    img.onload = () => {
      try {
        const natW = img.naturalWidth || img.width;
        const natH = img.naturalHeight || img.height;
        if (!natW || !natH) return done(src);

        const maxDim = 900;
        const scale = Math.min(1, maxDim / Math.max(natW, natH));
        const w = Math.max(1, Math.round(natW * scale));
        const h = Math.max(1, Math.round(natH * scale));

        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) return done(src);

        ctx.drawImage(img, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;

        // Corner probe: transparent already -> keep original untouched
        const corners = [
          [1, 1],
          [w - 2, 1],
          [1, h - 2],
          [w - 2, h - 2],
        ];
        let transparentCorners = 0;
        let whiteCorners = 0;
        let bgR = 0;
        let bgG = 0;
        let bgB = 0;
        for (const [cx, cy] of corners) {
          const i = (cy * w + cx) * 4;
          const a = data[i + 3];
          if (a < 25) transparentCorners++;
          else if (
            a > 240 &&
            data[i] > 232 &&
            data[i + 1] > 232 &&
            data[i + 2] > 232 &&
            Math.max(data[i], data[i + 1], data[i + 2]) -
              Math.min(data[i], data[i + 1], data[i + 2]) <
              20
          ) {
            whiteCorners++;
            bgR += data[i];
            bgG += data[i + 1];
            bgB += data[i + 2];
          }
        }
        if (transparentCorners >= 2 || whiteCorners < 3) return done(src);
        bgR = Math.round(bgR / whiteCorners);
        bgG = Math.round(bgG / whiteCorners);
        bgB = Math.round(bgB / whiteCorners);

        const total = w * h;
        const visited = new Uint8Array(total);
        const queue = new Int32Array(total);
        let head = 0;
        let tail = 0;

        const isBg = (p: number) => {
          const i = p * 4;
          if (data[i + 3] <= 25) return true;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          return (
            r > 228 &&
            g > 228 &&
            b > 228 &&
            Math.max(r, g, b) - Math.min(r, g, b) < 22 &&
            Math.abs(r - bgR) < 28 &&
            Math.abs(g - bgG) < 28 &&
            Math.abs(b - bgB) < 28
          );
        };
        const enqueue = (p: number) => {
          if (visited[p] === 0 && isBg(p)) {
            visited[p] = 1;
            queue[tail++] = p;
          }
        };

        for (let x = 0; x < w; x++) {
          enqueue(x);
          enqueue((h - 1) * w + x);
        }
        for (let y = 1; y < h - 1; y++) {
          enqueue(y * w);
          enqueue(y * w + (w - 1));
        }
        while (head < tail) {
          const cur = queue[head++];
          data[cur * 4 + 3] = 0;
          const cx = cur % w;
          const cy = (cur - cx) / w;
          if (cx > 0) enqueue(cur - 1);
          if (cx < w - 1) enqueue(cur + 1);
          if (cy > 0) enqueue(cur - w);
          if (cy < h - 1) enqueue(cur + w);
        }

        // Soften 1px fringe next to removed background
        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const p = y * w + x;
            if (visited[p] === 1) continue;
            if (
              visited[p - 1] === 1 ||
              visited[p + 1] === 1 ||
              visited[p - w] === 1 ||
              visited[p + w] === 1
            ) {
              const i = p * 4;
              const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
              if (avg > 215) {
                const keep = Math.max(0, Math.min(1, (252 - avg) / 37));
                data[i + 3] = Math.round(data[i + 3] * keep);
              }
            }
          }
        }

        ctx.putImageData(imageData, 0, 0);
        done(canvas.toDataURL("image/png"));
      } catch {
        done(src);
      }
    };

    img.src = src;
  });

  pending.set(src, job);
  return job;
}

/** React hook: returns original src instantly, then the transparent PNG cutout. */
export function useCutoutSrc(src: string): string {
  const [out, setOut] = useState<string>(() => processedCache.get(src) || src);

  useEffect(() => {
    let alive = true;
    setOut(processedCache.get(src) || src);
    cutoutImage(src).then((res) => {
      if (alive) setOut(res);
    });
    return () => {
      alive = false;
    };
  }, [src]);

  return out;
}

export function SmartProductImage({
  src,
  alt,
  className,
  loading = "lazy",
}: {
  src: string;
  alt: string;
  className?: string;
  loading?: "eager" | "lazy";
}) {
  const out = useCutoutSrc(src);
  if (!out) return null;
  return (
    <img
      src={out}
      alt={alt}
      loading={loading}
      decoding="async"
      className={className}
    />
  );
}
