"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { ChevronDown, LayoutGrid, List, Heart, X } from "lucide-react";
import type { Product, ProductFilterMeta, WorldSlug } from "@/lib/commerce/types";
import type { SceneId } from "@/lib/scenes";
import { useStage } from "@/components/providers/StageProvider";
import { formatPrice } from "@/lib/currency";
import { CursorRevealList } from "@/components/stage/CursorRevealList";
import { prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(Flip);

const PAGE_STEP = 24;

type FilterKey = keyof ProductFilterMeta;
type FilterState = Record<FilterKey, string>;

const FILTER_KEYS: FilterKey[] = [
  "collection",
  "model",
  "concept",
  "gender",
  "type",
  "material",
  "color",
];

const FILTER_DEFAULTS: FilterState = {
  collection: "All",
  model: "All",
  concept: "All",
  gender: "All",
  type: "All",
  material: "All",
  color: "All",
};

export function CollectionsClient({
  products,
  initialWorld = "collections",
}: {
  products: Product[];
  initialWorld?: WorldSlug | "all";
  initialScene?: SceneId | "all";
}) {
  const t = useTranslations("catalog");
  const locale = useLocale();
  const { currency, addToBag, openQuickView, setCursorState, wishlist, toggleWishlist } =
    useStage();

  const [filters, setFilters] = useState<FilterState>(FILTER_DEFAULTS);
  const [openKey, setOpenKey] = useState<FilterKey | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [visibleCount, setVisibleCount] = useState(PAGE_STEP);
  const gridRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  const isTr = locale === "tr";
  const isAr = locale === "ar";

  const getFilterLabel = useCallback(
    (key: FilterKey) => {
      if (key === "collection")
        return isTr ? "KOLEKSİYON" : isAr ? "المجموعة" : "COLLECTION";
      if (key === "model") return isTr ? "MODEL" : isAr ? "الموديل" : "MODEL";
      if (key === "concept")
        return isTr ? "KONSEPT" : isAr ? "المفهوم" : "CONCEPT";
      if (key === "gender")
        return isTr ? "CİNSİYET" : isAr ? "الجنس" : "GENDER";
      if (key === "type") return isTr ? "TÜR" : isAr ? "النوع" : "TYPE";
      if (key === "material")
        return isTr ? "MATERYAL" : isAr ? "المادة" : "MATERIAL";
      return isTr ? "RENK" : isAr ? "اللون" : "COLOR";
    },
    [isTr, isAr]
  );

  const formatOption = useCallback(
    (key: FilterKey, opt: string) => {
      if (opt.toLowerCase() === "all") {
        return isTr ? "Tümü" : isAr ? "الكل" : "All";
      }
      if (key === "gender") {
        const o = opt.toLowerCase().trim();
        if (o === "erkek" || o === "men" || o === "man")
          return isTr ? "Erkek" : isAr ? "رجال" : "Men";
        if (o === "kadın" || o === "women" || o === "woman")
          return isTr ? "Kadın" : isAr ? "نساء" : "Women";
        if (o === "unisex")
          return isTr ? "Unisex" : isAr ? "للجنسين" : "Unisex";
      }
      return opt;
    },
    [isTr, isAr]
  );

  // Close dropdown on outside click or Escape
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenKey(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenKey(null);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  // Build dynamic dropdown options from loaded watches
  const dynamicOptions = useMemo(() => {
    const opts: Record<FilterKey, string[]> = {
      collection: ["All"],
      model: ["All"],
      concept: ["All"],
      gender: ["All"],
      type: ["All"],
      material: ["All"],
      color: ["All"],
    };

    products.forEach((p) => {
      FILTER_KEYS.forEach((key) => {
        const val = String(p.filterMeta?.[key] || "").trim();
        if (
          val &&
          !opts[key].some((o) => o.toLowerCase() === val.toLowerCase())
        ) {
          opts[key].push(val);
        }
      });
    });

    return opts;
  }, [products]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (initialWorld !== "all" && p.world !== initialWorld) return false;

      const hay = [
        p.rawName,
        p.brand,
        p.name,
        p.subtitle,
        p.filterMeta.collection,
        p.filterMeta.model,
      ]
        .join(" ")
        .toLowerCase();

      if (
        filters.collection !== "All" &&
        p.filterMeta.collection.toLowerCase().trim() !==
          filters.collection.toLowerCase().trim()
      ) {
        return false;
      }

      if (filters.model !== "All") {
        const sel = filters.model.toLowerCase().trim();
        if (
          p.filterMeta.model.toLowerCase().trim() !== sel &&
          !hay.includes(sel)
        ) {
          return false;
        }
      }

      if (filters.concept !== "All") {
        const sel = filters.concept.toLowerCase().trim();
        if (
          p.filterMeta.concept.toLowerCase().trim() !== sel &&
          !hay.includes(sel)
        ) {
          return false;
        }
      }

      if (filters.gender !== "All") {
        const val = filters.gender.toLowerCase().trim();
        const wVal = p.filterMeta.gender.toLowerCase().trim();
        const isMen = val === "erkek" || val === "men" || val === "man";
        const isWomen = val === "kadın" || val === "women" || val === "woman";
        const wMen = wVal === "erkek" || wVal === "men" || wVal === "man";
        const wWomen = wVal === "kadın" || wVal === "women" || wVal === "woman";
        if (isMen && !wMen) return false;
        if (isWomen && !wWomen) return false;
        if (!isMen && !isWomen && wVal !== val && !hay.includes(val)) return false;
      }

      if (filters.type !== "All") {
        const sel = filters.type.toLowerCase().trim();
        if (
          p.filterMeta.type.toLowerCase().trim() !== sel &&
          !hay.includes(sel)
        ) {
          return false;
        }
      }

      if (filters.material !== "All") {
        const sel = filters.material.toLowerCase().trim();
        if (
          p.filterMeta.material.toLowerCase().trim() !== sel &&
          !hay.includes(sel)
        ) {
          return false;
        }
      }

      if (filters.color !== "All") {
        const sel = filters.color.toLowerCase().trim();
        if (
          p.filterMeta.color.toLowerCase().trim() !== sel &&
          !hay.includes(sel)
        ) {
          return false;
        }
      }

      return true;
    });
  }, [products, initialWorld, filters]);

  const activeCount = Object.values(filters).filter((v) => v !== "All").length;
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
        duration: 0.45,
        ease: "power3.out",
        stagger: 0.015,
        scale: true,
        absolute: false,
      });
    });
  };

  const handleSelect = (key: FilterKey, value: string) => {
    animateFilterChange(() => {
      setFilters((prev) => ({ ...prev, [key]: value }));
      setVisibleCount(PAGE_STEP);
    });
    setOpenKey(null);
  };

  const resetAll = () => {
    animateFilterChange(() => {
      setFilters(FILTER_DEFAULTS);
      setVisibleCount(PAGE_STEP);
    });
    setOpenKey(null);
  };

  return (
    <div className="pt-28 pb-28">
      {/* Page Opener */}
      <section className="relative py-10 lg:py-16 overflow-hidden">
        <div className="mx-auto max-w-stage px-5 lg:px-12 text-center space-y-3">
          <p className="small-caps-label" style={{ color: "var(--scene-accent)" }}>
            kbchrono · {filtered.length} {t("pieces")}
          </p>
          <h1
            className="font-display uppercase tracking-[-0.02em] leading-[0.92] font-normal"
            style={{ fontSize: "clamp(42px, 9.5vw, 148px)" }}
          >
            COLLECTIONS
          </h1>
        </div>
      </section>

      {/* Sticky 7-Facet Luxury Dropdown Filter Bar (COLLECTION · MODEL · CONCEPT · GENDER · TYPE · MATERIAL · COLOR) */}
      <div
        ref={barRef}
        className="sticky top-20 z-30 hairline-t hairline-b backdrop-blur-md"
        style={{
          backgroundColor: "color-mix(in srgb, var(--scene-bg) 92%, transparent)",
        }}
      >
        <div className="mx-auto max-w-stage px-4 sm:px-6 lg:px-12 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-x-5 gap-y-2 flex-1 overflow-x-auto sm:overflow-visible sm:flex-wrap no-scrollbar py-0.5">
            {FILTER_KEYS.map((key) => {
              const opts = dynamicOptions[key];
              if (opts.length <= 1) return null;
              const isOpen = openKey === key;
              const isActive = filters[key] !== "All";

              return (
                <div key={key} className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenKey(isOpen ? null : key)}
                    className="flex items-center gap-1.5 py-1.5 cursor-pointer whitespace-nowrap transition-opacity"
                  >
                    <span
                      className="font-mono text-[10px] tracking-[0.26em] uppercase"
                      style={{
                        color: isActive ? "var(--scene-accent)" : "var(--scene-fg)",
                        opacity: isActive ? 1 : 0.72,
                      }}
                    >
                      {getFilterLabel(key)}
                    </span>
                    <ChevronDown
                      className={`h-3 w-3 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                      strokeWidth={1.5}
                      style={{
                        color: isActive ? "var(--scene-accent)" : "var(--scene-fg)",
                        opacity: isActive ? 1 : 0.45,
                      }}
                    />
                    <span
                      className="font-mono text-[10px] tracking-[0.12em]"
                      style={{
                        color: isActive ? "var(--scene-accent)" : "var(--scene-fg)",
                        opacity: isActive ? 1 : 0.45,
                      }}
                    >
                      {formatOption(key, filters[key])}
                    </span>
                  </button>

                  {isOpen && (
                    <div
                      className="fixed sm:absolute inset-x-4 bottom-4 sm:inset-x-auto sm:bottom-auto sm:top-full sm:start-0 sm:mt-2 sm:min-w-[210px] max-h-[55vh] sm:max-h-72 overflow-y-auto z-50 hairline-all shadow-2xl"
                      style={{
                        backgroundColor: "var(--scene-bg)",
                        color: "var(--scene-fg)",
                      }}
                    >
                      {opts.map((opt) => {
                        const sel = opt === filters[key];
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => handleSelect(key, opt)}
                            className="flex w-full items-center justify-between px-4 py-2.5 text-start font-mono text-[10px] tracking-[0.15em] uppercase hairline-b transition-colors hover:bg-[var(--scene-surface)] cursor-pointer"
                            style={{
                              color: sel ? "var(--scene-accent)" : "var(--scene-fg)",
                              opacity: sel ? 1 : 0.72,
                            }}
                          >
                            <span>{formatOption(key, opt)}</span>
                            {sel && (
                              <span
                                className="h-1.5 w-1.5 rounded-full"
                                style={{ backgroundColor: "var(--scene-accent)" }}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}

            {activeCount > 0 && (
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex items-center gap-1 py-1.5 font-mono text-[10px] tracking-[0.22em] uppercase cursor-pointer hover:opacity-80"
                style={{ color: "var(--scene-accent)" }}
              >
                <X className="h-3 w-3" />
                <span>{t("reset")}</span>
              </button>
            )}
          </div>

          {/* Grid / List toggle */}
          <div className="flex items-center gap-1 hairline-all p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label={t("gridView")}
              className={`flex h-8 w-8 items-center justify-center transition-opacity cursor-pointer ${
                viewMode === "grid" ? "opacity-100 bg-[var(--scene-surface)]" : "opacity-45"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" strokeWidth={1.25} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label={t("listView")}
              className={`flex h-8 w-8 items-center justify-center transition-opacity cursor-pointer ${
                viewMode === "list" ? "opacity-100 bg-[var(--scene-surface)]" : "opacity-45"
              }`}
            >
              <List className="h-3.5 w-3.5" strokeWidth={1.25} />
            </button>
          </div>
        </div>
      </div>

      {/* Catalog Content */}
      <div className="mx-auto max-w-stage px-3 sm:px-6 lg:px-12 pt-8 sm:pt-12">
        {shown.length === 0 ? (
          <div className="py-24 text-center space-y-4 hairline-all">
            <p className="text-sm opacity-70">{t("noResults")}</p>
            <button
              type="button"
              onClick={resetAll}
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
            className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6"
          >
            {shown.map((item) => {
              const secondImg = item.galleryImages[0];
              const isSaved = wishlist.includes(item.id);
              return (
                <article
                  key={item.id}
                  className="flip-card group relative flex flex-col hairline-all bg-[var(--scene-surface)] transition-colors hover:border-[var(--scene-accent)]"
                >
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

                  <Link
                    href={`/${locale}/watch/${item.slug}`}
                    onMouseEnter={() => setCursorState("view")}
                    onMouseLeave={() => setCursorState("default")}
                    className="relative aspect-[4/5] w-full overflow-hidden flex items-center justify-center p-3 sm:p-6"
                  >
                    <img
                      src={item.coverImage}
                      alt={item.rawName || item.name}
                      loading="lazy"
                      className={`max-h-full max-w-full object-contain transition-all duration-500 ${
                        secondImg ? "group-hover:opacity-0 group-hover:scale-95" : "group-hover:scale-105"
                      }`}
                    />
                    {secondImg && (
                      <img
                        src={secondImg}
                        alt={`${item.rawName || item.name} alternate view`}
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                      />
                    )}
                    <div className="product-contact-shadow absolute bottom-4 h-3 w-1/2 rounded-full group-hover:opacity-0 transition-opacity" />
                  </Link>

                  <div className="grid grid-cols-2 hairline-t opacity-95 lg:opacity-0 lg:translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                    <button
                      type="button"
                      onClick={() => addToBag(item)}
                      className="min-h-[40px] font-mono text-[10px] tracking-[0.14em] uppercase border-e hover:bg-[var(--scene-fg)] hover:text-[var(--scene-bg)] transition-colors cursor-pointer"
                    >
                      {t("quickAdd")}
                    </button>
                    <button
                      type="button"
                      onClick={() => openQuickView(item)}
                      className="min-h-[40px] font-mono text-[10px] tracking-[0.14em] uppercase hover:bg-[var(--scene-fg)] hover:text-[var(--scene-bg)] transition-colors cursor-pointer"
                    >
                      {t("quickView")}
                    </button>
                  </div>

                  <Link
                    href={`/${locale}/watch/${item.slug}`}
                    className="p-3 sm:p-4 hairline-t space-y-1"
                  >
                    <p
                      className="font-mono text-[9px] sm:text-[10px] tracking-[0.14em] sm:tracking-[0.18em] uppercase truncate"
                      style={{ color: "var(--scene-accent)" }}
                    >
                      {item.brand}
                    </p>
                    <h2 className="font-display text-sm sm:text-lg truncate">
                      {item.rawName || item.name}
                    </h2>
                    <p className="hidden sm:block text-[11px] opacity-60 truncate">
                      {item.subtitle}
                    </p>
                    <p className="font-mono text-xs sm:text-sm pt-0.5 sm:pt-1 tabular-nums">
                      {formatPrice(item.priceUsd, currency, locale)}
                    </p>
                  </Link>
                </article>
              );
            })}
          </div>
        )}

        {visibleCount < filtered.length && (
          <div className="mt-16 flex flex-col items-center gap-4">
            <p className="font-mono text-xs tracking-[0.2em] uppercase opacity-60 tabular-nums">
              {String(shown.length).padStart(2, "0")} / {filtered.length}
            </p>
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + PAGE_STEP)}
              className="min-h-[48px] px-10 hairline-all small-caps-label hover:border-[var(--scene-accent)] transition-colors cursor-pointer"
            >
              {t("loadMore")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
