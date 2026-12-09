export interface ExtractedPalette {
  bg: string;
  spotlight: string;
  fg: string;
  muted: string;
  isLight: boolean;
  toneName: string;
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  switch (max) {
    case r:
      h = (g - b) / d + (g < b ? 6 : 0);
      break;
    case g:
      h = (b - r) / d + 2;
      break;
    case b:
      h = (r - g) / d + 4;
      break;
  }
  return [h * 60, s, l];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0,
    g = 0,
    b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [
    Math.round((r + m) * 255),
    Math.round((g + m) * 255),
    Math.round((b + m) * 255),
  ];
}

function toHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0"))
      .join("")
  );
}

function relativeLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function hueToToneName(h: number, s: number, l: number): string {
  if (s < 0.14) {
    if (l > 0.62) return "PEARL";
    if (l > 0.35) return "SLATE";
    return "MIDNIGHT";
  }
  if (h < 14 || h >= 342) return l < 0.36 ? "BORDEAUX" : "CRIMSON";
  if (h < 38) return l > 0.42 ? "COGNAC" : "AMBER";
  if (h < 68) return "SAFFRON";
  if (h < 162) return "EMERALD";
  if (h < 205) return "AZURE";
  if (h < 252) return "SAPPHIRE";
  if (h < 298) return "AMETHYST";
  return "ROSE";
}

const paletteCache = new Map<string, ExtractedPalette>();

/**
 * Extracts the true dominant luxury stage colour directly from a product image.
 * Ensures yellow bags get a rich golden-yellow stage, green dials get emerald,
 * tan leather gets warm cognac, silver/pearl gets soft ice-pearl, black gets midnight.
 */
export function extractProductPalette(
  src: string,
  fallback: ExtractedPalette
): Promise<ExtractedPalette> {
  if (!src || typeof window === "undefined") return Promise.resolve(fallback);
  if (paletteCache.has(src)) return Promise.resolve(paletteCache.get(src)!);

  return new Promise((resolve) => {
    const img = new Image();
    if (!src.startsWith("data:") && !src.startsWith("blob:")) {
      img.crossOrigin = "anonymous";
    }

    img.onload = () => {
      try {
        const size = 48;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) return resolve(fallback);

        ctx.drawImage(img, 0, 0, size, size);
        const data = ctx.getImageData(0, 0, size, size).data;

        // 24 hue buckets (15 degrees each) for chromatic pixels
        const buckets = Array.from({ length: 24 }, () => ({
          weight: 0,
          r: 0,
          g: 0,
          b: 0,
        }));

        let totalOpaque = 0;
        let brightNeutral = 0;
        let darkNeutral = 0;

        for (let y = 0; y < size; y++) {
          for (let x = 0; x < size; x++) {
            const i = (y * size + x) * 4;
            const a = data[i + 3];
            if (a < 150) continue;
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];

            // Skip pure white backdrop pixels if any
            if (r > 242 && g > 242 && b > 242) continue;

            totalOpaque++;
            const [h, s, l] = rgbToHsl(r, g, b);

            if (s < 0.1 || l < 0.07 || l > 0.92) {
              if (l > 0.58) brightNeutral++;
              else darkNeutral++;
              continue;
            }

            // Boost pixels near the center (watch dials, gemstones, bag body) over neutral steel straps
            const inCenter =
              x >= size * 0.25 &&
              x <= size * 0.75 &&
              y >= size * 0.22 &&
              y <= size * 0.75;
            const centerBoost = inCenter ? 2.5 : 1.0;

            const vibrance =
              s * (1 - Math.abs(l - 0.5) * 0.75) * centerBoost;
            const idx = Math.floor(h / 15) % 24;
            buckets[idx].weight += vibrance;
            buckets[idx].r += r * vibrance;
            buckets[idx].g += g * vibrance;
            buckets[idx].b += b * vibrance;
          }
        }

        const best = buckets.reduce((a, b) => (b.weight > a.weight ? b : a), buckets[0]);

        let bgRgb: [number, number, number];
        let toneName: string;

        // Even a compact coloured dial (like olive/emerald green on a steel watch) wins cleanly
        if (best.weight > Math.max(1.2, totalOpaque * 0.005)) {
          const avgR = best.r / best.weight;
          const avgG = best.g / best.weight;
          const avgB = best.b / best.weight;
          const [h, s, l] = rgbToHsl(avgR, avgG, avgB);

          // Tune into a rich luxury stage background colour matching the exact hue
          const stageS = Math.min(0.78, Math.max(0.38, s * 1.15));
          const isYellow = h >= 40 && h <= 68;
          const stageL = isYellow
            ? Math.min(0.56, Math.max(0.44, l * 0.88))
            : Math.min(0.38, Math.max(0.18, l * 0.72));

          bgRgb = hslToRgb(h, stageS, stageL);
          toneName = hueToToneName(h, stageS, stageL);
        } else if (brightNeutral > darkNeutral * 1.15) {
          // Silver / white / pearl piece -> cool pearl stage
          bgRgb = [217, 225, 232];
          toneName = "PEARL";
        } else {
          // Dark steel / black piece -> deep midnight stage
          bgRgb = [14, 23, 42];
          toneName = "MIDNIGHT";
        }

        const lum = relativeLuminance(bgRgb[0], bgRgb[1], bgRgb[2]);
        const isLight = lum > 0.34;
        const bg = toHex(bgRgb[0], bgRgb[1], bgRgb[2]);
        const fg = isLight ? "#141416" : "#F7F4EE";
        const muted = isLight ? "rgba(20,20,22,0.62)" : "rgba(247,244,238,0.7)";
        const spotlight = isLight
          ? "radial-gradient(circle at 50% 46%, rgba(255,255,255,0.42) 0%, transparent 62%)"
          : "radial-gradient(circle at 50% 46%, rgba(255,255,255,0.12) 0%, transparent 62%)";

        const result: ExtractedPalette = {
          bg,
          spotlight,
          fg,
          muted,
          isLight,
          toneName,
        };
        paletteCache.set(src, result);
        resolve(result);
      } catch {
        resolve(fallback);
      }
    };

    img.onerror = () => resolve(fallback);
    img.src = src;
  });
}
