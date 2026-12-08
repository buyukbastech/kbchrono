"use client";

import { useEffect, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * First-visit preloader (<= 1.5s):
 * - Thin bezel ring draws while mono counter ticks 00 -> 12
 * - Splits open onto the hero already rendered underneath (never blocks LCP)
 * - Skipped on return visits and with prefers-reduced-motion
 */
export function Preloader() {
  const [visible, setVisible] = useState(false);
  const [splitting, setSplitting] = useState(false);
  const [hour, setHour] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    try {
      if (sessionStorage.getItem("kb_preloaded") === "1") return;
      sessionStorage.setItem("kb_preloaded", "1");
    } catch {
      return;
    }

    setVisible(true);
    let step = 0;
    const interval = setInterval(() => {
      step += 1;
      setHour(step);
      if (step >= 12) {
        clearInterval(interval);
        setSplitting(true);
        setTimeout(() => setVisible(false), 520);
      }
    }, 82);

    return () => clearInterval(interval);
  }, []);

  if (!visible) return null;

  const progress = hour / 12;
  const r = 44;
  const circ = 2 * Math.PI * r;

  return (
    <div
      className="fixed inset-0 z-[200] pointer-events-none flex flex-col"
      aria-hidden="true"
    >
      {/* Top curtain */}
      <div
        className="flex-1 bg-[#0B0B0C] transition-transform duration-500 ease-kb-inout"
        style={{ transform: splitting ? "translateY(-100%)" : "translateY(0)" }}
      />
      {/* Bottom curtain */}
      <div
        className="flex-1 bg-[#0B0B0C] transition-transform duration-500 ease-kb-inout"
        style={{ transform: splitting ? "translateY(100%)" : "translateY(0)" }}
      />

      {/* Center bezel ring + counter */}
      <div
        className="fixed inset-0 flex flex-col items-center justify-center gap-5 transition-opacity duration-300"
        style={{ opacity: splitting ? 0 : 1 }}
      >
        <div className="relative flex items-center justify-center">
          <svg width="104" height="104" viewBox="0 0 104 104">
            <circle
              cx="52"
              cy="52"
              r={r}
              fill="none"
              stroke="rgba(243,239,231,0.12)"
              strokeWidth="1"
            />
            <circle
              cx="52"
              cy="52"
              r={r}
              fill="none"
              stroke="#C9A96E"
              strokeWidth="1.25"
              strokeDasharray={circ}
              strokeDashoffset={circ * (1 - progress)}
              transform="rotate(-90 52 52)"
              style={{ transition: "stroke-dashoffset 80ms linear" }}
            />
          </svg>
          <span className="absolute font-mono text-sm tracking-[0.22em] text-[#F3EFE7] tabular-nums">
            {String(hour).padStart(2, "0")}
          </span>
        </div>
        <span className="font-display text-xs tracking-[0.42em] uppercase text-[#C9A96E]">
          KBCHRONO
        </span>
      </div>
    </div>
  );
}
