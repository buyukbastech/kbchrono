"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useRef, useState } from "react";
import type { Product } from "@/lib/commerce/types";
import { useStage } from "@/components/providers/StageProvider";
import { formatPrice } from "@/lib/currency";

/**
 * Reference C: Interactive Hanger Rail for Rare Bags
 * Bags hang on a brushed-brass curved rail, can be dragged horizontally with inertia,
 * sway gently, and turn to face the viewer on hover with a tag.
 */
export function HangerRail({
  products,
  compact = false,
}: {
  products: Product[];
  compact?: boolean;
}) {
  const t = useTranslations("home.rail");
  const locale = useLocale();
  const { openQuickView, currency, setCursorState } = useStage();

  const railRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, startX: 0, scrollLeft: 0 });
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const items = products.slice(0, 12);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!railRef.current) return;
    drag.current = {
      active: true,
      startX: e.clientX,
      scrollLeft: railRef.current.scrollLeft,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current.active || !railRef.current) return;
    const dx = e.clientX - drag.current.startX;
    railRef.current.scrollLeft = drag.current.scrollLeft - dx * 1.25;
  };

  const onPointerUp = () => {
    drag.current.active = false;
  };

  return (
    <section
      className={`relative w-full overflow-hidden ${compact ? "py-12" : "py-28 lg:py-36"}`}
    >
      <div className="mx-auto max-w-stage px-5 lg:px-12 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-3">
          <p className="small-caps-label" style={{ color: "var(--scene-accent)" }}>
            {t("eyebrow")}
          </p>
          <h2 className="headline-display max-w-xl">{t("headline")}</h2>
          <p className="font-mono text-[11px] tracking-[0.14em] uppercase opacity-60">
            {t("hint")}
          </p>
        </div>
        {!compact && (
          <Link
            href={`/${locale}/rare-bags`}
            className="editorial-link small-caps-label py-2 self-start sm:self-end"
          >
            {t("cta")} →
          </Link>
        )}
      </div>

      {/* Curved Brushed-Brass Rail */}
      <div className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-6 inset-x-0 h-[2px]"
          style={{
            background:
              "linear-gradient(90deg, transparent 2%, #C9A96E 18%, #F3EFE7 50%, #C9A96E 82%, transparent 98%)",
            opacity: 0.65,
          }}
        />

        <div
          ref={railRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={() => {
            onPointerUp();
            setCursorState("default");
          }}
          onMouseEnter={() => setCursorState("drag")}
          className="flex items-start gap-8 sm:gap-12 overflow-x-auto px-8 lg:px-16 pt-6 pb-12 cursor-grab active:cursor-grabbing select-none"
          style={{ scrollbarWidth: "none" }}
        >
          {items.map((item, i) => {
            const isHovered = hoveredId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => openQuickView(item)}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                className="group relative flex-shrink-0 w-48 sm:w-56 flex flex-col items-center text-center focus:outline-none"
                style={{
                  transform: isHovered
                    ? "perspective(900px) rotateY(0deg) translateY(-6px)"
                    : `perspective(900px) rotateY(${i % 2 === 0 ? -16 : 16}deg)`,
                  transition: "transform 480ms var(--ease-out)",
                }}
              >
                {/* Brass hanger stem */}
                <div className="flex flex-col items-center">
                  <div className="h-3 w-3 rounded-full border border-[#C9A96E] bg-[#0B0B0C]" />
                  <div className="h-9 w-px bg-[#C9A96E]/60" />
                </div>

                {/* Suspended Bag */}
                <div className="relative w-full aspect-square flex items-center justify-center p-4 hairline-all bg-[var(--scene-surface)] transition-colors duration-300 group-hover:border-[var(--scene-accent)]">
                  <img
                    src={item.coverImage}
                    alt={item.name}
                    draggable={false}
                    className="max-h-full max-w-full object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.45)] transition-transform duration-500 group-hover:scale-105"
                  />
                </div>

                {/* Tag revealed cleanly on hover / always readable */}
                <div className="mt-4 space-y-1 transition-opacity duration-300">
                  <p className="font-mono text-[10px] tracking-[0.16em] uppercase opacity-60">
                    {item.reference}
                  </p>
                  <p className="font-display text-base truncate max-w-[200px]">
                    {item.name}
                  </p>
                  <p className="font-mono text-xs tabular-nums" style={{ color: "var(--scene-accent)" }}>
                    {formatPrice(item.priceUsd, currency, locale)}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
