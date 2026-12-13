"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Product } from "@/lib/commerce/types";
import { SCENES } from "@/lib/scenes";
import { MOTION, scrambleText } from "@/lib/motion";
import { formatPrice } from "@/lib/currency";
import { useStage } from "@/components/providers/StageProvider";
import { useCutoutSrc } from "@/components/ui/SmartProductImage";
import { localizeProduct } from "@/lib/commerce/localize";

function CutoutMotionImg({
  src,
  ...rest
}: { src: string } & Omit<React.ComponentProps<typeof motion.img>, "src">) {
  const out = useCutoutSrc(src);
  return <motion.img src={out} {...rest} />;
}
import {
  extractProductPalette,
  type ExtractedPalette,
} from "@/lib/extractProductColor";

/**
 * Reference A: Colour-Flooding Product Stage
 * - Giant ghost KBCHRONO at 6–8% opacity behind the product
 * - Switching variant tilts/slides product in 3D and crossfades the full viewport background
 * - Add to bag opens the BagDrawer
 */
export function ColourStage({
  product,
  syncGlobalScene = false,
  compact = false,
}: {
  product: Product;
  syncGlobalScene?: boolean;
  compact?: boolean;
}) {
  const t = useTranslations("home.colourStage");
  const locale = useLocale();
  const locProd = localizeProduct(product, locale);
  const { currency, addToBag, setScene, setCursorState } = useStage();

  const variants = product.variants.length > 0
    ? product.variants
    : [
        {
          id: product.id,
          label: product.scene,
          scene: product.scene,
          colorHex: SCENES[product.scene].bg,
          image: product.coverImage,
          priceUsd: product.priceUsd,
        },
      ];

  const [idx, setIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const [extracted, setExtracted] = useState<ExtractedPalette | null>(null);
  const previousGlobalPalette = useRef<Record<string, string> | null>(null);
  const active = variants[idx] || variants[0];
  const theme = SCENES[active.scene];

  useEffect(() => {
    let alive = true;
    extractProductPalette(active.image, {
      bg: theme.bg,
      spotlight: "none",
      fg: theme.fg,
      muted: theme.fgMuted,
      isLight: !theme.isDark,
      toneName: active.label,
    }).then((pal) => {
      if (alive) setExtracted(pal);
    });
    return () => {
      alive = false;
    };
  }, [active.image, active.label, theme]);

  const stageBg = extracted?.bg || theme.bg;
  const stageFg = extracted?.fg || theme.fg;

  useEffect(() => {
    if (!syncGlobalScene) return;
    const root = document.documentElement;
    const paletteVars = [
      "--scene-bg",
      "--scene-fg",
      "--scene-fg-muted",
      "--scene-surface",
      "--scene-hairline",
    ];

    if (!previousGlobalPalette.current) {
      previousGlobalPalette.current = Object.fromEntries(
        paletteVars.map((name) => [name, root.style.getPropertyValue(name)])
      );
    }

    root.style.setProperty("--scene-bg", stageBg);
    root.style.setProperty("--scene-fg", stageFg);
    root.style.setProperty(
      "--scene-fg-muted",
      `color-mix(in srgb, ${stageFg} 68%, ${stageBg})`
    );
    root.style.setProperty(
      "--scene-surface",
      `color-mix(in srgb, ${stageFg} 4%, ${stageBg})`
    );
    root.style.setProperty(
      "--scene-hairline",
      `color-mix(in srgb, ${stageFg} 15%, transparent)`
    );
  }, [stageBg, stageFg, syncGlobalScene]);

  useEffect(() => {
    return () => {
      const previous = previousGlobalPalette.current;
      if (!syncGlobalScene || !previous) return;

      const root = document.documentElement;
      Object.entries(previous).forEach(([name, value]) => {
        if (value) root.style.setProperty(name, value);
        else root.style.removeProperty(name);
      });
      previousGlobalPalette.current = null;
    };
  }, [syncGlobalScene]);

  const targetPrice = formatPrice(active.priceUsd, currency, locale);
  const [displayPrice, setDisplayPrice] = useState(targetPrice);

  useEffect(() => {
    return scrambleText(targetPrice, setDisplayPrice, 280);
  }, [targetPrice]);

  useEffect(() => {
    if (syncGlobalScene) {
      setScene(active.scene, true);
    }
  }, [active.scene, syncGlobalScene, setScene]);

  const go = useCallback(
    (delta: number) => {
      setDirection(delta);
      setIdx((i) => (i + delta + variants.length) % variants.length);
    },
    [variants.length]
  );

  return (
    <section
      data-scene={active.scene}
      className={`relative w-full overflow-hidden flex flex-col items-center justify-center transition-colors duration-700 ease-kb-out ${
        compact ? "min-h-[78vh] py-20" : "min-h-[92vh] py-24"
      }`}
      style={{
        backgroundColor: stageBg,
        color: stageFg,
        backgroundImage: extracted?.spotlight || "none",
      }}
    >
      {/* Giant cropped ghost wordmark behind product (6–8% opacity) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden select-none"
      >
        <span
          className="font-display uppercase whitespace-nowrap tracking-[-0.03em]"
          style={{
            fontSize: "clamp(110px, 21vw, 340px)",
            opacity: 0.07,
            color: stageFg,
          }}
        >
          KBCHRONO
        </span>
      </div>

      {/* Centered Product with 3D tilt sideways slide */}
      <div className="relative z-10 flex flex-col items-center w-full max-w-stage px-5 lg:px-12">
        <div
          className="relative flex items-center justify-center w-64 h-64 sm:w-96 sm:h-96"
          onMouseEnter={() => setCursorState("loupe", active.image)}
          onMouseLeave={() => setCursorState("default")}
        >
          <AnimatePresence mode="wait" custom={direction}>
            <CutoutMotionImg
              key={active.id}
              src={active.image}
              alt={`${product.name} — ${active.label}`}
              custom={direction}
              initial={{
                opacity: 0,
                x: direction * 64,
                rotateY: direction * 14,
                scale: 0.94,
              }}
              animate={{ opacity: 1, x: 0, rotateY: 0, scale: 1 }}
              exit={{
                opacity: 0,
                x: direction * -64,
                rotateY: direction * -14,
                scale: 0.94,
              }}
              transition={{ duration: 0.65, ease: MOTION.ease.out }}
              className="max-h-full max-w-full object-contain drop-shadow-[0_26px_42px_rgba(0,0,0,0.45)]"
            />
          </AnimatePresence>
          <div className="product-contact-shadow absolute -bottom-2 h-5 w-48 sm:w-64 rounded-full" />
        </div>

        {/* Meta line, real brand & product name, scrambled price, controls */}
        <div className="mt-10 flex flex-col items-center text-center gap-3">
          <p className="font-mono text-[11px] tracking-[0.22em] uppercase opacity-70 tabular-nums">
            {locProd.brand}
            {locProd.brand.toLowerCase() !== locProd.worldLabel.toLowerCase() &&
              ` · ${locProd.worldLabel}`}
            {!compact && (
              <>
                {" · "}
                {String(idx + 1).padStart(2, "0")} /{" "}
                {String(variants.length).padStart(2, "0")}
              </>
            )}
          </p>
          <h2 className="font-display text-2xl sm:text-4xl tracking-[0.06em] uppercase max-w-2xl leading-tight">
            {locProd.name}
          </h2>
          {locProd.subtitle &&
            locProd.subtitle.toLowerCase() !== locProd.name.toLowerCase() && (
              <p className="text-xs sm:text-sm opacity-75 max-w-md">
                {locProd.subtitle}
              </p>
            )}
          <p className="font-mono text-lg tracking-[0.12em] pt-1 tabular-nums">
            {displayPrice}
          </p>

          {/* Swatches + Arrows */}
          {/* Product detail page (compact): single fixed model, no prev/next or dashes */}
          {!compact && variants.length > 1 && (
            <div className="flex items-center gap-5 pt-3">
              <button
                type="button"
                onClick={() => go(-1)}
                className="flex h-11 w-11 items-center justify-center border border-current/25 hover:border-current transition-colors"
                aria-label="Previous variant"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.25} />
              </button>

              <div className="flex items-center gap-2.5">
                {variants.map((v, vIdx) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      setDirection(vIdx > idx ? 1 : -1);
                      setIdx(vIdx);
                    }}
                    aria-label={v.label}
                    className={`h-1.5 transition-all duration-300 ${
                      vIdx === idx ? "w-8 opacity-100" : "w-3 opacity-35 hover:opacity-70"
                    }`}
                    style={{ backgroundColor: theme.fg }}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => go(1)}
                className="flex h-11 w-11 items-center justify-center border border-current/25 hover:border-current transition-colors"
                aria-label="Next variant"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={1.25} />
              </button>
            </div>
          )}

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-5">
            <button
              type="button"
              onClick={() => addToBag(product, active.label)}
              className="min-h-[48px] px-8 small-caps-label font-medium transition-opacity hover:opacity-90"
              style={{
                backgroundColor: theme.fg,
                color: theme.bg,
              }}
            >
              {t("addToBag")}
            </button>
            {!compact && (
              <Link
                href={`/${locale}/watch/${product.slug}`}
                className="min-h-[48px] px-6 inline-flex items-center border border-current/30 small-caps-label hover:border-current transition-colors"
              >
                {t("viewPiece")}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
