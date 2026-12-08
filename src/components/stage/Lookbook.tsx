"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import type { Product } from "@/lib/commerce/types";
import { useStage } from "@/components/providers/StageProvider";
import { formatPrice } from "@/lib/currency";

const HOTSPOT_COORDS = [
  { top: "28%", left: "34%" },
  { top: "56%", left: "62%" },
  { top: "70%", left: "26%" },
];

/**
 * Reference C: Shop the Look — Editorial board with pulsing hotspots + matching product list.
 */
export function Lookbook({
  products,
  editorialImage = "/showcase/watch-case.jpg",
  showHeader = true,
}: {
  products: Product[];
  editorialImage?: string;
  showHeader?: boolean;
}) {
  const t = useTranslations("home.lookbook");
  const locale = useLocale();
  const { openQuickView, currency } = useStage();
  const items = products.slice(0, 3);

  return (
    <section className="py-28 lg:py-36">
      <div className="mx-auto max-w-stage px-5 lg:px-12">
        {showHeader && (
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div className="space-y-3">
              <p className="small-caps-label" style={{ color: "var(--scene-accent)" }}>
                {t("eyebrow")}
              </p>
              <h2 className="headline-display">{t("headline")}</h2>
            </div>
            <Link
              href={`/${locale}/old-money`}
              className="editorial-link small-caps-label py-2 self-start sm:self-end"
            >
              {t("cta")} →
            </Link>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left column: Matching product list */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4">
            {items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openQuickView(item)}
                className="group flex items-center gap-5 p-4 hairline-all text-start transition-colors hover:border-[var(--scene-accent)]"
              >
                <span className="font-mono text-xs opacity-45">
                  0{idx + 1}
                </span>
                <div className="h-20 w-20 flex-shrink-0 flex items-center justify-center p-2 bg-[var(--scene-surface)]">
                  <img
                    src={item.coverImage}
                    alt={item.name}
                    className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[10px] tracking-[0.16em] uppercase opacity-55">
                    {item.reference}
                  </p>
                  <p className="font-display text-lg truncate">{item.name}</p>
                  <p className="font-mono text-xs tabular-nums mt-1" style={{ color: "var(--scene-accent)" }}>
                    {formatPrice(item.priceUsd, currency, locale)}
                  </p>
                </div>
              </button>
            ))}
          </div>

          {/* Right column: Editorial board with pulsing hotspots */}
          <div className="lg:col-span-7 relative min-h-[360px] sm:min-h-[480px] overflow-hidden hairline-all bg-[#0B0B0C]">
            <img
              src={editorialImage}
              alt="kbchrono editorial look"
              className="h-full w-full object-cover opacity-80"
            />
            {items.map((item, idx) => {
              const pos = HOTSPOT_COORDS[idx] || HOTSPOT_COORDS[0];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openQuickView(item)}
                  style={{ top: pos.top, left: pos.left }}
                  aria-label={`Inspect ${item.name}`}
                  className="group absolute -translate-x-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center"
                >
                  <span className="absolute h-8 w-8 rounded-full border border-[#C9A96E] animate-ping opacity-50" />
                  <span className="relative flex h-6 w-6 items-center justify-center rounded-full bg-[#0B0B0C]/90 border border-[#C9A96E] font-mono text-[10px] text-[#F3EFE7] group-hover:bg-[#C9A96E] group-hover:text-[#0B0B0C] transition-colors">
                    {idx + 1}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
