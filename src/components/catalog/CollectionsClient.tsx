"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, LayoutGrid, List, Heart, X } from "lucide-react";
import type { Product, ProductFilterMeta, WorldSlug } from "@/lib/commerce/types";
import type { SceneId } from "@/lib/scenes";
import { useStage } from "@/components/providers/StageProvider";
import { formatPrice } from "@/lib/currency";
import { HangerRail } from "@/components/stage/HangerRail";
import { SmartProductImage } from "@/components/ui/SmartProductImage";
import { localizeProduct, localizeTerm } from "@/lib/commerce/localize";
import { PAGE_SIZE, Pagination } from "@/components/catalog/Pagination";

function normToken(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function compactToken(s: string): string {
  return normToken(s).replace(/[^a-z0-9]+/g, "");
}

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
  const tNav = useTranslations("nav");
  const tRare = useTranslations("rareBagsPage");
  const locale = useLocale();
  const { currency, addToBag, openQuickView, setCursorState, wishlist, toggleWishlist } =
    useStage();

  const [filters, setFilters] = useState<FilterState>(FILTER_DEFAULTS);
  const [openKey, setOpenKey] = useState<FilterKey | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [page, setPage] = useState(1);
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
      if (key === "collection" || key === "model") return opt;
      return localizeTerm(opt, locale);
    },
    [isTr, isAr, locale]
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

  // Build dynamic cascading dropdown options so MODEL always matches the active COLLECTION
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

    const activeColNorm =
      filters.collection !== "All" ? normToken(filters.collection) : "";

    products.forEach((p) => {
      const colVal = String(p.filterMeta?.collection || p.brand || "").trim();
      if (
        colVal &&
        !opts.collection.some((o) => normToken(o) === normToken(colVal))
      ) {
        opts.collection.push(colVal);
      }

      // Cascade non-collection facets to the selected collection if one is active
      if (activeColNorm && normToken(colVal) !== activeColNorm) return;

      (["model", "concept", "gender", "type", "material", "color"] as FilterKey[]).forEach(
        (key) => {
          const val = String(p.filterMeta?.[key] || "").trim();
          if (val && !opts[key].some((o) => normToken(o) === normToken(val))) {
            opts[key].push(val);
          }
        }
      );
    });

    return opts;
  }, [products, filters.collection]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (initialWorld !== "all" && p.world !== initialWorld) return false;

      const rawHay = [
        p.rawName,
        p.brand,
        p.name,
        p.subtitle,
        p.filterMeta.collection,
        p.filterMeta.model,
        p.filterMeta.concept,
        p.filterMeta.type,
        p.filterMeta.material,
        p.filterMeta.color,
      ]
        .filter(Boolean)
        .join(" ");
      const hay = normToken(rawHay);
      const hayCompact = compactToken(rawHay);

      if (filters.collection !== "All") {
        const colVal = normToken(p.filterMeta.collection || p.brand || "");
        const sel = normToken(filters.collection);
        if (colVal !== sel && !hay.includes(sel)) {
          return false;
        }
      }

      if (filters.model !== "All") {
        const sel = normToken(filters.model);
        const selCompact = compactToken(filters.model);
        const pModel = normToken(p.filterMeta.model || "");
        const pModelCompact = compactToken(p.filterMeta.model || "");
        if (
          pModel !== sel &&
          pModelCompact !== selCompact &&
          !hay.includes(sel) &&
          !(selCompact && hayCompact.includes(selCompact))
        ) {
          return false;
        }
      }

      if (filters.concept !== "All") {
        const sel = normToken(filters.concept);
        if (normToken(p.filterMeta.concept || "") !== sel && !hay.includes(sel)) {
          return false;
        }
      }

      if (filters.gender !== "All") {
        const val = normToken(filters.gender);
        const wVal = normToken(p.filterMeta.gender || "");
        const isMen = val === "erkek" || val === "men" || val === "man";
        const isWomen = val === "kadin" || val === "women" || val === "woman";
        const wMen = wVal === "erkek" || wVal === "men" || wVal === "man";
        const wWomen = wVal === "kadin" || wVal === "women" || wVal === "woman";
        if (isMen && !wMen) return false;
        if (isWomen && !wWomen) return false;
        if (!isMen && !isWomen && wVal !== val && !hay.includes(val)) return false;
      }

      if (filters.type !== "All") {
        const sel = normToken(filters.type);
        if (normToken(p.filterMeta.type || "") !== sel && !hay.includes(sel)) {
          return false;
        }
      }

      if (filters.material !== "All") {
        const sel = normToken(filters.material);
        if (normToken(p.filterMeta.material || "") !== sel && !hay.includes(sel)) {
          return false;
        }
      }

      if (filters.color !== "All") {
        const sel = normToken(filters.color);
        if (normToken(p.filterMeta.color || "") !== sel && !hay.includes(sel)) {
          return false;
        }
      }

      return true;
    });
  }, [products, initialWorld, filters]);

  const activeCount = Object.values(filters).filter((v) => v !== "All").length;
  const shown = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSelect = (key: FilterKey, value: string) => {
    setFilters((prev) => {
      if (key === "collection" && value !== prev.collection) {
        return { ...FILTER_DEFAULTS, collection: value };
      }
      return { ...prev, [key]: value };
    });
    setPage(1);
    setOpenKey(null);
  };

  const resetAll = () => {
    setFilters(FILTER_DEFAULTS);
    setPage(1);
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
            {tNav("collections")}
          </h1>
        </div>
      </section>

      {/* 7-Facet Luxury Dropdown Filter Bar (scrolls naturally with the page) */}
      <div
        ref={barRef}
        className="relative z-30 hairline-t hairline-b"
        style={{
          backgroundColor: "var(--scene-bg)",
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
              aria-label={tRare("railView")}
              title={tRare("railView")}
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
          <div className="-mx-3 sm:-mx-6 lg:-mx-12">
            <HangerRail
              products={filtered}
              compact
              eyebrow={`kbchrono · ${filtered.length} ${t("pieces")}`}
              headline={tNav("collections")}
            />
          </div>
        ) : (
          <div
            ref={gridRef}
            className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6"
          >
            {shown.map((item) => {
              const isSaved = wishlist.includes(item.id);
              return (
                <article
                  key={item.id}
                  className="flip-card group relative flex flex-col hairline-all bg-[var(--scene-surface)] transition-colors hover:border-[var(--scene-accent)]"
                >
                  <button
                    type="button"
                    onClick={() => toggleWishlist(item.id)}
                    aria-label={t("savePiece")}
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
                    <SmartProductImage
                      src={item.coverImage}
                      alt={item.rawName || item.name}
                      loading="lazy"
                      className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-105"
                    />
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
                      {localizeProduct(item, locale).brand}
                    </p>
                    <h2 className="font-display text-sm sm:text-lg truncate">
                      {item.rawName || item.name}
                    </h2>
                    <p className="hidden sm:block text-[11px] opacity-60 truncate">
                      {localizeProduct(item, locale).subtitle}
                    </p>
                    <p className="font-mono text-xs sm:text-sm pt-0.5 sm:pt-1 tabular-nums">
                      {formatPrice(item.priceUsd, currency, locale)}
                    </p>
                    {item.colorVariations && item.colorVariations.length > 1 && (
                      <div className="flex items-center gap-1.5 pt-1.5">
                        {item.colorVariations.slice(0, 5).map((cv) => (
                          <span
                            key={cv.id}
                            title={cv.colorLabel}
                            className="h-2.5 w-2.5 rounded-full border border-current/30"
                            style={{ backgroundColor: cv.colorHex }}
                          />
                        ))}
                        {item.colorVariations.length > 5 && (
                          <span className="font-mono text-[9px] opacity-60">
                            +{item.colorVariations.length - 5}
                          </span>
                        )}
                      </div>
                    )}
                  </Link>
                </article>
              );
            })}
          </div>
        )}

        {viewMode === "grid" && (
          <Pagination
            currentPage={page}
            totalItems={filtered.length}
            onPageChange={setPage}
          />
        )}
      </div>
    </div>
  );
}
