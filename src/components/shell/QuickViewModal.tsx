"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { X, Plus, Minus } from "lucide-react";
import { useStage } from "@/components/providers/StageProvider";
import { formatPrice } from "@/lib/currency";
import { buildWhatsAppUrl } from "./Concierge";
import { localizeProduct } from "@/lib/commerce/localize";

const SIZES_BY_WORLD: Record<string, string[]> = {
  collections: ["36 mm", "39 mm", "41 mm"],
  "rare-bags": ["Standard"],
  jewellery: ["50", "52", "54", "56"],
  "old-money": ["39", "40", "41", "42", "43"],
  personalization: ["Bespoke"],
};

/**
 * QuickView Modal (desktop) / Bottom Sheet (mobile) — Reference C pattern.
 */
export function QuickViewModal() {
  const t = useTranslations("product");
  const locale = useLocale();
  const { quickViewProduct, closeQuickView, addToBag, currency } = useStage();
  const [size, setSize] = useState("");
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!quickViewProduct) return;
    const opts = SIZES_BY_WORLD[quickViewProduct.world] || ["Standard"];
    setSize(opts[0]);
    setQty(1);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeQuickView();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [quickViewProduct, closeQuickView]);

  if (!quickViewProduct) return null;

  const sizes = SIZES_BY_WORLD[quickViewProduct.world] || ["Standard"];
  const formatSizeLabel = (s: string) =>
    s === "Standard" ? t("standard") : s === "Bespoke" ? t("bespoke") : s;
  const locProd = localizeProduct(quickViewProduct, locale);
  const priceText = formatPrice(quickViewProduct.priceUsd, currency, locale);
  const waMsg = t("quickViewWaMessage", {
    name: locProd.name,
    ref: quickViewProduct.reference,
    size: formatSizeLabel(size),
    qty,
    price: priceText,
  });

  return (
    <div
      className="fixed inset-0 z-[165] flex items-end md:items-center justify-center bg-black/70 backdrop-blur-sm p-0 md:p-6"
      onClick={closeQuickView}
      role="dialog"
      aria-modal="true"
      aria-label={quickViewProduct.name}
    >
      <div
        className="relative w-full md:max-w-3xl max-h-[90vh] overflow-y-auto bg-[#0B0B0C] text-[#F3EFE7] border-t md:border border-white/15 grid grid-cols-1 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={closeQuickView}
          className="absolute top-4 end-4 z-10 flex h-11 w-11 items-center justify-center bg-black/60 text-white/80 hover:text-white"
          aria-label="Close quick view"
        >
          <X className="h-5 w-5" strokeWidth={1.25} />
        </button>

        {/* Image side */}
        <div className="relative flex aspect-square items-center justify-center bg-[#0F1626] p-10">
          <img
            src={quickViewProduct.galleryImages[0] || quickViewProduct.coverImage}
            alt={quickViewProduct.name}
            className="max-h-full max-w-full object-contain"
          />
          <div className="product-contact-shadow absolute bottom-8 h-4 w-1/2 rounded-full" />
        </div>

        {/* Details side */}
        <div className="flex flex-col justify-between p-6 md:p-8 gap-6">
          <div className="space-y-3">
            <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#C9A96E]">
              {locProd.brand} · {quickViewProduct.reference}
            </p>
            <h3 className="font-display text-2xl sm:text-3xl">
              {locProd.name}
            </h3>
            <p className="text-xs text-[#A9A39A] leading-relaxed">
              {locProd.subtitle}
            </p>
            <p className="font-mono text-lg pt-1 tabular-nums">{priceText}</p>
          </div>

          <div className="space-y-4">
            {/* Size picker */}
            <div>
              <p className="small-caps-label text-[#A9A39A] mb-2">{t("size")}</p>
              <div className="flex flex-wrap gap-2">
                {sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSize(s)}
                    className={`min-h-[38px] px-3.5 font-mono text-xs border transition-colors ${
                      size === s
                        ? "border-[#C9A96E] text-[#C9A96E]"
                        : "border-white/15 text-white/70 hover:border-white/40"
                    }`}
                  >
                    {formatSizeLabel(s)}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div className="flex items-center justify-between">
              <span className="small-caps-label text-[#A9A39A]">{t("qty")}</span>
              <div className="inline-flex items-center border border-white/15">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="flex h-9 w-9 items-center justify-center"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-9 text-center font-mono text-xs tabular-nums">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  className="flex h-9 w-9 items-center justify-center"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-1 gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  addToBag(quickViewProduct, quickViewProduct.scene, size, qty);
                  closeQuickView();
                }}
                className="min-h-[46px] bg-[#C9A96E] text-[#0B0B0C] small-caps-label font-medium hover:opacity-90"
              >
                {t("addToBag")}
              </button>
              <a
                href={buildWhatsAppUrl(waMsg)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[46px] items-center justify-center border border-white/20 small-caps-label hover:border-[#C9A96E] hover:text-[#C9A96E]"
              >
                {t("reserveWhatsApp")}
              </a>
              <Link
                href={`/${locale}/watch/${quickViewProduct.slug}`}
                onClick={closeQuickView}
                className="text-center small-caps-label text-[#A9A39A] hover:text-white pt-1"
              >
                {t("details")} →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
