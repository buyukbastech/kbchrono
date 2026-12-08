"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { LayoutGrid, List, Heart } from "lucide-react";
import type { Product, WorldSlug } from "@/lib/commerce/types";
import { SCENE_ORDER, type SceneId } from "@/lib/scenes";
import { useStage } from "@/components/providers/StageProvider";
import { formatPrice } from "@/lib/currency";
import { CursorRevealList } from "@/components/stage/CursorRevealList";
import { prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(Flip);

const PAGE_STEP = 24;

export function CollectionsClient({
  products,
  initialWorld = "all",
  initialScene = "all",
}: {
  products: Product[];
  initialWorld?: WorldSlug | "all";
  initialScene?: SceneId | "all";
}) {
  const t = useTranslations("catalog");
  const locale = useLocale();
  const { currency, addToBag, openQuickView, setCursorState, wishlist, toggleWishlist } =
    useStage();

  const [world, setWorld] = useState<string>(initialWorld);
  const [sceneFilter, setSceneFilter] = useState<string>(initialScene);
  const [priceTier, setPriceTier] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [visibleCount, setVisibleCount] = useState(PAGE_STEP);
  const gridRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (world !== "all" && p.world !== world) return false;
      if (sceneFilter !== "all" && p.scene !== sceneFilter) return false;
      if (priceTier === "under-2500" && (p.priceUsd || 0) >= 2500) return false;
      if (
        priceTier === "2500-5000" &&
        ((p.priceUsd || 0) < 2500 || (p.priceUsd || 0) > 5000)
      )
        return false;
      if (priceTier === "over-5000" && (p.priceUsd || 0) <= 5000) return false;
      return true;
    });
  }, [products, world, sceneFilter, priceTier]);

  const shown = filtered.slice(0, visibleCount);

  const animateFilterChange = (updater: () => void) => {
    if (prefersReducedMotion() || !gridRef.current || viewMode !== "grid") {
      updater();
      return;
    }
    const cards = gridRef.current.querySelectorAll(".flip-card");
    const state = Flip.getState(cards);
    updater();
    requestAnimationFrame(() => {
      Flip.from(state, {
        duration: 0.48,
        ease: "power3.out",
        stagger: 0.02,
        scale: true,
        absolute: false,
      });
    });
  };

  return (
    <div className="pt-28 pb-28">
      {/* Page Opener */}
      <section className="relative py-12 lg:py-20 overflow-hidden">
        <div className="mx-auto max-w-stage px-5 lg:px-12 text-center space-y-4">
          <p className="small-caps-label" style={{ color: "var(--scene-accent)" }}>
            kbchrono · {filtered.length} {t("pieces")}
          </p>
          <h1 className="scene-word">COLLECTIONS</h1>
        </div>
      </section>

      {/* Sticky Filter Bar */}
      <div
        className="sticky top-20 z-30 hairline-t hairline-b backdrop-blur-md"
        style={{
          backgroundColor: "color-mix(in srgb, var(--scene-bg) 88%, transparent)",
        }}
      >
        <div className="mx-auto max-w-stage px-5 lg:px-12 py-3 flex flex-wrap items-center justify-between gap-4">
          {/* Chips */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ["all", t("all")],
                ["collections", "Timepieces"],
                ["rare-bags", "Rare Bags"],
                ["jewellery", "Jewellery"],
                ["old-money", "Old Money"],
                ["personalization", "Personalization"],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() =>
                  animateFilterChange(() => {
                    setWorld(val);
                    setVisibleCount(PAGE_STEP);
                  })
                }
                className={`rounded-pill min-h-[36px] px-3.5 font-mono text-[10px] tracking-[0.14em] uppercase hairline-all transition-colors ${
                  world === val
                    ? "border-[var(--scene-accent)] opacity-100"
                    : "opacity-55 hover:opacity-95"
                }`}
              >
                {label}
              </button>
            ))}

            {/* Tone filter */}
            <select
              aria-label={t("scene")}
              value={sceneFilter}
              onChange={(e) =>
                animateFilterChange(() => {
                  setSceneFilter(e.target.value);
                  setVisibleCount(PAGE_STEP);
                })
              }
              className="rounded-pill h-9 bg-transparent px-3 font-mono text-[10px] tracking-[0.14em] uppercase hairline-all cursor-pointer"
              style={{ color: "var(--scene-fg)" }}
            >
              <option value="all" className="bg-[#0B0B0C] text-[#F3EFE7]">
                {t("scene")}: {t("all")}
              </option>
              {SCENE_ORDER.map((s) => (
                <option key={s} value={s} className="bg-[#0B0B0C] text-[#F3EFE7]">
                  {s}
                </option>
              ))}
            </select>

            {/* Price filter */}
            <select
              aria-label={t("price")}
              value={priceTier}
              onChange={(e) =>
                animateFilterChange(() => {
                  setPriceTier(e.target.value);
                  setVisibleCount(PAGE_STEP);
                })
              }
              className="rounded-pill h-9 bg-transparent px-3 font-mono text-[10px] tracking-[0.14em] uppercase hairline-all cursor-pointer"
              style={{ color: "var(--scene-fg)" }}
            >
              <option value="all" className="bg-[#0B0B0C] text-[#F3EFE7]">
                {t("price")}: {t("all")}
              </option>
              <option value="under-2500" className="bg-[#0B0B0C] text-[#F3EFE7]">
                &lt; $2,500
              </option>
              <option value="2500-5000" className="bg-[#0B0B0C] text-[#F3EFE7]">
                $2,500 – $5,000
              </option>
              <option value="over-5000" className="bg-[#0B0B0C] text-[#F3EFE7]">
                &gt; $5,000
              </option>
            </select>

            {(world !== "all" || sceneFilter !== "all" || priceTier !== "all") && (
              <button
                type="button"
                onClick={() =>
                  animateFilterChange(() => {
                    setWorld("all");
                    setSceneFilter("all");
                    setPriceTier("all");
                    setVisibleCount(PAGE_STEP);
                  })
                }
                className="font-mono text-[10px] tracking-[0.16em] uppercase underline underline-offset-4 opacity-75 hover:opacity-100 px-2"
              >
                {t("reset")}
              </button>
            )}
          </div>

          {/* Grid / List toggle */}
          <div className="flex items-center gap-1 hairline-all p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label={t("gridView")}
              className={`flex h-9 w-9 items-center justify-center transition-opacity ${
                viewMode === "grid" ? "opacity-100 bg-[var(--scene-surface)]" : "opacity-45"
              }`}
            >
              <LayoutGrid className="h-4 w-4" strokeWidth={1.25} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label={t("listView")}
              className={`flex h-9 w-9 items-center justify-center transition-opacity ${
                viewMode === "list" ? "opacity-100 bg-[var(--scene-surface)]" : "opacity-45"
              }`}
            >
              <List className="h-4 w-4" strokeWidth={1.25} />
            </button>
          </div>
        </div>
      </div>

      {/* Catalog Content */}
      <div className="mx-auto max-w-stage px-5 lg:px-12 pt-12">
        {shown.length === 0 ? (
          <div className="py-24 text-center space-y-4 hairline-all">
            <p className="text-sm opacity-70">{t("noResults")}</p>
            <button
              type="button"
              onClick={() => {
                setWorld("all");
                setSceneFilter("all");
                setPriceTier("all");
              }}
              className="small-caps-label px-6 py-3 hairline-all hover:border-[var(--scene-accent)]"
            >
              {t("reset")}
            </button>
          </div>
        ) : viewMode === "list" ? (
          <CursorRevealList products={shown} />
        ) : (
          <div
            ref={gridRef}
            className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6"
          >
            {shown.map((item) => {
              const secondImg = item.galleryImages[0];
              const isSaved = wishlist.includes(item.id);
              return (
                <article
                  key={item.id}
                  className="flip-card group relative flex flex-col hairline-all bg-[var(--scene-surface)] transition-colors hover:border-[var(--scene-accent)]"
                >
                  {/* Save button */}
                  <button
                    type="button"
                    onClick={() => toggleWishlist(item.id)}
                    aria-label="Save piece"
                    className="absolute top-3 end-3 z-20 flex h-9 w-9 items-center justify-center opacity-70 hover:opacity-100"
                  >
                    <Heart
                      className="h-4 w-4"
                      strokeWidth={1.25}
                      fill={isSaved ? "var(--scene-accent)" : "none"}
                      style={{ color: isSaved ? "var(--scene-accent)" : "currentColor" }}
                    />
                  </button>

                  {/* Image stage with hover second-angle swap */}
                  <Link
                    href={`/${locale}/watch/${item.slug}`}
                    onMouseEnter={() => setCursorState("view")}
                    onMouseLeave={() => setCursorState("default")}
                    className="relative aspect-[4/5] w-full overflow-hidden flex items-center justify-center p-6"
                  >
                    <img
                      src={item.coverImage}
                      alt={item.name}
                      loading="lazy"
                      className={`max-h-full max-w-full object-contain transition-all duration-500 ${
                        secondImg ? "group-hover:opacity-0 group-hover:scale-95" : "group-hover:scale-105"
                      }`}
                    />
                    {secondImg && (
                      <img
                        src={secondImg}
                        alt={`${item.name} alternate view`}
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                      />
                    )}
                    <div className="product-contact-shadow absolute bottom-4 h-3 w-1/2 rounded-full group-hover:opacity-0 transition-opacity" />
                  </Link>

                  {/* Slide-up Quick Add / Quick View bar */}
                  <div className="grid grid-cols-2 hairline-t opacity-95 lg:opacity-0 lg:translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                    <button
                      type="button"
                      onClick={() => addToBag(item)}
                      className="min-h-[40px] font-mono text-[10px] tracking-[0.14em] uppercase border-e hover:bg-[var(--scene-fg)] hover:text-[var(--scene-bg)] transition-colors"
                    >
                      {t("quickAdd")}
                    </button>
                    <button
                      type="button"
                      onClick={() => openQuickView(item)}
                      className="min-h-[40px] font-mono text-[10px] tracking-[0.14em] uppercase hover:bg-[var(--scene-fg)] hover:text-[var(--scene-bg)] transition-colors"
                    >
                      {t("quickView")}
                    </button>
                  </div>

                  {/* Card Footer */}
                  <Link
                    href={`/${locale}/watch/${item.slug}`}
                    className="p-4 hairline-t space-y-1"
                  >
                    <p className="font-mono text-[10px] tracking-[0.16em] opacity-55">
                      {item.reference} · {item.scene}
                    </p>
                    <h2 className="font-display text-base sm:text-lg truncate">
                      {item.name}
                    </h2>
                    <p className="text-[11px] opacity-60 truncate">
                      {item.subtitle}
                    </p>
                    <p
                      className="font-mono text-xs sm:text-sm pt-1 tabular-nums"
                      style={{ color: "var(--scene-accent)" }}
                    >
                      {formatPrice(item.priceUsd, currency, locale)}
                    </p>
                  </Link>
                </article>
              );
            })}
          </div>
        )}

        {/* Load more with mono counter */}
        {visibleCount < filtered.length && (
          <div className="mt-16 flex flex-col items-center gap-4">
            <p className="font-mono text-xs tracking-[0.2em] uppercase opacity-60 tabular-nums">
              {String(shown.length).padStart(2, "0")} / {filtered.length}
            </p>
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + PAGE_STEP)}
              className="min-h-[48px] px-10 hairline-all small-caps-label hover:border-[var(--scene-accent)] transition-colors"
            >
              {t("loadMore")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
