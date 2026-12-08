"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { X, Plus, Minus, Trash2 } from "lucide-react";
import { useStage } from "@/components/providers/StageProvider";
import { formatPrice } from "@/lib/currency";
import { buildWhatsAppUrl } from "./Concierge";

/**
 * 440px slide-over Bag Drawer (right in LTR, left in RTL via `end-0`).
 */
export function BagDrawer() {
  const t = useTranslations("bag");
  const locale = useLocale();
  const {
    bag,
    bagOpen,
    setBagOpen,
    subtotalUsd,
    currency,
    updateBagQty,
    removeFromBag,
    giftWrap,
    setGiftWrap,
    giftNote,
    setGiftNote,
  } = useStage();

  if (!bagOpen) return null;

  const formattedSubtotal = formatPrice(subtotalUsd, currency, locale);

  const whatsappSummary = [
    "Hello kbchrono concierge. I would like to complete my order:",
    ...bag.map(
      (i) =>
        `- ${i.product.name} (${i.product.reference}) · ${i.variantLabel}${
          i.size ? ` · Size ${i.size}` : ""
        } × ${i.quantity} (${formatPrice(
          (i.product.priceUsd || 0) * i.quantity,
          currency,
          locale
        )})`
    ),
    giftWrap ? `Gift wrap: Yes${giftNote ? ` — "${giftNote}"` : ""}` : "",
    `Subtotal: ${formattedSubtotal}`,
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <div
      className="fixed inset-0 z-[160] flex justify-end bg-black/60 backdrop-blur-sm"
      onClick={() => setBagOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label={t("title")}
    >
      <aside
        className="relative flex h-full w-full max-w-[440px] flex-col bg-[#0B0B0C] text-[#F3EFE7] border-s border-white/15"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/12">
          <h2 className="font-display text-xl tracking-wide">{t("title")}</h2>
          <button
            type="button"
            onClick={() => setBagOpen(false)}
            className="flex h-11 w-11 items-center justify-center opacity-70 hover:opacity-100"
            aria-label="Close bag"
          >
            <X className="h-5 w-5" strokeWidth={1.25} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {bag.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-6 text-center py-20">
              <p className="text-sm text-[#A9A39A]">{t("empty")}</p>
              <Link
                href={`/${locale}/collections`}
                onClick={() => setBagOpen(false)}
                className="small-caps-label px-6 py-3 border border-[#C9A96E] text-[#C9A96E] hover:bg-[#C9A96E] hover:text-[#0B0B0C] transition-colors"
              >
                {t("explore")}
              </Link>
            </div>
          ) : (
            <>
              {bag.map((item) => (
                <div
                  key={item.key}
                  className="flex gap-4 pb-6 border-b border-white/10"
                >
                  <div className="h-24 w-20 flex-shrink-0 bg-white/[0.03] border border-white/10 flex items-center justify-center p-2">
                    <img
                      src={item.product.coverImage}
                      alt={item.product.name}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-display text-base truncate">
                          {item.product.name}
                        </p>
                        <button
                          type="button"
                          onClick={() => removeFromBag(item.key)}
                          className="p-1 opacity-45 hover:opacity-100"
                          aria-label={t("remove")}
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.25} />
                        </button>
                      </div>
                      <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#A9A39A] mt-0.5">
                        {item.product.reference} · {item.variantLabel}
                        {item.size ? ` · ${item.size}` : ""}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3">
                      <div className="inline-flex items-center border border-white/15">
                        <button
                          type="button"
                          onClick={() => updateBagQty(item.key, -1)}
                          className="flex h-8 w-8 items-center justify-center hover:bg-white/10"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center font-mono text-xs tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateBagQty(item.key, 1)}
                          className="flex h-8 w-8 items-center justify-center hover:bg-white/10"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="font-mono text-xs tabular-nums">
                        {formatPrice(
                          (item.product.priceUsd || 0) * item.quantity,
                          currency,
                          locale
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Gift wrap & gift note */}
              <div className="space-y-3 pt-2">
                <label className="flex items-center gap-3 cursor-pointer text-xs text-[#A9A39A]">
                  <input
                    type="checkbox"
                    checked={giftWrap}
                    onChange={(e) => setGiftWrap(e.target.checked)}
                    className="h-4 w-4 accent-[#C9A96E]"
                  />
                  <span>{t("giftWrap")}</span>
                </label>
                {giftWrap && (
                  <textarea
                    value={giftNote}
                    onChange={(e) => setGiftNote(e.target.value)}
                    placeholder={t("giftPlaceholder")}
                    rows={2}
                    maxLength={140}
                    className="w-full bg-white/[0.03] border border-white/15 px-3 py-2 text-xs text-[#F3EFE7] placeholder:text-[#A9A39A]/60 focus:border-[#C9A96E] focus:outline-none"
                  />
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer totals & checkout */}
        {bag.length > 0 && (
          <div className="border-t border-white/12 px-6 py-6 space-y-4 bg-[#070708]">
            <div className="flex items-center justify-between">
              <span className="small-caps-label text-[#A9A39A]">
                {t("subtotal")}
              </span>
              <span className="font-mono text-base tabular-nums">
                {formattedSubtotal}
              </span>
            </div>
            <p className="text-[11px] text-[#A9A39A] leading-relaxed">
              {t("dutiesNote")}
            </p>
            <div className="grid grid-cols-1 gap-2.5">
              <Link
                href={`/${locale}/checkout`}
                onClick={() => setBagOpen(false)}
                className="flex min-h-[48px] items-center justify-center bg-[#C9A96E] text-[#0B0B0C] small-caps-label font-medium hover:opacity-90 transition-opacity"
              >
                {t("checkout")}
              </Link>
              <a
                href={buildWhatsAppUrl(whatsappSummary)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[48px] items-center justify-center border border-white/20 text-[#F3EFE7] small-caps-label hover:border-[#C9A96E] hover:text-[#C9A96E] transition-colors"
              >
                {t("completeWhatsApp")}
              </a>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
