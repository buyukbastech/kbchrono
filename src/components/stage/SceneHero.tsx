"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Clock,
  Layers,
  Ruler,
  Droplets,
  Pause,
  Play,
  ArrowUpRight,
} from "lucide-react";
import { SCENE_ORDER, SCENES, type SceneId } from "@/lib/scenes";
import { MOTION, prefersReducedMotion } from "@/lib/motion";
import type { Product } from "@/lib/commerce/types";
import { useStage } from "@/components/providers/StageProvider";
import { formatPrice } from "@/lib/currency";
import { buildWhatsAppUrl } from "@/components/shell/Concierge";

const AUTO_ADVANCE_MS = 7000;

/**
 * Reference B: Scene Hero (100vh)
 * Five full-colour scenes (MIDNIGHT, SAHARA, EMERALD, OXBLOOD, PEARL) that recolour the entire UI.
 */
export function SceneHero({
  heroProducts,
}: {
  heroProducts: Record<SceneId, Product | null>;
}) {
  const t = useTranslations("hero");
  const locale = useLocale();
  const { setScene, currency, setCursorState, announce } = useStage();

  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const touchStartX = useRef<number | null>(null);

  const activeSceneId = SCENE_ORDER[activeIdx];
  const activeTheme = SCENES[activeSceneId];
  const activeProduct = heroProducts[activeSceneId];

  // Sync global UI scene tokens on scene change
  useEffect(() => {
    setScene(activeSceneId, true);
    announce(`Scene ${activeSceneId}`);
  }, [activeSceneId, setScene, announce]);

  const nextScene = useCallback(() => {
    setActiveIdx((i) => (i + 1) % SCENE_ORDER.length);
  }, []);

  const prevScene = useCallback(() => {
    setActiveIdx((i) => (i - 1 + SCENE_ORDER.length) % SCENE_ORDER.length);
  }, []);

  // 7-second auto-advance (paused on hover, focus, touch, or reduced motion)
  useEffect(() => {
    if (paused || prefersReducedMotion()) return;
    const timer = setInterval(nextScene, AUTO_ADVANCE_MS);
    return () => clearInterval(timer);
  }, [paused, nextScene]);

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") nextScene();
      if (e.key === "ArrowLeft") prevScene();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [nextScene, prevScene]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion()) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setParallax({ x: nx, y: ny });
  };

  const sceneWord = t(`scenes.${activeSceneId}.word`);
  const chapter = t(`scenes.${activeSceneId}.chapter`);
  const headline = t(`scenes.${activeSceneId}.headline`);
  const copy = t(`scenes.${activeSceneId}.copy`);

  const specRows = [
    {
      icon: Ruler,
      label: "Size",
      value: activeProduct?.specs.caseSize || activeProduct?.subtitle.split(",")[0] || "41 mm",
    },
    {
      icon: Clock,
      label: "Calibre / Form",
      value: activeProduct?.specs.movement || activeProduct?.worldLabel || "Mechanical",
    },
    {
      icon: Layers,
      label: "Material",
      value: activeProduct?.specs.caseMaterial || activeProduct?.specs.material || "Brushed metal & leather",
    },
    {
      icon: Droplets,
      label: "Ref.",
      value: activeProduct?.reference || "KB-001",
    },
  ];

  return (
    <section
      aria-label="Featured scenes"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        setPaused(false);
        setParallax({ x: 0, y: 0 });
      }}
      onMouseMove={handleMouseMove}
      onTouchStart={(e) => {
        setPaused(true);
        touchStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current !== null) {
          const dx = e.changedTouches[0].clientX - touchStartX.current;
          if (Math.abs(dx) > 45) {
            dx < 0 ? nextScene() : prevScene();
          }
          touchStartX.current = null;
        }
      }}
      className="relative min-h-[100svh] w-full flex flex-col justify-between pt-24 pb-8 overflow-hidden"
      style={{
        backgroundImage: "var(--scene-vignette)",
      }}
    >
      {/* Giant Display Scene Word behind hero composition */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[14%] sm:top-1/2 sm:-translate-y-1/2 flex justify-center overflow-hidden select-none z-0"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSceneId}
            initial={{ opacity: 0, y: 42 }}
            animate={{ opacity: 0.14, y: 0 }}
            exit={{ opacity: 0, y: -42 }}
            transition={{ duration: MOTION.dur.scene, ease: MOTION.ease.out }}
            className="scene-word whitespace-nowrap text-center"
            style={{ color: "var(--scene-fg)" }}
          >
            {sceneWord}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Main 12-column Hero Stage */}
      <div className="relative z-10 mx-auto w-full max-w-stage flex-1 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 px-5 lg:px-12 py-6">
        {/* Left Column: Chapter, Headline, Copy, CTAs */}
        <div className="order-2 lg:order-1 lg:col-span-4 space-y-5 text-center lg:text-start">
          <AnimatePresence mode="wait">
            <motion.div
              key={`copy-${activeSceneId}`}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.55, ease: MOTION.ease.out }}
              className="space-y-4"
            >
              <p
                className="small-caps-label"
                style={{ color: "var(--scene-accent)" }}
              >
                {chapter}
              </p>
              <h1 className="headline-display">{headline}</h1>
              <p
                className="text-sm sm:text-base max-w-md mx-auto lg:mx-0"
                style={{ color: "var(--scene-fg-muted)" }}
              >
                {copy}
              </p>

              {activeProduct && (
                <p className="font-mono text-sm tracking-[0.14em] tabular-nums pt-1">
                  {activeProduct.name} —{" "}
                  {formatPrice(activeProduct.priceUsd, currency, locale)}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-5 pt-3">
                <Link
                  href={
                    activeProduct
                      ? `/${locale}/watch/${activeProduct.slug}`
                      : `/${locale}/collections`
                  }
                  className="inline-flex min-h-[46px] items-center gap-2 px-7 small-caps-label font-medium transition-transform duration-200 hover:-translate-y-0.5"
                  style={{
                    backgroundColor: "var(--scene-fg)",
                    color: "var(--scene-bg)",
                  }}
                >
                  <span>{t("discover")}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </Link>
                <a
                  href={buildWhatsAppUrl(
                    `Hello kbchrono concierge. I am interested in ${
                      activeProduct?.name || activeSceneId
                    } (${activeProduct?.reference || "Hero"}).`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-link small-caps-label py-2"
                >
                  {t("askConcierge")}
                </a>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Center Column: Product on Elliptical Plinth + Floating Parallax Elements */}
        <div className="order-1 lg:order-2 lg:col-span-4 relative flex flex-col items-center justify-center min-h-[300px] sm:min-h-[420px]">
          {/* Floating horological accents (3 parallax depths) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
          >
            <div
              className="absolute top-6 start-8 h-10 w-10 rounded-full border opacity-30 transition-transform duration-300 ease-out"
              style={{
                borderColor: "var(--scene-accent)",
                transform: `translate3d(${parallax.x * -28}px, ${parallax.y * -24}px, 0)`,
              }}
            />
            <div
              className="absolute top-16 end-10 h-2.5 w-2.5 rotate-45 opacity-60 transition-transform duration-300 ease-out"
              style={{
                backgroundColor: "var(--scene-accent)",
                transform: `translate3d(${parallax.x * 36}px, ${parallax.y * -18}px, 0) rotate(45deg)`,
              }}
            />
            <div
              className="absolute bottom-20 start-12 h-1.5 w-12 opacity-35 transition-transform duration-300 ease-out"
              style={{
                backgroundColor: "var(--scene-fg)",
                transform: `translate3d(${parallax.x * 20}px, ${parallax.y * 28}px, 0)`,
              }}
            />
            <div
              className="absolute bottom-24 end-12 h-6 w-6 rounded-full border border-dashed opacity-35 transition-transform duration-300 ease-out"
              style={{
                borderColor: "var(--scene-fg)",
                transform: `translate3d(${parallax.x * -42}px, ${parallax.y * 32}px, 0)`,
              }}
            />
          </div>

          {/* Product Image overlapping scene word */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`prod-${activeSceneId}`}
              initial={{ opacity: 0, scale: 0.92, filter: "blur(6px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.94, filter: "blur(4px)" }}
              transition={{ duration: 0.75, ease: MOTION.ease.out }}
              className="relative z-10 flex items-center justify-center w-60 h-60 sm:w-80 sm:h-80 lg:w-[380px] lg:h-[380px]"
              style={{
                transform: `translate3d(${parallax.x * -14}px, ${parallax.y * -10}px, 0)`,
              }}
              onMouseEnter={() =>
                activeProduct &&
                setCursorState("loupe", activeProduct.coverImage)
              }
              onMouseLeave={() => setCursorState("default")}
            >
              {activeProduct ? (
                <Link
                  href={`/${locale}/watch/${activeProduct.slug}`}
                  className="flex h-full w-full items-center justify-center"
                >
                  <img
                    src={activeProduct.coverImage}
                    alt={activeProduct.name}
                    className="max-h-full max-w-full object-contain drop-shadow-[0_24px_36px_rgba(0,0,0,0.55)]"
                  />
                </Link>
              ) : null}
            </motion.div>
          </AnimatePresence>

          {/* Elliptical Plinth & Contact Shadow */}
          <div className="relative -mt-6 flex flex-col items-center">
            <div className="product-contact-shadow h-5 w-44 sm:w-56 rounded-full" />
            <div
              className="h-7 w-60 sm:w-72 rounded-[100%] border transition-colors duration-700"
              style={{
                backgroundColor: activeTheme.plinthColor,
                borderColor: "var(--scene-hairline)",
                boxShadow: "0 20px 50px rgba(0,0,0,0.45)",
              }}
            />
          </div>
        </div>

        {/* Right Column: 4-Row Horological Spec List (Chips on mobile) */}
        <div className="order-3 lg:col-span-4 flex lg:justify-end">
          <div className="w-full lg:max-w-[280px] grid grid-cols-2 lg:grid-cols-1 gap-3 lg:gap-0">
            {specRows.map((row) => {
              const Icon = row.icon;
              return (
                <div
                  key={row.label}
                  className="flex items-start gap-3 p-3 lg:px-0 lg:py-4 hairline-all lg:border-0 lg:border-b"
                >
                  <Icon
                    className="h-4 w-4 mt-0.5 flex-shrink-0"
                    strokeWidth={1.25}
                    style={{ color: "var(--scene-accent)" }}
                  />
                  <div className="min-w-0">
                    <p
                      className="font-mono text-[10px] tracking-[0.16em] uppercase"
                      style={{ color: "var(--scene-fg-muted)" }}
                    >
                      {row.label}
                    </p>
                    <p className="text-xs sm:text-sm truncate mt-0.5">
                      {row.value}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Bar: Scene Thumbnail Selector + Progress + Pause + Scroll to explore */}
      <div className="relative z-10 mx-auto w-full max-w-stage px-5 lg:px-12 pt-4">
        <div className="hairline-t pt-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div
            className="flex items-center gap-2 sm:gap-3 overflow-x-auto max-w-full pb-1"
            role="tablist"
            aria-label="Scene selector"
          >
            {SCENE_ORDER.map((sid, idx) => {
              const isSelected = idx === activeIdx;
              const prod = heroProducts[sid];
              return (
                <button
                  key={sid}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveIdx(idx)}
                  className={`flex items-center gap-2.5 px-3 py-2 min-h-[44px] hairline-all transition-all duration-300 flex-shrink-0 ${
                    isSelected
                      ? "border-[var(--scene-accent)] opacity-100"
                      : "opacity-55 hover:opacity-90"
                  }`}
                >
                  <span
                    className="h-5 w-5 rounded-full border border-white/25 flex items-center justify-center overflow-hidden"
                    style={{ backgroundColor: SCENES[sid].bg }}
                  >
                    {prod && (
                      <img
                        src={prod.coverImage}
                        alt=""
                        className="h-4 w-4 object-contain"
                      />
                    )}
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.16em] uppercase">
                    {SCENES[sid].chapterNumber} {sid}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="inline-flex min-h-[40px] items-center gap-2 px-3 hairline-all font-mono text-[10px] tracking-[0.16em] uppercase opacity-75 hover:opacity-100"
              aria-label={paused ? t("play") : t("pause")}
            >
              {paused ? (
                <>
                  <Play className="h-3 w-3" /> {t("play")}
                </>
              ) : (
                <>
                  <Pause className="h-3 w-3" /> {t("pause")}
                </>
              )}
            </button>
            <span className="hidden md:inline small-caps-label opacity-55">
              {t("scrollToExplore")}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
