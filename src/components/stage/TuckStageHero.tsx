"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import type { Product } from "@/lib/commerce/types";
import type { SceneId } from "@/lib/scenes";
import { useStage } from "@/components/providers/StageProvider";
import { formatPrice } from "@/lib/currency";
import {
  extractProductPalette,
  type ExtractedPalette,
} from "@/lib/extractProductColor";
import { useCutoutSrc } from "@/components/ui/SmartProductImage";
import { localizeProduct } from "@/lib/commerce/localize";

/** Cover photo policy: always shown as a transparent PNG cutout (no white box). */
function CutoutMotionImg({
  src,
  ...rest
}: { src: string } & Omit<React.ComponentProps<typeof motion.img>, "src">) {
  const out = useCutoutSrc(src);
  return <motion.img src={out} {...rest} />;
}

interface StageSlide {
  id: string;
  sceneId: SceneId;
  label: string;
  bg: string;
  spotlight: string;
  fg: string;
  muted: string;
  isLight: boolean;
  product: Product;
}

const SLIDE_PALETTES: Record<
  SceneId,
  { bg: string; spotlight: string; fg: string; muted: string; isLight: boolean }
> = {
  OXBLOOD: {
    bg: "#5E0B15",
    spotlight: "radial-gradient(circle at 50% 46%, rgba(255,90,110,0.16) 0%, transparent 62%)",
    fg: "#F7F4EE",
    muted: "rgba(247,244,238,0.68)",
    isLight: false,
  },
  SAHARA: {
    bg: "#B85D19",
    spotlight: "radial-gradient(circle at 50% 46%, rgba(255,190,120,0.22) 0%, transparent 62%)",
    fg: "#F7F4EE",
    muted: "rgba(247,244,238,0.74)",
    isLight: false,
  },
  EMERALD: {
    bg: "#0D422B",
    spotlight: "radial-gradient(circle at 50% 46%, rgba(110,231,170,0.14) 0%, transparent 62%)",
    fg: "#F7F4EE",
    muted: "rgba(247,244,238,0.68)",
    isLight: false,
  },
  MIDNIGHT: {
    bg: "#0E172A",
    spotlight: "radial-gradient(circle at 50% 46%, rgba(120,165,255,0.15) 0%, transparent 62%)",
    fg: "#F7F4EE",
    muted: "rgba(247,244,238,0.68)",
    isLight: false,
  },
  PEARL: {
    bg: "#D9E1E8",
    spotlight: "radial-gradient(circle at 50% 46%, rgba(255,255,255,0.55) 0%, transparent 62%)",
    fg: "#16181C",
    muted: "rgba(22,24,28,0.58)",
    isLight: true,
  },
};

const EASE_LUXURY = [0.22, 1, 0.36, 1] as const;

