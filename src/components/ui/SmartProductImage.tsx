"use client";

import { useEffect, useState } from "react";

const processedCache = new Map<string, string>();
const pending = new Map<string, Promise<string>>();

// ── IndexedDB persistent cache so AI cutouts survive page reloads ──
const IDB_NAME = "kb_cutout_cache_v1";
const IDB_STORE = "cutouts";

function openCutoutDb(): Promise<IDBDatabase | null> {
  if (typeof window === "undefined" || !("indexedDB" in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbGet(key: string): Promise<Blob | null> {
  const db = await openCutoutDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, "readonly");
      const req = tx.objectStore(IDB_STORE).get(key);
      req.onsuccess = () => resolve(req.result instanceof Blob ? req.result : null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbSet(key: string, blob: Blob): Promise<void> {
  const db = await openCutoutDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).put(blob, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

// Serialize AI segmentation jobs (1 at a time) so CPU/GPU stays smooth
let aiChain: Promise<unknown> = Promise.resolve();

function runAiCutout(src: string): Promise<string> {
  const task = aiChain.then(async () => {
    const cachedBlob = await idbGet(src);
    if (cachedBlob) {
      return URL.createObjectURL(cachedBlob);
    }
    try {
      const { removeBackground } = await import("@imgly/background-removal");
      const res = await fetch(src, { mode: "cors" });
      if (!res.ok) return src;
      const inputBlob = await res.blob();
      const outBlob = await removeBackground(inputBlob, {
        model: "isnet_quint8",
        output: { format: "image/png", quality: 0.9 },
      });
      await idbSet(src, outBlob);
      return URL.createObjectURL(outBlob);
    } catch {
      return src;
    }
  });
  aiChain = task.catch(() => undefined);
  return task;
}

/**
 * Policy: the 1st (cover) photo of every product on the storefront vitrin is always
 * a transparent PNG cutout with no background.
 * 1. Already transparent PNG/WebP -> keep original instantly (0 ms).
 * 2. Solid white studio box -> strip via safe border-only flood-fill (~15 ms).
 * 3. Complex real-world photo (e.g. handheld photo) -> lazy AI cutout + IndexedDB cache.
 */
export function cutoutImage(
  src: string,
  options: { stripComplexBg?: boolean } = { stripComplexBg: true }
): Promise<string> {
  if (!src || typeof window === "undefined") return Promise.resolve(src);
  const stripComplex = options.stripComplexBg !== false;
  const cacheKey = `${stripComplex ? "ai:" : "white:"}${src}`;

  const cached = processedCache.get(cacheKey);
  if (cached) return Promise.resolve(cached);
  const inflight = pending.get(cacheKey);
  if (inflight) return inflight;

  const job = new Promise<string>((resolve) => {
    const done = (value: string) => {
      processedCache.set(cacheKey, value);
      pending.delete(cacheKey);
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

        // Corner probe: check if already transparent or solid white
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

        // Helper: remove enclosed pure-white studio holes (e.g. inside bag handles,
        // bracelet rings) without touching shaded white straps, dials, or glints.
        const removeEnclosedWhiteHoles = (): boolean => {
          const totalPx = w * h;
          const seen = new Uint8Array(totalPx);
          const q = new Int32Array(totalPx);
          const minHoleArea = Math.max(80, Math.round(totalPx * 0.0012));
          let removedAny = false;

          const isPureStudioWhite = (p: number) => {
            const i = p * 4;
            if (data[i + 3] < 240) return false;
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            return (
              r >= 246 &&
              g >= 246 &&
              b >= 246 &&
              Math.max(r, g, b) - Math.min(r, g, b) <= 6
            );
          };

          for (let start = 0; start < totalPx; start++) {
            if (seen[start] || !isPureStudioWhite(start)) continue;
            let hHead = 0;
            let hTail = 0;
            seen[start] = 1;
            q[hTail++] = start;
            let brightSum = 0;

            while (hHead < hTail) {
              const cur = q[hHead++];
              const ci = cur * 4;
              brightSum += (data[ci] + data[ci + 1] + data[ci + 2]) / 3;
              const cx = cur % w;
              const cy = (cur - cx) / w;
              if (cx > 0) {
                const n = cur - 1;
                if (!seen[n] && isPureStudioWhite(n)) {
                  seen[n] = 1;
                  q[hTail++] = n;
                }
              }
              if (cx < w - 1) {
                const n = cur + 1;
                if (!seen[n] && isPureStudioWhite(n)) {
                  seen[n] = 1;
                  q[hTail++] = n;
                }
              }
              if (cy > 0) {
                const n = cur - w;
                if (!seen[n] && isPureStudioWhite(n)) {
                  seen[n] = 1;
                  q[hTail++] = n;
                }
              }
              if (cy < h - 1) {
                const n = cur + w;
                if (!seen[n] && isPureStudioWhite(n)) {
                  seen[n] = 1;
                  q[hTail++] = n;
                }
              }
            }

            const avgBright = brightSum / hTail;
            if (hTail >= minHoleArea && avgBright >= 250.5) {
              removedAny = true;
              for (let k = 0; k < hTail; k++) {
                data[q[k] * 4 + 3] = 0;
              }
              // Soften 1px halo right along the inner handle edge
              for (let k = 0; k < hTail; k++) {
                const cur = q[k];
                const cx = cur % w;
                const cy = (cur - cx) / w;
                const neighbors = [
                  cx > 0 ? cur - 1 : -1,
                  cx < w - 1 ? cur + 1 : -1,
                  cy > 0 ? cur - w : -1,
                  cy < h - 1 ? cur + w : -1,
                ];
                for (const nb of neighbors) {
                  if (nb < 0) continue;
                  const ni = nb * 4;
                  if (data[ni + 3] === 0) continue;
                  const navg = (data[ni] + data[ni + 1] + data[ni + 2]) / 3;
                  if (navg > 210) {
                    const keep = Math.max(0, Math.min(1, (252 - navg) / 42));
                    data[ni + 3] = Math.round(data[ni + 3] * keep);
                  }
                }
              }
            }
          }
          return removedAny;
        };

        // Case 1: Already transparent PNG/WebP -> still clean any enclosed pure-white handle holes
        if (transparentCorners >= 2) {
          if (removeEnclosedWhiteHoles()) {
            ctx.putImageData(imageData, 0, 0);
            return done(canvas.toDataURL("image/png"));
          }
          return done(src);
        }

        // Case 3: Complex real-world photo (not white, not transparent) -> AI cutout
        if (whiteCorners < 3) {
          if (!stripComplex) return done(src);
          runAiCutout(src).then(done);
          return;
        }

        // Case 2: Solid white studio box -> fast border-only flood-fill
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

        // Also remove any enclosed pure-white holes (e.g. inside bag handles)
        removeEnclosedWhiteHoles();

        ctx.putImageData(imageData, 0, 0);
        done(canvas.toDataURL("image/png"));
      } catch {
        done(src);
      }
    };

    img.src = src;
  });

  pending.set(cacheKey, job);
  return job;
}

/** React hook: returns original src instantly, then the transparent PNG cutout. */
export function useCutoutSrc(src: string, stripComplexBg = true): string {
  const cacheKey = `${stripComplexBg ? "ai:" : "white:"}${src}`;
  const [out, setOut] = useState<string>(() => processedCache.get(cacheKey) || src);

  useEffect(() => {
    let alive = true;
    setOut(processedCache.get(cacheKey) || src);
    cutoutImage(src, { stripComplexBg }).then((res) => {
      if (alive) setOut(res);
    });
    return () => {
      alive = false;
    };
  }, [src, stripComplexBg, cacheKey]);

  return out;
}

export function SmartProductImage({
  src,
  alt,
  className,
  loading = "lazy",
  stripComplexBg = true,
}: {
  src: string;
  alt: string;
  className?: string;
  loading?: "eager" | "lazy";
  stripComplexBg?: boolean;
}) {
  const out = useCutoutSrc(src, stripComplexBg);
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    setWaited(false);
    const t = setTimeout(() => setWaited(true), 2500); // never leave a photo hidden if the cut-out fails
    return () => clearTimeout(t);
  }, [src]);
  if (!out) return null;
  // A photo with a white background stays invisible until its cut-out is ready,
  // so the white box never flashes. Transparent PNG/WebP files show at once.
  const clearAlready = /\.(png|webp)(\?|$)/i.test(src);
  const ready = clearAlready || out !== src || waited;
  return (
    <img
      src={out}
      alt={alt}
      loading={loading}
      decoding="async"
      className={className}
      style={{ opacity: ready ? 1 : 0, transition: "opacity .35s ease" }}
    />
  );
}
