"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import type { Product } from "@/lib/commerce/types";
import { useStage } from "@/components/providers/StageProvider";
import { formatPrice } from "@/lib/currency";
import { HangerRail } from "@/components/stage/HangerRail";
import { SmartProductImage } from "@/components/ui/SmartProductImage";
import { localizeProduct } from "@/lib/commerce/localize";
import {
  CatalogFilterBar,
  WORLD_FILTER_DEFAULTS,
  filterWorldProducts,
  type WorldFilterState,
} from "@/components/catalog/CatalogFilterBar";
import { PAGE_SIZE, Pagination } from "@/components/catalog/Pagination";

/**
 * /jewellery: PEARL scene, specular sweep on hover, 2x Loupe,
 * shared luxury dropdown filter bar, and Grid / HangerRail toggle.
 */
export function JewelleryClient({ products }: { products: Product[] }) {
  const t = useTranslations("jewelleryPage");
  const tCat = useTranslations("catalog");
  const locale = useLocale();
  const { setScene, currency, setCursorState } = useStage();

  const [viewMode, setViewMode] = useState<"grid" | "rail">("grid");
  const [filters, setFilters] = useState<WorldFilterState>(WORLD_FILTER_DEFAULTS);
  const [page, setPage] = useState(1);

  const filtered = useMemo(
    () => filterWorldProducts(products, filters),
    [products, filters]
  );
  const shown = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    setScene("PEARL");
  }, [setScene]);

  return (
    <div className="pt-28 pb-28 min-h-screen">
      <div className="mx-auto max-w-stage px-5 lg:px-12 pb-10">
        <div className="space-y-3 text-center py-6 lg:py-10">
          <p className="small-caps-label" style={{ color: "var(--scene-accent)" }}>
            {t("subtitle")} · {filtered.length} {tCat("pieces")}
          </p>
          <h1 className="scene-word">{t("title")}</h1>
        </div>
      </div>

      {/* Shared Luxury Dropdown Filter Bar + Grid/Rail Toggle */}
      <CatalogFilterBar
        products={products}
        filters={filters}
        onChange={(key, val) => {
          setFilters((prev) => ({ ...prev, [key]: val }));
          setPage(1);
        }}
        onReset={() => {
          setFilters(WORLD_FILTER_DEFAULTS);
          setPage(1);
        }}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      <div className="mx-auto max-w-stage px-5 lg:px-12 pt-8 sm:pt-12">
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
          <>
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
            {shown.map((item) => {
              const loc = localizeProduct(item, locale);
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
                      alt={loc.name}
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

                  <Link
                    href={`/${locale}/watch/${item.slug}`}
                    className="p-4 hairline-t space-y-1"
                  >
                    <p
                      className="font-mono text-[10px] tracking-[0.16em] uppercase opacity-70 truncate"
                      style={{ color: "var(--scene-accent)" }}
                    >
                      {loc.brand}
                    </p>
                    <h2 className="font-display text-base truncate">{loc.name}</h2>
                    <p
                      className="font-mono text-xs mt-1 tabular-nums"
                      style={{ color: "var(--scene-accent)" }}
                    >
                      {formatPrice(item.priceUsd, currency, locale)}
                    </p>
                  </Link>
                </article>
              );
            })}
          </div>
          <Pagination
            currentPage={page}
            totalItems={filtered.length}
            onPageChange={setPage}
          />
          </>
        )}
      </div>
    </div>
  );
}