export function TuckStageHero({
  heroProducts,
  initialMobile,
}: {
  heroProducts: Record<SceneId, Product | null>;
  initialMobile: boolean;
}) {
  const t = useTranslations("brand");
  const tStage = useTranslations("stage");
  const locale = useLocale();
  const { currency, addToBag, setScene, bagOpen, searchOpen } = useStage();
  const [isMobile, setIsMobile] = useState(initialMobile);

  const slides = (
    (isMobile
      ? ["EMERALD", "OXBLOOD", "SAHARA", "MIDNIGHT", "PEARL"]
      : ["OXBLOOD", "SAHARA", "EMERALD", "MIDNIGHT", "PEARL"]) as SceneId[]
  ).reduce<StageSlide[]>((acc, sceneId) => {
    const product = heroProducts[sceneId];
    if (!product) return acc;
    acc.push({
      id: product.id,
      sceneId,
      label: sceneId,
      ...SLIDE_PALETTES[sceneId],
      product,
    });
    return acc;
  }, []);

  // Dynamically extracted palettes matched to each product's actual image colour
  const [dynamicPalettes, setDynamicPalettes] = useState<
    Record<string, ExtractedPalette>
  >({});

  useEffect(() => {
    let alive = true;
    slides.forEach((s) => {
      extractProductPalette(s.product.coverImage, {
        bg: s.bg,
        spotlight: s.spotlight,
        fg: s.fg,
        muted: s.muted,
        isLight: s.isLight,
        toneName: s.label,
      }).then((pal) => {
        if (!alive) return;
        setDynamicPalettes((prev) =>
          prev[s.id]?.bg === pal.bg ? prev : { ...prev, [s.id]: pal }
        );
      });
    });
    return () => {
      alive = false;
    };
  }, [slides.length]);

  // Unified timeline index: -1 = Overview (5-piece lineup), 0..slides.length-1 = Stage slides
  const [stageIndex, setStageIndex] = useState<number>(initialMobile ? 0 : -1);
  const [direction, setDirection] = useState<number>(1);
  const wheelLock = useRef<number>(0);
  const wheelAccum = useRef<number>(0);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  // Keep the presentation in sync when responsive tools or users resize the viewport.
  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const syncViewportMode = () => {
      const mobile = media.matches;
      setIsMobile(mobile);
      setStageIndex(mobile ? 0 : -1);
    };

    syncViewportMode();
    media.addEventListener("change", syncViewportMode);
    return () => media.removeEventListener("change", syncViewportMode);
  }, []);

  const mode = stageIndex < 0 ? "overview" : "stage";
  const activeIdx = Math.max(0, stageIndex);
  const activeSlide = slides[activeIdx] || slides[0];
  const activePalette =
    (activeSlide && dynamicPalettes[activeSlide.id]) ||
    (activeSlide
      ? {
          bg: activeSlide.bg,
          spotlight: activeSlide.spotlight,
          fg: activeSlide.fg,
          muted: activeSlide.muted,
          isLight: activeSlide.isLight,
          toneName: activeSlide.label,
        }
      : null);

  // Sync global header color tokens with overview (light) or active product's real colour
  useEffect(() => {
    if (mode === "overview") {
      setScene("PEARL", false);
      document.documentElement.style.setProperty("--scene-fg", "#191816");
    } else if (activeSlide && activePalette) {
      setScene(activePalette.isLight ? "PEARL" : activeSlide.sceneId, false);
      document.documentElement.style.setProperty("--scene-fg", activePalette.fg);
    }
    return () => {
      document.documentElement.style.removeProperty("--scene-fg");
    };
  }, [mode, activeSlide, activePalette, setScene]);

  const enterStage = useCallback((idx: number) => {
    setDirection(1);
    setStageIndex(idx);
  }, []);

  const stepSlide = useCallback(
    (delta: number) => {
      if (slides.length === 0) return;
      setDirection(delta > 0 ? 1 : -1);
      setStageIndex((prev) => {
        if (isMobile) {
          const current = prev < 0 ? 0 : prev;
          return (current + delta + slides.length) % slides.length;
        }
        // Forward from Overview -> Slide 0
        if (prev === -1 && delta > 0) return 0;
        // Backward from Overview -> wrap cleanly to last slide
        if (prev === -1 && delta < 0) return slides.length - 1;
        // Backward from Slide 0 -> smoothly rewind back into Overview
        if (prev === 0 && delta < 0) return -1;
        // Forward from last slide -> smoothly loop back into Overview
        if (prev === slides.length - 1 && delta > 0) return -1;
        return prev + (delta > 0 ? 1 : -1);
      });
    },
    [slides.length, isMobile]
  );

  // Keyboard controls (Arrows + Escape)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (bagOpen || searchOpen) return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        stepSlide(1);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        stepSlide(-1);
      } else if (e.key === "Escape" && mode === "stage" && !isMobile) {
        setDirection(-1);
        setStageIndex(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stepSlide, mode, bagOpen, searchOpen, isMobile]);

  // Bidirectional mouse-wheel motion on the hero stage:
  // - At the top of the page, wheel down/up drives Overview <-> Slides 0..N-1 smoothly.
  // - Once on the last slide, scrolling down releases naturally to the Popular Pieces rail below.
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (bagOpen || searchOpen) return;
      if (window.scrollY > 6) return;

      const rawDelta =
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(rawDelta) < 2) return;

      // On the last slide, scrolling down releases smoothly to the Popular Pieces section below
      if (stageIndex === slides.length - 1 && rawDelta > 0) {
        wheelAccum.current = 0;
        return;
      }

      // On Overview, scrolling up does nothing (already at top)
      if (stageIndex === -1 && rawDelta < 0) {
        wheelAccum.current = 0;
        return;
      }

      e.preventDefault();

      const now = Date.now();
      if (now - wheelLock.current < 560) {
        wheelAccum.current = 0;
        return;
      }

      if (
        wheelAccum.current !== 0 &&
        Math.sign(wheelAccum.current) !== Math.sign(rawDelta)
      ) {
        wheelAccum.current = 0;
      }

      wheelAccum.current += rawDelta;

      if (Math.abs(wheelAccum.current) >= 35) {
        const dir = wheelAccum.current > 0 ? 1 : -1;
        wheelAccum.current = 0;
        wheelLock.current = now;
        stepSlide(dir);
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, [stepSlide, bagOpen, searchOpen, stageIndex, slides.length]);

  if (!activeSlide || !activePalette) return null;

  const currentBg = mode === "overview" ? "#EFECE6" : activePalette.bg;
  const currentFg = mode === "overview" ? "#191816" : activePalette.fg;
  const currentMuted =
    mode === "overview" ? "rgba(25,24,22,0.52)" : activePalette.muted;

  return (
    <LayoutGroup>
      <section
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0].clientX;
          touchStartY.current = e.touches[0].clientY;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null || touchStartY.current === null) return;
          const dx = e.changedTouches[0].clientX - touchStartX.current;
          const dy = e.changedTouches[0].clientY - touchStartY.current;
          touchStartX.current = null;
          touchStartY.current = null;
          const dominant = Math.abs(dx) > Math.abs(dy) ? dx : dy;
          if (Math.abs(dominant) > 40) {
            stepSlide(dominant < 0 ? 1 : -1);
          }
        }}
        className="relative h-[100svh] w-full overflow-hidden select-none flex flex-col justify-between transition-colors duration-700 ease-kb-out"
        style={{
          backgroundColor: currentBg,
          color: currentFg,
          backgroundImage: mode === "stage" ? activePalette.spotlight : "none",
        }}
      >
        {/* Giant Cropped Ghost Wordmark behind products */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
        >
          <span
            className="font-sans font-bold uppercase whitespace-nowrap tracking-[0.06em] transition-opacity duration-700"
            style={{
              fontSize: "clamp(96px, 20vw, 320px)",
              opacity: mode === "overview" ? 0.04 : 0.085,
              color: currentFg,
            }}
          >
            KBCHRONO
          </span>
        </div>

        {/* Spacer for minimal top header + Same-Day Delivery highlight badge */}
        <div className="pt-20 pb-2 flex flex-col items-center justify-center px-4 relative z-20 flex-shrink-0">
          <div
            className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border backdrop-blur-sm"
            style={{
              borderColor:
                mode === "overview" || activePalette.isLight
                  ? "rgba(25,24,22,0.18)"
                  : "rgba(247,244,238,0.22)",
              backgroundColor:
                mode === "overview" || activePalette.isLight
                  ? "rgba(25,24,22,0.04)"
                  : "rgba(247,244,238,0.06)",
            }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#C9A96E] animate-pulse flex-shrink-0" />
            <span className="font-mono text-[9px] sm:text-[10px] tracking-[0.18em] uppercase text-center">
              {tStage("sameDayBadge")}
            </span>
          </div>
        </div>

        {/* ── MAIN MOTION STAGE ── */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-5 sm:px-10">
          <AnimatePresence mode="wait">
            {mode === "overview" ? (
              /* FRAME 00:00 — ULTRA-MINIMAL 5-PIECE LINEUP ON WARM IVORY */
              <motion.div
                key="overview"
                initial={{ opacity: 0, x: direction * 90 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -90 }}
                transition={{ duration: 0.65, ease: EASE_LUXURY }}
                className="w-full max-w-6xl flex flex-col items-center text-center"
              >
                <p
                  className="font-mono text-[9px] sm:text-[10px] tracking-[0.24em] sm:tracking-[0.28em] uppercase mb-3 sm:mb-4"
                  style={{ color: currentMuted }}
                >
                  {tStage("eyebrow")}
                </p>
                <h1 className="font-sans font-light text-2xl sm:text-5xl lg:text-[54px] tracking-[0.12em] sm:tracking-[0.14em] uppercase leading-tight mb-8 sm:mb-14">
                  {t("tagline")}
                </h1>

                {/* Mobile: horizontal snap-swipe carousel | Desktop: 5-column lineup */}
                <div className="w-full flex lg:grid lg:grid-cols-5 overflow-x-auto lg:overflow-visible snap-x snap-mandatory no-scrollbar gap-4 sm:gap-8 items-end pb-2 px-1">
                  {slides.map((slide, idx) => (
                    <motion.button
                      key={slide.id}
                      type="button"
                      onClick={() => enterStage(idx)}
                      whileHover={{ y: -10, scale: 1.04 }}
                      transition={{ duration: 0.45, ease: EASE_LUXURY }}
                      className="group flex-shrink-0 w-[132px] sm:w-[168px] lg:w-auto snap-center flex flex-col items-center gap-3 sm:gap-4 focus:outline-none cursor-pointer"
                    >
                      <div className="relative w-full aspect-square flex items-center justify-center p-2">
                        <CutoutMotionImg
                          layoutId={`hero-piece-${slide.id}`}
                          src={slide.product.coverImage}
                          alt={slide.product.name}
                          className="max-h-[124px] sm:max-h-[175px] w-auto object-contain drop-shadow-[0_18px_24px_rgba(0,0,0,0.22)]"
                        />
                      </div>
                      <span
                        className="font-mono text-[9px] sm:text-[10px] tracking-[0.18em] uppercase transition-opacity opacity-70 group-hover:opacity-100 line-clamp-1 max-w-[150px]"
                        style={{ color: currentFg }}
                      >
                        {localizeProduct(slide.product, locale).brand}
                      </span>
                      <span
                        className="font-sans text-[11px] sm:text-xs opacity-60 group-hover:opacity-95 transition-opacity line-clamp-1 max-w-[160px] -mt-2"
                        style={{ color: currentFg }}
                      >
                        {slide.product.name}
                      </span>
                    </motion.button>
                  ))}
                </div>

                {/* Bottom CTA */}
                <div className="mt-8 sm:mt-14 flex flex-col items-center gap-3">
                  <button
                    type="button"
                    onClick={() => enterStage(0)}
                    className="inline-flex min-h-[44px] items-center gap-3 px-6 sm:px-7 py-3 rounded-full border text-[10px] sm:text-[11px] font-mono tracking-[0.2em] sm:tracking-[0.22em] uppercase transition-all duration-300 hover:scale-[1.03] cursor-pointer"
                    style={{
                      borderColor: "rgba(25,24,22,0.25)",
                      color: currentFg,
                    }}
                  >
                    <span>{tStage("exploreStage")}</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>
                </div>
              </motion.div>
            ) : (
              /* FRAMES 00:02 → 00:11 — FULL-VIEWPORT COLOUR-FLOODING STAGE */
              <motion.div
                key="stage"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: EASE_LUXURY }}
                className="w-full max-w-4xl flex flex-col items-center justify-center text-center"
              >
                {/* Sliding Hero Product */}
                <div className="relative w-full h-[38vh] sm:h-[46vh] flex items-center justify-center">
                  <AnimatePresence mode="wait" custom={direction}>
                    <motion.div
                      key={activeSlide.id}
                      custom={direction}
                      initial={{
                        opacity: 0,
                        x: direction * 260,
                        scale: 0.9,
                        rotateY: direction * 12,
                      }}
                      animate={{
                        opacity: 1,
                        x: 0,
                        scale: 1,
                        rotateY: 0,
                      }}
                      exit={{
                        opacity: 0,
                        x: direction * -260,
                        scale: 0.9,
                        rotateY: direction * -12,
                      }}
                      transition={{ duration: 0.72, ease: EASE_LUXURY }}
                      className="relative flex flex-col items-center justify-center h-full"
                    >
                      <CutoutMotionImg
                        layoutId={`hero-piece-${activeSlide.id}`}
                        src={activeSlide.product.coverImage}
                        alt={activeSlide.product.name}
                        className="max-h-[34vh] sm:max-h-[42vh] w-auto object-contain drop-shadow-[0_34px_48px_rgba(0,0,0,0.42)]"
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Centered Product Info & Action (exact minimal hierarchy from video) */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`meta-${activeSlide.id}`}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.45, ease: EASE_LUXURY }}
                    className="mt-6 sm:mt-8 flex flex-col items-center gap-2"
                  >
                    <p
                      className="font-mono text-[10px] tracking-[0.26em] uppercase tabular-nums"
                      style={{ color: currentMuted }}
                    >
                      {localizeProduct(activeSlide.product, locale).brand} ·{" "}
                      {String(activeIdx + 1).padStart(2, "0")} /{" "}
                      {String(slides.length).padStart(2, "0")}
                    </p>

                    <h2 className="font-display font-normal text-xl sm:text-4xl tracking-[0.06em] uppercase max-w-2xl leading-tight px-4">
                      {activeSlide.product.name}
                    </h2>

                    <p
                      className="font-mono text-xs sm:text-sm tracking-[0.14em] tabular-nums"
                      style={{ color: currentMuted }}
                    >
                      {formatPrice(activeSlide.product.priceUsd, currency, locale)}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
                      <button
                        type="button"
                        onClick={() =>
                          addToBag(activeSlide.product, activePalette.toneName)
                        }
                        className="min-h-[44px] px-7 sm:px-8 border text-[10px] font-mono tracking-[0.22em] sm:tracking-[0.24em] uppercase transition-all duration-300 cursor-pointer hover:opacity-85"
                        style={{
                          borderColor: activePalette.isLight
                            ? "rgba(20,20,22,0.42)"
                            : "rgba(247,244,238,0.45)",
                          color: currentFg,
                        }}
                      >
                        {tStage("addToBag")}
                      </button>

                      <Link
                        href={`/${locale}/watch/${activeSlide.product.slug}`}
                        className="min-h-[44px] inline-flex items-center font-mono text-[10px] tracking-[0.22em] uppercase opacity-70 hover:opacity-100 transition-opacity px-3"
                      >
                        {tStage("details")} →
                      </Link>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── BOTTOM MINIMAL NAVIGATION BAR (< — — — — — >) ── */}
        <div className="relative z-10 h-20 flex items-center justify-center px-6">
          {mode === "stage" ? (
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => stepSlide(-1)}
                aria-label="Previous piece"
                className="p-2 opacity-65 hover:opacity-100 transition-opacity cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
              </button>

              <div className="flex items-center gap-2.5">
                {slides.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setDirection(idx > activeIdx ? 1 : -1);
                      setStageIndex(idx);
                    }}
                    aria-label={s.label}
                    className="py-2 cursor-pointer"
                  >
                    <span
                      className="block h-[2px] transition-all duration-400"
                      style={{
                        width: idx === activeIdx ? 28 : 12,
                        backgroundColor: currentFg,
                        opacity: idx === activeIdx ? 0.95 : 0.28,
                      }}
                    />
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => stepSlide(1)}
                aria-label="Next piece"
                className="p-2 opacity-65 hover:opacity-100 transition-opacity cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
              </button>

              {!isMobile && (
                <button
                  type="button"
                  onClick={() => {
                    setDirection(-1);
                    setStageIndex(-1);
                  }}
                  className="ms-4 font-mono text-[9px] tracking-[0.22em] uppercase opacity-55 hover:opacity-100 transition-opacity cursor-pointer"
                >
                  {tStage("all")}
                </button>
              )}
            </div>
          ) : (
            <p
              className="font-mono text-[9px] tracking-[0.26em] uppercase"
              style={{ color: currentMuted }}
            >
              {tStage("selectOrScroll")}
            </p>
          )}
        </div>
      </section>
    </LayoutGroup>
  );
}
