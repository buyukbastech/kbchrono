"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { ChevronDown, Plus, Minus } from "lucide-react";
import type { Product } from "@/lib/commerce/types";
import { ColourStage } from "@/components/stage/ColourStage";
import { SmartProductImage } from "@/components/ui/SmartProductImage";
import { useStage } from "@/components/providers/StageProvider";
import { formatPrice } from "@/lib/currency";
import { buildWhatsAppUrl } from "@/components/shell/Concierge";
import { localizeProduct } from "@/lib/commerce/localize";

const SIZES_BY_WORLD: Record<string, string[]> = {
  collections: ["36 mm", "39 mm", "41 mm"],
  "rare-bags": ["Standard"],
  jewellery: ["50", "52", "54", "56"],
  "old-money": ["39", "40", "41", "42", "43"],
  personalization: ["Bespoke"],
};

export function ProductDetailClient({
  product,
  related,
}: {
  product: Product;
  related: Product[];
}) {
  const t = useTranslations("product");
  const locale = useLocale();
  const locProd = localizeProduct(product, locale);
  const { currency, addToBag, setCursorState, openQuickView } = useStage();

  const rawSizes = SIZES_BY_WORLD[product.world] || ["Standard"];
  const formatSizeLabel = (s: string) =>
    s === "Standard" ? t("standard") : s === "Bespoke" ? t("bespoke") : s;
  const sizes = rawSizes;
  const galleryImages = product.galleryImages;
  const [size, setSize] = useState(sizes[0]);
  const [qty, setQty] = useState(1);
  const [openAcc, setOpenAcc] = useState<string>("details");
  const [recentIds, setRecentIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved: string[] = JSON.parse(
        localStorage.getItem("kb_recent_products") || "[]"
      );
      setRecentIds(saved.filter((id) => id !== product.id));
      const next = [product.id, ...saved.filter((id) => id !== product.id)].slice(0, 6);
      localStorage.setItem("kb_recent_products", JSON.stringify(next));
    } catch {
      // ignore
    }
  }, [product.id]);

  const priceText = formatPrice(product.priceUsd, currency, locale);
  const waMsg = t("reserveWaMessage", {
    name: locProd.name,
    ref: product.reference,
    size: formatSizeLabel(size),
    qty,
    price: priceText,
  });

  const specEntries = [
    { label: t("specLabels.movement"), value: locProd.specs.movement },
    {
      label: t("specLabels.caseMaterial"),
      value: locProd.specs.caseMaterial || locProd.specs.material,
    },
    { label: t("specLabels.size"), value: locProd.specs.caseSize },
    { label: t("specLabels.waterResistance"), value: locProd.specs.waterResistance },
    { label: t("specLabels.powerReserve"), value: locProd.specs.powerReserve },
    { label: t("specLabels.crystal"), value: locProd.specs.crystal },
    { label: t("specLabels.color"), value: locProd.specs.color },
  ].filter((s) => Boolean(s.value));

  return (
    <div>
      {/* Top colour stage; the cutout cover remains here, outside the gallery. */}
      <ColourStage product={product} syncGlobalScene compact />

      {/* Original backgrounded gallery + sticky buy panel */}
      <section className="py-20 lg:py-28">
        <div className="mx-auto max-w-stage px-5 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left: Ordered Gallery Images (real uploaded photos, skipping cover) */}
          <div className="lg:col-span-7 space-y-6">
            <p className="small-caps-label opacity-55">
              {t("gallery")} ({galleryImages.length})
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {galleryImages.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => openQuickView(product)}
                  onMouseEnter={() => setCursorState("loupe", img)}
                  onMouseLeave={() => setCursorState("default")}
                  className={`relative overflow-hidden hairline-all bg-[var(--scene-surface)] flex items-center justify-center p-4 sm:p-6 ${
                    idx === 0 ? "sm:col-span-2 aspect-[4/3]" : "aspect-[4/5]"
                  }`}
                >
                  <SmartProductImage
                    src={img}
                    alt={`${product.rawName || product.name} — view ${idx + 1}`}
                    loading={idx === 0 ? "eager" : "lazy"}
                    stripComplexBg={false}
                    className="max-h-full max-w-full object-contain transition-transform duration-700 ease-kb-out hover:scale-105 drop-shadow-[0_18px_28px_rgba(0,0,0,0.35)]"
                  />
                  <span className="absolute bottom-3 end-3 font-mono text-[10px] tracking-[0.18em] bg-black/45 backdrop-blur-sm px-2.5 py-1 text-[#F3EFE7]">
                    {String(idx + 1).padStart(2, "0")} /{" "}
                    {String(galleryImages.length).padStart(2, "0")}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Right: Sticky Buy Panel + Accordions */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-8 p-6 sm:p-8 hairline-all bg-[var(--scene-surface)]">
            <div className="space-y-3">
              <p className="font-mono text-[11px] tracking-[0.2em] uppercase" style={{ color: "var(--scene-accent)" }}>
                {locProd.brand} · {t("reference")} {product.reference}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl">{locProd.name}</h1>
              <p className="text-sm opacity-75 leading-relaxed">{locProd.subtitle}</p>
              <p className="font-mono text-2xl pt-2 tabular-nums">{priceText}</p>
            </div>

            {/* Color Variations (all sibling colors of the same model) */}
            {product.colorVariations && product.colorVariations.length > 1 && (
              <div className="space-y-3 pt-4 hairline-t">
                <p className="small-caps-label opacity-65">
                  {t("specLabels.color")} ({product.colorVariations.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.colorVariations.map((cv) => {
                    const isCurrent = cv.id === product.id;
                    return (
                      <Link
                        key={cv.id}
                        href={`/${locale}/watch/${cv.slug}`}
                        className={`inline-flex items-center gap-2 px-3 py-2 hairline-all transition-colors ${
                          isCurrent
                            ? "border-[var(--scene-accent)] bg-white/[0.06] opacity-100"
                            : "opacity-70 hover:opacity-100 hover:border-[var(--scene-accent)]"
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-white/30 flex-shrink-0"
                          style={{ backgroundColor: cv.colorHex }}
                        />
                        <span className="font-mono text-[10px] tracking-[0.12em] uppercase">
                          {cv.colorLabel}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size + Qty */}
            <div className="space-y-4 pt-2 hairline-t">
              <div>
                <p className="small-caps-label opacity-60 mb-2">{t("size")}</p>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSize(s)}
                      className={`min-h-[42px] px-4 font-mono text-xs hairline-all transition-colors ${
                        size === s
                          ? "border-[var(--scene-accent)] opacity-100"
                          : "opacity-60 hover:opacity-100"
                      }`}
                    >
                      {formatSizeLabel(s)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="small-caps-label opacity-60">{t("qty")}</span>
                <div className="inline-flex items-center hairline-all">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="flex h-10 w-10 items-center justify-center"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-10 text-center font-mono text-xs tabular-nums">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    className="flex h-10 w-10 items-center justify-center"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-1 gap-3">
              <button
                type="button"
                onClick={() => addToBag(product, product.scene, size, qty)}
                className="min-h-[50px] small-caps-label font-medium transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: "var(--scene-fg)",
                  color: "var(--scene-bg)",
                }}
              >
                {t("addToBag")}
              </button>
              <a
                href={buildWhatsAppUrl(waMsg)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[50px] items-center justify-center hairline-all small-caps-label hover:border-[var(--scene-accent)] transition-colors"
              >
                {t("reserveWhatsApp")}
              </a>
              <Link
                href={`/${locale}/personalization`}
                className="flex min-h-[44px] items-center justify-center small-caps-label opacity-70 hover:opacity-100"
              >
                {t("personalize")} →
              </Link>
            </div>

            {/* Accordions: Details, Specs, Care, Delivery */}
            <div className="hairline-t">
              {[
                {
                  id: "details",
                  title: t("details"),
                  body: <p className="text-xs sm:text-sm opacity-75 leading-relaxed">{locProd.description}</p>,
                },
                {
                  id: "specs",
                  title: t("dimensions"),
                  body:
                    specEntries.length > 0 ? (
                      <dl className="space-y-2 text-xs">
                        {specEntries.map((s) => (
                          <div key={s.label} className="flex justify-between gap-4 py-1 hairline-b">
                            <dt className="font-mono uppercase opacity-55">{s.label}</dt>
                            <dd className="text-end">{s.value}</dd>
                          </div>
                        ))}
                      </dl>
                    ) : (
                      <p className="text-xs opacity-65">{locProd.subtitle}</p>
                    ),
                },
                {
                  id: "care",
                  title: t("care"),
                  body: <p className="text-xs sm:text-sm opacity-75 leading-relaxed">{t("careCopy")}</p>,
                },
                {
                  id: "delivery",
                  title: t("delivery"),
                  body: <p className="text-xs sm:text-sm opacity-75 leading-relaxed">{t("deliveryCopy")}</p>,
                },
              ].map((acc) => {
                const isOpen = openAcc === acc.id;
                return (
                  <div key={acc.id} className="hairline-b">
                    <button
                      type="button"
                      onClick={() => setOpenAcc(isOpen ? "" : acc.id)}
                      className="flex w-full min-h-[48px] items-center justify-between py-3 small-caps-label"
                    >
                      <span>{acc.title}</span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform duration-300 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        strokeWidth={1.25}
                      />
                    </button>
                    {isOpen && <div className="pb-5">{acc.body}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Pairs well with — horizontal rail */}
      {related.length > 0 && (
        <section className="py-20 hairline-t">
          <div className="mx-auto max-w-stage px-5 lg:px-12">
            <h2 className="headline-display mb-10">{t("pairsWell")}</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {related.slice(0, 4).map((item) => (
                <Link
                  key={item.id}
                  href={`/${locale}/watch/${item.slug}`}
                  className="group block p-4 hairline-all bg-[var(--scene-surface)] hover:border-[var(--scene-accent)] transition-colors"
                >
                  <div className="aspect-square flex items-center justify-center p-4 mb-3">
                    <img
                      src={item.coverImage}
                      alt={item.name}
                      loading="lazy"
                      className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] opacity-60 truncate">
                    {localizeProduct(item, locale).brand}
                  </p>
                  <p className="font-display text-base truncate">{item.name}</p>
                  <p className="font-mono text-xs mt-1 tabular-nums" style={{ color: "var(--scene-accent)" }}>
                    {formatPrice(item.priceUsd, currency, locale)}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {recentIds.length > 0 && (
        <div className="sr-only" aria-hidden="true">
          {recentIds.join(",")}
        </div>
      )}
    </div>
  );
}
