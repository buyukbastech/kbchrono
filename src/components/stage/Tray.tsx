"use client";

import { useLocale, useTranslations } from "next-intl";
import type { Product } from "@/lib/commerce/types";
import { useStage } from "@/components/providers/StageProvider";
import { formatPrice } from "@/lib/currency";

/**
 * Section 6.8: Top-Down Velvet Tray in EMERALD scene holding 6–8 pieces.
 * Hovering lifts a piece (shadow grows, scale 1.05) and shows its label; click opens QuickView.
 */
export function Tray({ products }: { products: Product[] }) {
  const t = useTranslations("home.tray");
  const locale = useLocale();
  const { openQuickView, currency, setCursorState } = useStage();
  const items = products.slice(0, 6);

  return (
    <section
      data-scene="EMERALD"
      className="relative py-28 lg:py-36 transition-colors"
      style={{ backgroundColor: "#0E3B2E", color: "#F3EFE7" }}
    >
      <div className="mx-auto max-w-stage px-5 lg:px-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div className="space-y-3">
            <p className="small-caps-label text-[#C9A96E]">{t("eyebrow")}</p>
            <h2 className="headline-display">{t("headline")}</h2>
          </div>
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#C2CCC6]">
            {t("note")}
          </p>
        </div>

        {/* Velvet Tray Frame */}
        <div
          className="p-4 sm:p-8 border border-[#C9A96E]/35"
          style={{
            background:
              "radial-gradient(circle at 50% 35%, #134A3A 0%, #09271F 100%)",
            boxShadow:
              "inset 0 0 60px rgba(0,0,0,0.55), 0 30px 80px rgba(0,0,0,0.45)",
          }}
        >
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openQuickView(item)}
                onMouseEnter={() => setCursorState("view")}
                onMouseLeave={() => setCursorState("default")}
                className="group relative flex flex-col items-center justify-between p-5 sm:p-8 border border-[#C9A96E]/20 bg-black/20 transition-all duration-300 hover:border-[#C9A96E]/70 hover:bg-black/30 text-start"
              >
                <div className="relative w-full aspect-square flex items-center justify-center p-4">
                  <img
                    src={item.coverImage}
                    alt={item.name}
                    className="max-h-full max-w-full object-contain transition-all duration-500 ease-kb-out group-hover:scale-105 group-hover:-translate-y-2 drop-shadow-[0_14px_20px_rgba(0,0,0,0.55)] group-hover:drop-shadow-[0_28px_36px_rgba(0,0,0,0.75)]"
                  />
                </div>
                <div className="w-full pt-4 border-t border-white/10 flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] tracking-[0.16em] text-[#C9A96E]">
                      {item.reference}
                    </p>
                    <p className="font-display text-sm sm:text-base truncate">
                      {item.name}
                    </p>
                  </div>
                  <span className="font-mono text-xs text-[#C2CCC6] tabular-nums flex-shrink-0">
                    {formatPrice(item.priceUsd, currency, locale)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
