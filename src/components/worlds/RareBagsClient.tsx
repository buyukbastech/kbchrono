"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import type { Product } from "@/lib/commerce/types";
import { useStage } from "@/components/providers/StageProvider";
import { formatPrice } from "@/lib/currency";
import { HangerRail } from "@/components/stage/HangerRail";
import { buildWhatsAppUrl } from "@/components/shell/Concierge";
import { localizeProduct } from "@/lib/commerce/localize";
import {
  CatalogFilterBar,
  WORLD_FILTER_DEFAULTS,
  filterWorldProducts,
  type WorldFilterState,
} from "@/components/catalog/CatalogFilterBar";

/**
 * /rare-bags: "The Archive"
 * Dark OXBLOOD museum mood, cursor torch spotlight reveal on plinths,
 * HangerRail alternative view toggle, and private piece request form.
 */
export function RareBagsClient({ products }: { products: Product[] }) {
  const t = useTranslations("rareBagsPage");
  const tCat = useTranslations("catalog");
  const locale = useLocale();
  const { setScene, currency } = useStage();

  const [view, setView] = useState<"grid" | "rail">("grid");
  const [filters, setFilters] = useState<WorldFilterState>(WORLD_FILTER_DEFAULTS);
  const [visibleCount, setVisibleCount] = useState(24);
  const [torch, setTorch] = useState({ x: 50, y: 50 });
  const [requestPiece, setRequestPiece] = useState<Product | null>(null);
  const [form, setForm] = useState({
    name: "",
    whatsapp: "",
    country: t("defaultCountry"),
    time: t("defaultTime"),
  });

  useEffect(() => {
    setScene("OXBLOOD");
  }, [setScene]);

  const filtered = useMemo(
    () => filterWorldProducts(products, filters),
    [products, filters]
  );
  const shown = filtered.slice(0, visibleCount);

  const submitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestPiece) return;
    const msg = [
      `${t("waHeader")} — ${requestPiece.name} (${requestPiece.reference})`,
      `${t("name")}: ${form.name}`,
      `${t("whatsapp")}: ${form.whatsapp}`,
      `${t("country")}: ${form.country}`,
      `${t("preferredTime")}: ${form.time}`,
    ].join("\n");
    window.open(buildWhatsAppUrl(msg), "_blank", "noopener,noreferrer");
    setRequestPiece(null);
  };

  return (
    <div
      className="pt-28 pb-28 min-h-screen"
      onMouseMove={(e) => {
        setTorch({
          x: (e.clientX / window.innerWidth) * 100,
          y: (e.clientY / window.innerHeight) * 100,
        });
      }}
      style={{
        backgroundImage: `radial-gradient(420px circle at ${torch.x}% ${torch.y}%, rgba(201,169,110,0.12), transparent 65%)`,
      }}
    >
      <div className="mx-auto max-w-stage px-5 lg:px-12 pb-10">
        {/* Header */}
        <div className="space-y-3 text-center py-6 lg:py-10">
          <p className="small-caps-label text-[#C9A96E]">
            {t("subtitle")} · {filtered.length} {tCat("pieces")}
          </p>
          <h1 className="scene-word">{t("title")}</h1>
        </div>
      </div>

      {/* Same Luxury Dropdown Filter Bar + Grid/Rail Toggle as Collections */}
      <CatalogFilterBar
        products={products}
        filters={filters}
        onChange={(key, val) => {
          setFilters((prev) => ({ ...prev, [key]: val }));
          setVisibleCount(24);
        }}
        onReset={() => {
          setFilters(WORLD_FILTER_DEFAULTS);
          setVisibleCount(24);
        }}
        viewMode={view}
        onViewModeChange={setView}
      />

      <div className="mx-auto max-w-stage px-5 lg:px-12">
        {filtered.length === 0 ? (
          <div className="my-12 py-20 text-center space-y-4 hairline-all">
            <p className="text-sm opacity-70">{tCat("noResults")}</p>
            <button
              type="button"
              onClick={() => setFilters(WORLD_FILTER_DEFAULTS)}
              className="small-caps-label px-6 py-3 hairline-all hover:border-[#C9A96E]"
            >
              {tCat("reset")}
            </button>
          </div>
        ) : view === "rail" ? (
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
            <div className="pt-8 sm:pt-12 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
              {shown.map((bag) => (
                <article
                  key={bag.id}
                  className="group relative flex flex-col hairline-all bg-black/25 hover:border-[#C9A96E] transition-colors"
                >
                  <Link
                    href={`/${locale}/watch/${bag.slug}`}
                    className="relative aspect-[4/5] flex flex-col items-center justify-center p-3 sm:p-6"
                  >
                    <img
                      src={bag.coverImage}
                      alt={bag.name}
                      loading="lazy"
                      className="max-h-[78%] max-w-full object-contain transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="product-contact-shadow h-3 w-1/2 rounded-full mt-2" />
                    <div className="h-2.5 w-3/4 rounded-[100%] bg-black/45 border border-white/10" />
                  </Link>

                  <div className="p-4 hairline-t space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="font-mono text-[10px] opacity-60">{bag.reference}</p>
                      <h2 className="font-display text-base truncate">{bag.name}</h2>
                      <p className="text-[11px] opacity-65 truncate">
                        {localizeProduct(bag, locale).subtitle}
                      </p>
                      <p className="font-mono text-xs text-[#C9A96E] mt-1 tabular-nums">
                        {formatPrice(bag.priceUsd, currency, locale)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRequestPiece(bag)}
                      className="mt-2 w-full min-h-[40px] hairline-all font-mono text-[10px] tracking-[0.16em] uppercase hover:bg-[#C9A96E] hover:text-[#0B0B0C] hover:border-[#C9A96E] transition-colors"
                    >
                      {t("requestTitle")}
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {visibleCount < filtered.length && (
              <div className="mt-16 flex flex-col items-center gap-3">
                <p className="font-mono text-xs opacity-60 tabular-nums">
                  {shown.length} / {filtered.length}
                </p>
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + 24)}
                  className="min-h-[48px] px-10 hairline-all small-caps-label hover:border-[#C9A96E]"
                >
                  {tCat("loadMore")}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Archive Request Modal */}
      {requestPiece && (
        <div
          className="fixed inset-0 z-[170] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setRequestPiece(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-md bg-[#0B0B0C] text-[#F3EFE7] border border-white/15 p-6 sm:p-8 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] tracking-[0.18em] text-[#C9A96E]">
                  {requestPiece.reference}
                </p>
                <h3 className="font-display text-2xl">{requestPiece.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setRequestPiece(null)}
                className="p-2 opacity-70 hover:opacity-100"
                aria-label="Close request modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={submitRequest} className="space-y-4">
              <input
                required
                placeholder={t("name")}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full h-11 bg-transparent border border-white/20 px-3 text-sm focus:border-[#C9A96E] focus:outline-none"
              />
              <input
                required
                placeholder={t("whatsapp")}
                value={form.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                className="w-full h-11 bg-transparent border border-white/20 px-3 text-sm focus:border-[#C9A96E] focus:outline-none"
              />
              <input
                required
                placeholder={t("country")}
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                className="w-full h-11 bg-transparent border border-white/20 px-3 text-sm focus:border-[#C9A96E] focus:outline-none"
              />
              <input
                placeholder={t("preferredTime")}
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                className="w-full h-11 bg-transparent border border-white/20 px-3 text-sm focus:border-[#C9A96E] focus:outline-none"
              />
              <button
                type="submit"
                className="w-full min-h-[48px] bg-[#C9A96E] text-[#0B0B0C] small-caps-label font-medium hover:opacity-90"
              >
                {t("submitRequest")}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
