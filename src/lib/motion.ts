export const MOTION = {
  ease: {
    out: [0.16, 1, 0.3, 1] as const,
    inOut: [0.76, 0, 0.24, 1] as const,
    gsapOut: "power4.out",
    gsapInOut: "power3.inOut",
  },
  dur: {
    micro: 0.18,
    ui: 0.38,
    reveal: 1.0,
    scene: 0.85,
  },
  stagger: {
    letters: 0.03,
    lines: 0.06,
    cards: 0.08,
  },
};

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const SCRAMBLE_CHARS = "0123456789ABCDEF·";

/**
 * Short mechanical counter text-scramble (~280ms) for mono prices and counters.
 */
export function scrambleText(
  target: string,
  onUpdate: (value: string) => void,
  durationMs = 280
): () => void {
  if (prefersReducedMotion()) {
    onUpdate(target);
    return () => {};
  }

  const start = performance.now();
  let frameId = 0;

  const tick = (now: number) => {
    const progress = Math.min(1, (now - start) / durationMs);
    const revealed = Math.floor(progress * target.length);
    let out = "";
    for (let i = 0; i < target.length; i++) {
      const ch = target[i];
      if (i < revealed || ch === " " || ch === "," || ch === "." || ch === "/") {
        out += ch;
      } else {
        out += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
      }
    }
    onUpdate(out);
    if (progress < 1) {
      frameId = requestAnimationFrame(tick);
    } else {
      onUpdate(target);
    }
  };

  frameId = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(frameId);
}
