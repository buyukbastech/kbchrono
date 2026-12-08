"use client";

import Link from "next/link";
import { useLocale } from "next-intl";
import { useState } from "react";
import type { Product } from "@/lib/commerce/types";
import { useStage } from "@/components/providers/StageProvider";
import { formatPrice } from "@/lib/currency";

/**
 * Reference C: Cursor Reveal List
 * Large serif product rows; hovering on desktop floats an image following the cursor.
 * On touch screens, rows show a clean inline thumbnail.
 */
export function CursorRevealList({ products }: { products: Product[] }) {
  const locale = useLocale();
  const { currency } = useStage();
  const [hovered, setHovered] = useState<Product | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  return (
    <div
      className="relative"
      onMouseMove={(e) => setPos({ x: e.clientX, y: e.clientY })}
      onMouseLeave={() => setHovered(null)}
    >
      <div className="hairline-t">
        {products.map((item) => (
          <Link
            key={item.id}
            href={`/${locale}/watch/${item.slug}`}
            onMouseEnter={() => setHovered(item)}
            className="group flex items-center justify-between gap-4 py-6 hairline-b transition-colors hover:border-[var(--scene-accent)]"
          >
            <div className="flex items-center gap-4 sm:gap-8 min-w-0">
              {/* Mobile/touch inline thumbnail */}
              <div className="h-14 w-14 flex-shrink-0 bg-[var(--scene-surface)] flex items-center justify-center p-1.5 lg:hidden">
                <img
                  src={item.coverImage}
                  alt={item.name}
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <span className="hidden sm:inline font-mono text-xs opacity-50 w-24 flex-shrink-0">
                {item.reference}
              </span>
              <span className="font-display text-2xl sm:text-4xl truncate transition-transform duration-300 group-hover:translate-x-2">
                {item.name}
              </span>
            </div>

            <div className="flex items-center gap-6 flex-shrink-0">
              <span className="hidden md:inline font-mono text-[11px] uppercase tracking-[0.14em] opacity-55">
                {item.subtitle.slice(0, 28)}
              </span>
              <span className="font-mono text-sm tabular-nums">
                {formatPrice(item.priceUsd, currency, locale)}
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* Floating desktop preview following cursor */}
      {hovered && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-50 hidden lg:flex h-56 w-48 items-center justify-center p-4 bg-[#0B0B0C]/95 border border-[#C9A96E]/50 shadow-2xl"
          style={{
            left: pos.x + 28,
            top: pos.y - 110,
          }}
        >
          <img
            src={hovered.coverImage}
            alt=""
            className="max-h-full max-w-full object-contain"
          />
        </div>
      )}
    </div>
  );
}
