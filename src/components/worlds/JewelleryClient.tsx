"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { X, Plus, Check } from "lucide-react";
import type { Product } from "@/lib/commerce/types";
import { useStage } from "@/components/providers/StageProvider";
import { formatPrice } from "@/lib/currency";
import { HangerRail } from "@/components/stage/HangerRail";
import { SmartProductImage } from "@/components/ui/SmartProductImage";
import {
  CatalogFilterBar,
  WORLD_FILTER_DEFAULTS,
  filterWorldProducts,
  type WorldFilterState,
} from "@/components/catalog/CatalogFilterBar";

const RING_SIZES = [
  { eu: "48", us: "4.5", mm: "15.3 mm" },
  { eu: "50", us: "5.25", mm: "15.9 mm" },
  { eu: "52", us: "6", mm: "16.5 mm" },
  { eu: "54", us: "6.75", mm: "17.2 mm" },
  { eu: "56", us: "7.5", mm: "17.8 mm" },
  { eu: "58", us: "8.25", mm: "18.5 mm" },
];

/**
 * /jewellery: PEARL scene, specular sweep on hover, 2x Loupe,
 * Ring Size Guide side sheet, and 3-piece interactive Stack Builder.
 */
export function JewelleryClient({ products }: { products: Product[] }) {
  const t = useTranslations("jewelleryPage");
  const tCat = useTranslations("catalog");
  const locale = useLocale();
  const { setScene, currency, addToBag, setCursorState } = useStage();

  const [viewMode, setViewMode] = useState<"grid" | "rail">("grid");
  const [filters, setFilters] = useState<WorldFilterState>(WORLD_FILTER_DEFAULTS);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [stack, setStack] = useState<Product[]>([]);

  const filtered = useMemo(
    () => filterWorldProducts(products, filters),
    [products, filters]
  );

  useEffect(() => {
    setScene("PEARL");
  }, [setScene]);

  const toggleStackPiece = (p: Product) => {
    setStack((prev) => {
      if (prev.some((x) => x.id === p.id)) {
        return prev.filter((x) => x.id !== p.id);
      }
      if (prev.length >= 3) return [...prev.slice(1), p];
      return [...prev, p];
    });
  };

  const addStackToBag = () => {
    stack.forEach((p) => addToBag(p, "PEARL"));
  };

  return (
    <div className="pt-28 pb-28 min-h-screen">
      <div className="mx-auto max-w-stage px-5 lg:px-12 pb-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 py-6 lg:py-10">
          <div className="space-y-3">
            <p className="small-caps-label" style={{ color: "var(--scene-accent)" }}>
              {t("subtitle")} · {filtered.length} {tCat("pieces")}
            </p>
            <h1 className="scene-word">{t("title")}</h1>
          </div>
          <button
            type="button"
            onClick={() => setSizeGuideOpen(true)}
            className="min-h-[44px] px-5 hairline-all small-caps-label self-start hover:border-[var(--scene-accent)]"
          >
            {t("sizeGuide")}
          </button>
        </div>
      </div>

      {/* Same Luxury Dropdown Filter Bar + Grid/Rail Toggle as Collections */}
      <CatalogFilterBar
        products={products}
        filters={filters}
        onChange={(key, val) => setFilters((prev) => ({ ...prev, [key]: val }))}
        onReset={() => setFilters(WORLD_FILTER_DEFAULTS)}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      <div className="mx-auto max-w-stage px-5 lg:px-12">

        {/* Interactive Stack Builder (up to 3 pieces) */}
        <section className="my-12 p-6 sm:p-8 hairline-all bg-black/[0.03]">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-1">
              <p className="small-caps-label" style={{ color: "var(--scene-accent)" }}>
                {t("stackBuilder")} ({stack.length} / 3)
              </p>
              <p className="text-sm opacity-75">{t("stackHint")}</p>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              {[0, 1, 2].map((slot) => {
                const piece = stack[slot];
                return (
                  <div
                    key={slot}
                    className="h-16 w-16 hairline-all flex items-center justify-center p-1.5 bg-white/40"
                  >
                    {piece ? (
                      <img
                        src={piece.coverImage}
                        alt={piece.name}
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <span className="font-mono text-[10px] opacity-35">
                        0{slot + 1}
                      </span>
                    )}
                  </div>
                );
              })}

              {stack.length > 0 && (
                <button
                  type="button"
                  onClick={addStackToBag}
                  className="min-h-[44px] px-6 bg-[#0B0B0C] text-[#F3EFE7] small-caps-label hover:opacity-90"
                >
                  {t("addStack")}
                </button>
              )}
            </div>
          </div>
        </section>

        {filtered.length === 0 ? (
          <div className="py-20 text-center space-y-4 hairline-all">
            <p className="text-sm opacity-70">{tCat("noResults")}</p>
            <button
              type="button"
              onClick={() => setFilters(WORLD_FILTER_DEFAULTS)}
              className="small-caps-label px-6 py-3 hairline-all hover:border-[var(--scene-accent)]"
            >
              {tCat("reset")}
            </button>
          </div>
        ) : viewMode === "rail" ? (
          <div className="-mx-5 lg:-mx-12">
            <HangerRail
              products={filtered}
              compact
              eyebrow={t("subtitle")}
              headline={t("title")}
              maxItems={48}
            />
          </div>
        ) : (
        /* Jewellery Grid with Specular Light Sweep + Loupe */
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
          {filtered.map((item) => {
            const inStack = stack.some((s) => s.id === item.id);
            return (
              <article
                key={item.id}
                className="group relative flex flex-col hairline-all bg-white/35 overflow-hidden hover:border-[var(--scene-accent)] transition-colors"
              >
                <Link
                  href={`/${locale}/watch/${item.slug}`}
                  onMouseEnter={() => setCursorState("loupe", item.coverImage)}
                  onMouseLeave={() => setCursorState("default")}
                  className="relative aspect-[4/5] flex items-center justify-center p-4 sm:p-8 overflow-hidden"
                >
                  <SmartProductImage
                    src={item.coverImage}
                    alt={item.name}
                    loading="lazy"
                    className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-105"
                  />
                  {/* Specular light sweep on hover */}
                  <div
                    aria-hidden="true"
                    className="specular-sweep pointer-events-none absolute inset-y-0 w-1/2 -translate-x-full"
                    style={{
                      background:
                        "linear-gradient(90deg, transparent, rgba(255,255,255,0.65), transparent)",
                    }}
                  />
                  <div className="product-contact-shadow absolute bottom-5 h-3 w-1/2 rounded-full opacity-40" />
                </Link>

                <div className="p-4 hairline-t flex items-end justify-between gap-2">
                  <Link href={`/${locale}/watch/${item.slug}`} className="min-w-0">
                    <p className="font-mono text-[10px] opacity-55">{item.reference}</p>
                    <h2 className="font-display text-base truncate">{item.name}</h2>
                    <p className="font-mono text-xs mt-1 tabular-nums" style={{ color: "var(--scene-accent)" }}>
                      {formatPrice(item.priceUsd, currency, locale)}
                    </p>
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleStackPiece(item)}
                    aria-label="Add to stack builder"
                    className={`flex h-10 w-10 flex-shrink-0 items-center justify-center hairline-all transition-colors ${
                      inStack
                        ? "bg-[#0B0B0C] text-[#F3EFE7] border-[#0B0B0C]"
                        : "hover:border-[#0B0B0C]"
                    }`}
                  >
                    {inStack ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
        )}
      </div>

      {/* Ring Size Guide Side Sheet */}
      {sizeGuideOpen && (
        <div
          className="fixed inset-0 z-[170] flex justify-end bg-black/50 backdrop-blur-sm"
          onClick={() => setSizeGuideOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <aside
            className="w-full max-w-sm h-full bg-[#E9E6E1] text-[#0B0B0C] p-6 sm:p-8 border-s border-black/15 flex flex-col gap-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl">{t("sizeGuide")}</h3>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                className="p-2"
                aria-label="Close ring size guide"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <table className="w-full text-xs font-mono">
              <thead>
                <tr className="border-b border-black/15 text-start">
                  <th className="py-2 text-start">EU</th>
                  <th className="py-2 text-start">US</th>
                  <th className="py-2 text-end">{t("insideDiameter")}</th>
                </tr>
              </thead>
              <tbody>
                {RING_SIZES.map((row) => (
                  <tr key={row.eu} className="border-b border-black/10">
                    <td className="py-3">{row.eu}</td>
                    <td className="py-3">{row.us}</td>
                    <td className="py-3 text-end">{row.mm}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </aside>
        </div>
      )}
    </div>
  );
}
