"use client";
import Link from "next/link";
import { useLocale } from "next-intl";
import { Heart } from "lucide-react";
import type { Product } from "@/lib/commerce/types";
import { useStage } from "@/components/providers/StageProvider";
import { SmartProductImage } from "@/components/ui/SmartProductImage";
import { cardSize, tightCover } from "@/lib/commerce/coverFix";
import { Price } from "./Price";
import { arBrand, arText, t } from "@/lib/kb/ar";
import { limitedNo } from "@/lib/kb/limited";

export function productHref(locale: string, p: Product) {
  return `/${locale}/watch/${p.legacySlug || p.slug}`;
}

const plain = (s: string) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
/** Name without the brand in front (the brand is shown above it); "Hermes" and "Hermès" count as the same. */
export function displayName(p: Product, locale?: string) {
  const n = p.rawName || p.name;
  const short = p.brand && plain(n).startsWith(plain(p.brand)) ? n.slice(p.brand.length).trim() : n;
  return arText(short, locale);
}

export function ProductCard({ p, tag }: { p: Product; tag?: string }) {
  const locale = useLocale();
  const { wishlist, toggleWishlist } = useStage();
  const saved = wishlist.includes(p.id);
  return (
    <article className="relative min-w-0 border border-[var(--kb-line)] bg-[var(--kb-card)]">
      <Link href={productHref(locale, p)} className="block">
        <div className="relative aspect-[4/5]">
          {p.limited ? (
            <span className="kb-mono absolute left-2.5 top-2.5 z-[3] bg-[#C9A96E] px-1.5 py-1 text-[8px] text-[#0E0D0B] md:text-[9px]">
              ✦ LIMITED{limitedNo(p) ? ` · ${limitedNo(p)}` : ""}
            </span>
          ) : tag ? (
            <span
              className={`kb-mono absolute left-2.5 top-2.5 z-[3] px-1.5 py-1 text-[8px] md:text-[9px] ${
                /stock/i.test(tag) ? "bg-[var(--kb-green)] text-white" : "bg-[var(--kb-ink)] text-[#F3EFE7]"
              }`}
            >
              {tag}
            </span>
          ) : null}
          <span className="kb-shadow bottom-4" />
          {p.world === "accessories" && p.coverImage.startsWith("/api/cover?") ? (
            // belts and sunglasses are wide and thin: cut tight to the product so they fill the card like the watches do
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={tightCover(p.coverImage, true)}
              alt={p.rawName}
              loading="lazy"
              decoding="async"
              className="kb-cut absolute left-[8%] top-[22%] z-[2] h-[52%] w-[84%] object-contain"
            />
          ) : (
            <SmartProductImage
              src={cardSize(p.coverImage)}
              alt={p.rawName}
              className="kb-cut absolute left-[14%] top-[19%] z-[2] h-[62%] w-[72%] object-contain object-bottom"
            />
          )}
        </div>
        <div className="border-t border-[var(--kb-line)] px-3 pb-4 pt-3 md:px-4">
          <div className="kb-mono text-[9px] text-[var(--kb-gold)] md:text-[10px]">{arBrand(p.brand, locale)}</div>
          <div className="kb-serif mt-1.5 truncate text-[14px] md:text-[17px]">{displayName(p, locale)}</div>
          {p.limited?.hidePrice ? (
            <span className="kb-mono mt-1.5 block text-[10px] text-[var(--kb-gold)] md:text-[11px]">{t(locale, "Price on request")}</span>
          ) : (
            <Price usd={p.priceUsd} className="mt-1.5 block font-mono text-[12px] md:text-[13px]" />
          )}
        </div>
      </Link>
      <button
        type="button"
        aria-label="Save"
        onClick={() => toggleWishlist(p.id)}
        className="absolute right-3 top-3 z-[4]"
      >
        <Heart size={15} strokeWidth={1.4} fill={saved ? "#0B0B0C" : "none"} />
      </button>
    </article>
  );
}
