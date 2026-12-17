"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useRef, useState } from "react";
import type { Product } from "@/lib/commerce/types";
import { useStage } from "@/components/providers/StageProvider";
import { formatPrice } from "@/lib/currency";
import { SmartProductImage } from "@/components/ui/SmartProductImage";
import { localizeProduct } from "@/lib/commerce/localize";

/**
 * Interactive Hanger Rail — pieces hang on a brushed-brass horizontal rail,
 * sway gently, can be dragged horizontally, and turn to face the viewer on hover.
 */
export function HangerRail({
  products,
  compact = false,
  eyebrow,
  headline,
  maxItems,
}: {
  products: Product[];
  compact?: boolean;
  eyebrow?: string;
  headline?: string;
  maxItems?: number;
}) {
  const t = useTranslations("home.rail");
  const locale = useLocale();
  const { openQuickView, currency, setCursorState } = useStage();

  const railRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, moved: false, startX: 0, scrollLeft: 0 });
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const items = maxItems ? products.slice(0, maxItems) : products;

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!railRef.current) return;
    drag.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      scrollLeft: railRef.current.scrollLeft,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current.active || !railRef.current) return;
    const dx = e.clientX - drag.current.startX;
    if (Math.abs(dx) > 6) drag.current.moved = true;
    railRef.current.scrollLeft = drag.current.scrollLeft - dx * 1.25;
  };

  const onPointerUp = () => {
    drag.current.active = false;
  };

  return (
    <section
      className={`relative w-full overflow-hidden ${compact ? "py-10 sm:py-14" : "py-28 lg:py-36"}`}
    >
      <div className="mx-auto max-w-stage px-5 lg:px-12 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-3">
          <p className="small-caps-label" style={{ color: "var(--scene-accent)" }}>
            {eyebrow || t("eyebrow")}
          </p>
          <h2 className="headline-display max-w-xl">
            {headline || t("headline")}
          </h2>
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

      {/* Brushed-Brass Horizontal Rail */}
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
          className="flex items-start gap-8 sm:gap-12 overflow-x-auto px-6 sm:px-12 lg:px-16 pt-6 pb-12 cursor-grab active:cursor-grabbing select-none"
          style={{ scrollbarWidth: "none" }}
        >
          {items.map((item, i) => {
            const isHovered = hoveredId === item.id;
            const loc = localizeProduct(item, locale);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (drag.current.moved) return;
                  openQuickView(item);
                }}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                className="group relative flex-shrink-0 w-44 sm:w-56 flex flex-col items-center text-center focus:outline-none cursor-pointer"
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

                {/* Suspended Piece */}
                <div className="relative w-full aspect-square flex items-center justify-center p-4 hairline-all bg-[var(--scene-surface)] transition-colors duration-300 group-hover:border-[var(--scene-accent)]">
                  <SmartProductImage
                    src={item.coverImage}
                    alt={loc.name}
                    loading="lazy"
                    className="pointer-events-none select-none max-h-full max-w-full object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.45)] transition-transform duration-500 group-hover:scale-105"
                  />
                </div>

                {/* Tag underneath */}
                <div className="mt-4 space-y-1 transition-opacity duration-300">
                  <p className="font-mono text-[10px] tracking-[0.16em] uppercase opacity-65 truncate max-w-[180px] sm:max-w-[210px]">
                    {loc.brand}
                  </p>
                  <p className="font-display text-sm sm:text-base truncate max-w-[180px] sm:max-w-[210px]">
                    {loc.name}
                  </p>
                  <p
                    className="font-mono text-xs tabular-nums"
                    style={{ color: "var(--scene-accent)" }}
                  >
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
