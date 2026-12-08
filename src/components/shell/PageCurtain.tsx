"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * 600ms scene-coloured curtain sweep on route transitions.
 */
export function PageCurtain() {
  const pathname = usePathname();
  const prevPath = useRef(pathname);
  const [phase, setPhase] = useState<"idle" | "in" | "out">("idle");

  useEffect(() => {
    if (prevPath.current === pathname) return;
    prevPath.current = pathname;
    if (prefersReducedMotion()) return;

    setPhase("in");
    const t1 = setTimeout(() => setPhase("out"), 240);
    const t2 = setTimeout(() => setPhase("idle"), 620);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [pathname]);

  if (phase === "idle") return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[180] pointer-events-none transition-transform duration-300 ease-kb-inout"
      style={{
        backgroundColor: "var(--scene-bg)",
        transform:
          phase === "in" ? "translateY(0%)" : "translateY(-100%)",
      }}
    />
  );
}
