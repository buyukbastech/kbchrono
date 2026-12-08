"use client";

import { useEffect, useState } from "react";

/**
 * 28px horological bezel progress ring in bottom-start corner
 * (bottom-left in LTR, bottom-right in RTL) with a minute hand that ticks forward.
 */
export function BezelProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const max =
        document.documentElement.scrollHeight - window.innerHeight;
      if (max <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(1, Math.max(0, window.scrollY / max)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const r = 11.5;
  const circumference = 2 * Math.PI * r;
  const dashOffset = circumference * (1 - progress);
  const angle = Math.round(progress * 360);

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Scroll to top"
      className="fixed bottom-6 start-6 z-40 flex h-11 w-11 items-center justify-center rounded-full transition-transform duration-200 hover:scale-110"
      title={`${Math.round(progress * 100)}%`}
    >
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
        {/* Bezel track */}
        <circle
          cx="14"
          cy="14"
          r={r}
          fill="none"
          stroke="var(--scene-hairline)"
          strokeWidth="1.25"
        />
        {/* Active bezel arc */}
        <circle
          cx="14"
          cy="14"
          r={r}
          fill="none"
          stroke="var(--scene-accent)"
          strokeWidth="1.5"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          transform="rotate(-90 14 14)"
          style={{ transition: "stroke-dashoffset 120ms linear" }}
        />
        {/* 12 hour index ticks */}
        {[0, 90, 180, 270].map((deg) => (
          <line
            key={deg}
            x1="14"
            y1="3.5"
            x2="14"
            y2="5.2"
            stroke="var(--scene-fg)"
            strokeOpacity="0.45"
            strokeWidth="1"
            transform={`rotate(${deg} 14 14)`}
          />
        ))}
        {/* Minute hand */}
        <g transform={`rotate(${angle} 14 14)`}>
          <line
            x1="14"
            y1="14"
            x2="14"
            y2="6.5"
            stroke="var(--scene-accent)"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
        </g>
        <circle cx="14" cy="14" r="1.4" fill="var(--scene-fg)" />
      </svg>
    </button>
  );
}
