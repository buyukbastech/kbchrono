"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useRef } from "react";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import type { Product } from "@/lib/commerce/types";
import { useStage } from "@/components/providers/StageProvider";
import { formatPrice } from "@/lib/currency";
import { SmartProductImage } from "@/components/ui/SmartProductImage";
import { localizeProduct } from "@/lib/commerce/localize";

/**
 * Homepage Horizontal Scrollable Popular Products Rail (Carousel / Slider)
 * - Desktop: left/right arrow controls + mouse drag-to-scroll
 * - Mobile: native smooth touch swipe with snap points
 */
export function PopularProductsRail({ products }: { products: Product[] }) {
  const t = useTranslations("stage");
  const locale = useLocale();
  const { currency } = useStage();
  const trackRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, moved: false, startX: 0, scrollLeft: 0 });

  if (!products.length) return null;

  const scrollByAmount = (dir: number) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(280, Math.round(el.clientWidth * 0.72));
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!trackRef.current || e.pointerType === "touch") return;
    drag.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      scrollLeft: trackRef.current.scrollLeft,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current.active || !trackRef.current) return;
    const dx = e.clientX - drag.current.startX;
    if (Math.abs(dx) > 6) drag.current.moved = true;
    trackRef.current.scrollLeft = drag.current.scrollLeft - dx * 1.15;
  };

  const onPointerUp = () => {
    drag.current.active = false;
  };

  return (
    <section
      className="relative w-full py-14 sm:py-20 hairline-t"
      style={{
        backgroundColor: "#EFECE6",
        color: "#191816",
      }}
    >
      <div className="mx-auto max-w-stage px-5 lg:px-12">
        {/* Header + Desktop Arrows */}
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div className="space-y-1.5">
            <p className="font-mono text-[10px] tracking-[0.26em] uppercase opacity-60">
              {t("popularEyebrow")}
            </p>
            <h2 className="font-display text-2xl sm:text-4xl tracking-[0.02em]">
              {t("popularTitle")}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollByAmount(-1)}
                aria-label="Previous popular products"
                className="flex h-10 w-10 items-center justify-center border border-black/15 hover:border-black/60 transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4 rtl:rotate-180" strokeWidth={1.35} />
              </button>
              <button
                type="button"
                onClick={() => scrollByAmount(1)}
                aria-label="Next popular products"
                className="flex h-10 w-10 items-center justify-center border border-black/15 hover:border-black/60 transition-colors cursor-pointer"
              >
                <ChevronRight className="h-4 w-4 rtl:rotate-180" strokeWidth={1.35} />
              </button>
            </div>
            <Link
              href={`/${locale}/collections`}
              className="inline-flex min-h-[40px] items-center gap-2 px-4 border border-black/20 font-mono text-[10px] tracking-[0.2em] uppercase hover:border-black/70 transition-colors"
            >
              <span>{t("popularViewAll")}</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" strokeWidth={1.4} />
            </Link>
          </div>
        </div>
      </div>

      {/* Horizontal Scrollable Rail */}
      <div
        ref={trackRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        className="flex gap-4 sm:gap-6 overflow-x-auto snap-x snap-mandatory px-5 lg:px-12 pb-4 no-scrollbar cursor-grab active:cursor-grabbing select-none"
      >
        {products.map((item) => {
          const loc = localizeProduct(item, locale);
          return (
            <Link
              key={item.id}
              href={`/${locale}/watch/${item.slug}`}
              onClick={(e) => {
                if (drag.current.moved) e.preventDefault();
              }}
              draggable={false}
              className="group snap-start flex-shrink-0 w-[210px] sm:w-[250px] flex flex-col border border-black/10 bg-white/55 hover:border-black/45 transition-colors"
            >
              <div className="relative aspect-[4/5] w-full flex items-center justify-center p-4 sm:p-6 overflow-hidden">
                <SmartProductImage
                  src={item.coverImage}
                  alt={loc.name}
                  loading="lazy"
                  className="pointer-events-none select-none max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-105 drop-shadow-[0_14px_22px_rgba(0,0,0,0.18)]"
                />
              </div>

              <div className="p-3.5 sm:p-4 border-t border-black/10 space-y-1">
                <p className="font-mono text-[9px] tracking-[0.18em] uppercase text-[#7D5F2F] truncate">
                  {loc.brand}
                </p>
                <h3 className="font-display text-sm sm:text-base truncate">
                  {loc.name}
                </h3>
                <div className="flex items-center justify-between pt-1">
                  <p className="font-mono text-xs tabular-nums opacity-80">
                    {formatPrice(item.priceUsd, currency, locale)}
                  </p>
                  {item.colorVariations && item.colorVariations.length > 1 && (
                    <div className="flex items-center gap-1">
                      {item.colorVariations.slice(0, 4).map((cv) => (
                        <span
                          key={cv.id}
                          title={cv.colorLabel}
                          className="h-2 w-2 rounded-full border border-black/25"
                          style={{ backgroundColor: cv.colorHex }}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
