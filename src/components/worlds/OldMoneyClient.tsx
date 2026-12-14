"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import type { Product } from "@/lib/commerce/types";
import { useStage } from "@/components/providers/StageProvider";
import { formatPrice } from "@/lib/currency";
import { Lookbook } from "@/components/stage/Lookbook";
import { HangerRail } from "@/components/stage/HangerRail";
import {
  CatalogFilterBar,
  WORLD_FILTER_DEFAULTS,
  filterWorldProducts,
  type WorldFilterState,
} from "@/components/catalog/CatalogFilterBar";

/**
 * /old-money: Three editorial chapters (The Club, The Weekend, The Evening)
 * with drop caps, shoppable Lookbook hotspots, and The Wardrobe of Ten.
 */
export function OldMoneyClient({ products }: { products: Product[] }) {
  const t = useTranslations("oldMoneyPage");
  const tCat = useTranslations("catalog");
  const locale = useLocale();
  const { setScene, currency } = useStage();
  const [viewMode, setViewMode] = useState<"grid" | "rail">("grid");
  const [filters, setFilters] = useState<WorldFilterState>(WORLD_FILTER_DEFAULTS);

  const filtered = useMemo(
    () => filterWorldProducts(products, filters),
    [products, filters]
  );

  useEffect(() => {
    setScene("SAHARA");
  }, [setScene]);

  const chapters = [
    {
      key: "c1",
      num: t("chapters.c1.num"),
      title: t("chapters.c1.title"),
      lead: t("chapters.c1.lead"),
      image: "/showcase/watch-case.jpg",
      slice: filtered.slice(0, 3),
    },
    {
      key: "c2",
      num: t("chapters.c2.num"),
      title: t("chapters.c2.title"),
      lead: t("chapters.c2.lead"),
      image: "/showcase/bespoke-alligator-strap.jpg",
      slice: filtered.slice(3, 6),
    },
    {
      key: "c3",
      num: t("chapters.c3.num"),
      title: t("chapters.c3.title"),
      lead: t("chapters.c3.lead"),
      image: "/showcase/tryon-handbag.jpg",
      slice: filtered.slice(6, 9),
    },
  ];

  return (
    <div className="pt-28 pb-28 min-h-screen">
      <div className="mx-auto max-w-stage px-5 lg:px-12 pb-10 text-center space-y-3 py-6 lg:py-10">
        <p className="small-caps-label">
          {t("subtitle")} · {filtered.length} {tCat("pieces")}
        </p>
        <h1 className="scene-word">{t("title")}</h1>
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

      {filtered.length === 0 ? (
        <div className="mx-auto max-w-stage px-5 lg:px-12 py-20 text-center space-y-4">
          <p className="text-sm opacity-70">{tCat("noResults")}</p>
          <button
            type="button"
            onClick={() => setFilters(WORLD_FILTER_DEFAULTS)}
            className="small-caps-label px-6 py-3 hairline-all"
          >
            {tCat("reset")}
          </button>
        </div>
      ) : viewMode === "rail" ? (
        <HangerRail
          products={filtered}
          compact
          eyebrow={t("subtitle")}
          headline={t("title")}
          maxItems={48}
        />
      ) : (
      <>
      {/* Three Editorial Chapters */}
      {chapters.map((ch) => (
        <section key={ch.key} className="py-16 hairline-b">
          <div className="mx-auto max-w-stage px-5 lg:px-12">
            <div className="max-w-2xl space-y-4 mb-6">
              <p className="font-mono text-xs tracking-[0.2em] uppercase opacity-70">
                {ch.num}
              </p>
              <h2 className="headline-display">{ch.title}</h2>
              <p className="text-base sm:text-lg leading-relaxed first-letter:font-display first-letter:text-5xl first-letter:float-start first-letter:me-3 first-letter:leading-none">
                {ch.lead}
              </p>
            </div>
          </div>
          {ch.slice.length > 0 && (
            <Lookbook
              products={ch.slice}
              editorialImage={ch.image}
              showHeader={false}
            />
          )}
        </section>
      ))}

      {/* The Wardrobe of Ten */}
      <section className="py-24">
        <div className="mx-auto max-w-stage px-5 lg:px-12">
          <div className="space-y-3 mb-12">
            <p className="small-caps-label">{t("capsuleEyebrow")}</p>
            <h2 className="headline-display">{t("capsuleTitle")}</h2>
            <p className="text-sm opacity-75">{t("capsuleCopy")}</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {filtered.slice(0, 10).map((item, idx) => (
              <Link
                key={item.id}
                href={`/${locale}/watch/${item.slug}`}
                className="group p-4 hairline-all bg-black/10 hover:border-current transition-colors"
              >
                <span className="font-mono text-[10px] opacity-60">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <div className="aspect-square flex items-center justify-center p-3 my-2">
                  <img
                    src={item.coverImage}
                    alt={item.name}
                    loading="lazy"
                    className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <p className="font-display text-sm truncate">{item.name}</p>
                <p className="font-mono text-xs mt-1 tabular-nums opacity-80">
                  {formatPrice(item.priceUsd, currency, locale)}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>
      </>
      )}
    </div>
  );
}
