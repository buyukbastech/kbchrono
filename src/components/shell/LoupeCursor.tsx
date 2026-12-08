"use client";

import { useEffect, useRef, useState } from "react";
import { useStage } from "@/components/providers/StageProvider";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * Desktop-only signature cursor:
 * - Default: 6px dot + 32px ring
 * - Over product images: 108px round 2x magnifying Loupe
 * - Over rails/carousels: DRAG
 * - Over cards: VIEW
 */
export function LoupeCursor() {
  const { cursorMode, loupeSrc } = useStage();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: -200, y: -200, rx: -200, ry: -200 });

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    if (!isFinePointer) return;
    setEnabled(true);

    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      pos.current.x = e.clientX;
      pos.current.y = e.clientY;
      setVisible(true);
    };
    const onLeave = () => setVisible(false);

    const render = () => {
      pos.current.rx += (pos.current.x - pos.current.rx) * 0.18;
      pos.current.ry += (pos.current.y - pos.current.ry) * 0.18;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${pos.current.x}px, ${pos.current.y}px, 0)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${pos.current.rx}px, ${pos.current.ry}px, 0)`;
      }
      rafId = requestAnimationFrame(render);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    rafId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled || !visible) return null;

  const isLoupe = cursorMode === "loupe" && Boolean(loupeSrc);
  const isLabel = cursorMode === "drag" || cursorMode === "view";

  return (
    <div className="pointer-events-none fixed inset-0 z-[120]" aria-hidden="true">
      {/* 6px inner dot */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 -ml-[3px] -mt-[3px] h-[6px] w-[6px] rounded-full transition-opacity duration-200"
        style={{
          backgroundColor: "var(--scene-accent)",
          opacity: isLoupe || isLabel ? 0 : 1,
        }}
      />

      {/* Outer ring / Loupe / Label */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 flex items-center justify-center rounded-full overflow-hidden transition-[width,height,margin,border-color,background-color] duration-200 ease-kb-out"
        style={{
          width: isLoupe ? 104 : isLabel ? 68 : 32,
          height: isLoupe ? 104 : isLabel ? 68 : 32,
          marginLeft: isLoupe ? -52 : isLabel ? -34 : -16,
          marginTop: isLoupe ? -52 : isLabel ? -34 : -16,
          border: `1px solid ${isLoupe ? "var(--scene-accent)" : "var(--scene-fg)"}`,
          backgroundColor: isLoupe
            ? "rgba(11, 11, 12, 0.9)"
            : isLabel
            ? "var(--scene-bg)"
            : "transparent",
          boxShadow: isLoupe ? "0 18px 40px rgba(0,0,0,0.45)" : "none",
        }}
      >
        {isLoupe && loupeSrc ? (
          <img
            src={loupeSrc}
            alt=""
            className="h-full w-full object-contain scale-[1.85]"
          />
        ) : isLabel ? (
          <span
            className="font-mono text-[10px] tracking-[0.2em] uppercase"
            style={{ color: "var(--scene-fg)" }}
          >
            {cursorMode === "drag" ? "DRAG" : "VIEW"}
          </span>
        ) : null}
      </div>
    </div>
  );
}
