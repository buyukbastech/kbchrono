"use client";
import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { Product } from "@/lib/commerce/types";
import { SmartProductImage } from "@/components/ui/SmartProductImage";
import { cutout, tightCover } from "@/lib/commerce/coverFix";
import { arBrand, t } from "@/lib/kb/ar";
import { Price } from "./Price";
import { displayName, productHref } from "./ProductCard";

export interface HeroSlide {
  tab: string;
  p: Product;
}

/** First screen, phone and desktop alike: one big piece in the middle, the next ones grey at the sides. */
export function KbHero({ slides }: { slides: HeroSlide[] }) {
  const locale = useLocale();
  const [i, setI] = useState(0);
  const n = slides.length;
  const touch = useRef<number | null>(null);
  const go = useCallback((d: number) => setI((x) => (x + d + n) % n), [n]);

  if (!n) return null;
  const cur = slides[i];
  const at = (d: number) => slides[(i + d + n) % n];
  const tabs = [...new Set(slides.map((s) => s.tab))];

  return (
    <section
      className="kb relative overflow-hidden border-b border-[var(--kb-line)] pb-10 md:h-[calc(100vh-80px)] md:min-h-[760px] md:pb-0"
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current == null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
        touch.current = null;
      }}
    >
      <div className="flex h-9 items-center overflow-hidden whitespace-nowrap border-b border-[#CFCAC0] bg-[#E6E2DA] font-mono text-[11px] uppercase tracking-[.16em] md:text-[11.5px]">
        <div className="kb-marquee flex">
          {Array.from({ length: 8 }).map((_, k) => (
            <span key={k} className="flex items-center">
              {locale === "ar" ? "توصيل نفس اليوم · دبي · أبوظبي · إسطنبول · الدفع عند الاستلام" : "Same-day delivery · Dubai · Abu Dhabi · Istanbul · Cash on delivery"}
              <span className="mx-6 inline-block h-1.5 w-1.5 rounded-full bg-[#C9A96E]" />
            </span>
          ))}
        </div>
      </div>

      <div className="relative z-[2] pt-7 text-center md:pt-11">
        <div className="kb-mono text-[10px] tracking-[.42em] text-[var(--kb-muted)] md:text-[12px]">{t(locale, "Private delivery")}</div>
        <h1 className="mt-3 text-[34px] font-normal uppercase leading-[1.08] tracking-[.09em] md:mt-3.5 md:text-[56px]">
          {locale === "ar" ? "الوقت، بأناقة." : <>Time, kept <br className="md:hidden" />beautifully.</>}
        </h1>
      </div>

      <div className="relative h-[400px] md:h-[46vh] md:min-h-[400px]">
        <div className="pointer-events-none absolute left-1/2 top-[18%] -translate-x-1/2 whitespace-nowrap text-[150px] font-medium leading-none text-[rgba(11,11,12,.05)] md:top-[4%] md:text-[300px]">
          KBCHRONO
        </div>
        {/* far sides (desktop) */}
        {[-2, 2].map((d) => (
          <button key={d} type="button" onClick={() => go(d)} aria-label="More" className={`absolute top-[34%] hidden h-[38%] w-[150px] md:block ${d < 0 ? "left-[calc(50%-790px)]" : "left-[calc(50%+640px)]"}`}>
            <Cut src={at(d).p.coverImage} wide={at(d).p.world === "accessories"} className="h-full w-full object-contain opacity-30 grayscale" />
          </button>
        ))}
        {/* near sides */}
        {[-1, 1].map((d) => (
          <button key={d} type="button" onClick={() => go(d)} aria-label={d < 0 ? "Previous" : "Next"} className={`absolute top-[30%] h-[42%] w-[150px] md:top-[26%] md:h-[48%] md:w-[300px] ${d < 0 ? "left-[-70px] md:left-[calc(50%-600px)]" : "right-[-70px] md:right-auto md:left-[calc(50%+300px)]"}`}>
            <Cut src={at(d).p.coverImage} wide={at(d).p.world === "accessories"} className="h-full w-full object-contain opacity-50 grayscale" />
          </button>
        ))}
        <Link href={productHref(locale, cur.p)} className="absolute left-1/2 top-[6%] h-[82%] w-[66%] -translate-x-1/2 md:top-0 md:h-[92%] md:w-[440px]">
          <Cut key={cur.p.id} src={cur.p.coverImage} wide={cur.p.world === "accessories"} alt={cur.p.rawName} eager className="h-full w-full object-contain drop-shadow-[0_26px_30px_rgba(0,0,0,.18)]" />
        </Link>
        <span className="kb-shadow bottom-[2%] left-[30%] w-[40%] md:left-[calc(50%-150px)] md:w-[300px]" />
      </div>

      <div className="relative z-[2] mt-5 flex justify-center gap-7 md:mt-4 md:gap-11">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setI(slides.findIndex((s) => s.tab === tab))}
            className={`kb-mono pb-2.5 text-[11px] tracking-[.24em] md:text-[12.5px] ${cur.tab === tab ? "border-b-[1.5px] border-[var(--kb-ink)] px-3" : "text-[#8A8378]"}`}
          >
            {t(locale, tab)}
          </button>
        ))}
      </div>
      <div className="relative z-[2] mt-5 px-4 text-center">
        <div className="kb-mono text-[11px] tracking-[.3em] text-[var(--kb-gold)] md:text-[12.5px]">{arBrand(cur.p.brand, locale)}</div>
        <div className="kb-serif mt-2 truncate text-[26px] md:text-[40px]">{displayName(cur.p, locale)}</div>
        <Price usd={cur.p.priceUsd} className="mt-1.5 block font-mono text-[17px] tracking-[.08em] md:text-[18px]" />
      </div>
      <div className="relative z-[2] mt-6 flex items-center justify-center gap-4 md:mt-6">
        <button type="button" aria-label="Previous" onClick={() => go(-1)} className="flex h-[54px] w-[54px] items-center justify-center rounded-full border border-[#B9B2A6] md:h-[58px] md:w-[58px]">
          <ChevronLeft size={18} />
        </button>
        <Link href={productHref(locale, cur.p)} className="kb-mono flex h-[54px] items-center gap-2.5 rounded-full bg-[var(--kb-ink)] px-10 text-[12px] tracking-[.3em] text-[#F3EFE7] md:h-[58px] md:text-[13px]">
          {t(locale, "View piece")} <ArrowRight size={14} />
        </Link>
        <button type="button" aria-label="Next" onClick={() => go(1)} className="flex h-[54px] w-[54px] items-center justify-center rounded-full border border-[#B9B2A6] md:h-[58px] md:w-[58px]">
          <ChevronRight size={18} />
        </button>
      </div>
    </section>
  );
}

/** Transparent cut-out; a cover that has no cut-out (outside link) falls back to the old multiply blend. */
function Cut({ src, alt = "", eager, className, wide }: { src: string; alt?: string; eager?: boolean; className: string; wide?: boolean }) {
  // belts / sunglasses: photo cropped to the product, normal blend (their studio photos leave a light rim when cut out)
  if (wide && src.startsWith("/api/cover?"))
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={tightCover(src, false, true)} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" className={className} />;
  const c = cutout(src);
  if (c === src) return <SmartProductImage src={src} alt={alt} loading={eager ? "eager" : "lazy"} className={`kb-cut ${className}`} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={c} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" className={className} />;
}
