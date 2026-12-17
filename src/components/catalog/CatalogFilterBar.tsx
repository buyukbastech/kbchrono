"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ChevronDown, LayoutGrid, List, X } from "lucide-react";
import type { Product } from "@/lib/commerce/types";
import { localizeTerm } from "@/lib/commerce/localize";

export type WorldFilterKey =
  | "brand"
  | "model"
  | "concept"
  | "gender"
  | "type"
  | "material"
  | "color";

export type WorldFilterState = Record<WorldFilterKey, string>;

export const WORLD_FILTER_DEFAULTS: WorldFilterState = {
  brand: "All",
  model: "All",
  concept: "All",
  gender: "All",
  type: "All",
  material: "All",
  color: "All",
};

const KNOWN_BRANDS = [
  "Hermès",
  "Hermes",
  "Loro Piana",
  "Zegna",
  "Brunello Cucinelli",
  "Louis Vuitton",
  "Chanel",
  "Dior",
  "Goyard",
  "Bottega Veneta",
  "Gucci",
  "Prada",
  "Fendi",
  "Celine",
  "Cartier",
  "Van Cleef & Arpels",
  "Bvlgari",
  "Tiffany & Co.",
  "Chopard",
  "Rolex",
  "Patek Philippe",
  "Audemars Piguet",
  "Richard Mille",
  "Vacheron Constantin",
  "Whoop",
];

const KNOWN_MATERIALS = [
  "Alligator",
  "Crocodile",
  "Ostrich",
  "Epsom Leather",
  "Togo Leather",
  "Calfskin",
  "Suede",
  "Leather",
  "Cashmere",
  "Rose Gold",
  "White Gold",
  "Yellow Gold",
  "Gold",
  "Platinum",
  "Titanium",
  "Stainless Steel",
  "Steel",
  "Ceramic",
  "Carbon",
  "Diamond",
  "Mother of Pearl",
  "Silver",
  "Rubber",
];

const KNOWN_COLORS = [
  "Black",
  "White",
  "Green",
  "Blue",
  "Navy",
  "Red",
  "Burgundy",
  "Brown",
  "Cognac",
  "Etoupe",
  "Gold",
  "Silver",
  "Grey",
  "Beige",
  "Camel",
  "Sand",
  "Pink",
  "Yellow",
  "Orange",
  "Purple",
  "Ivory",
  "Pearl",
];

const GENERIC_WORLDS = new Set([
  "rare bags",
  "bags",
  "jewellery",
  "jewelry",
  "personalization",
  "old money",
  "timepieces",
]);

function inferFacet(p: Product, key: WorldFilterKey): string {
  const name = p.rawName || p.name || "";
  const lower = name.toLowerCase();

  if (key === "brand") {
    const col = String(p.filterMeta?.collection || "").trim();
    if (col && !GENERIC_WORLDS.has(col.toLowerCase())) {
      return col.toLowerCase() === "hermes" ? "Hermès" : col;
    }
    for (const b of KNOWN_BRANDS) {
      if (lower.includes(b.toLowerCase())) {
        return b === "Hermes" ? "Hermès" : b;
      }
    }
    return "";
  }

  if (key === "model") {
    return String(p.filterMeta?.model || "").trim();
  }
  if (key === "concept") {
    return String(p.filterMeta?.concept || "").trim();
  }
  if (key === "gender") {
    return String(p.filterMeta?.gender || "").trim();
  }
  if (key === "type") {
    return String(p.filterMeta?.type || "").trim();
  }
  if (key === "material") {
    const m = String(p.filterMeta?.material || p.specs?.caseMaterial || "").trim();
    if (m) return m;
    for (const mat of KNOWN_MATERIALS) {
      if (lower.includes(mat.toLowerCase())) return mat;
    }
    return "";
  }
  if (key === "color") {
    const c = String(p.filterMeta?.color || p.specs?.color || "").trim();
    if (c) return c;
    for (const col of KNOWN_COLORS) {
      if (lower.includes(col.toLowerCase())) return col;
    }
    return "";
  }
  return "";
}

export function filterWorldProducts(
  products: Product[],
  filters: WorldFilterState
): Product[] {
  return products.filter((p) => {
    const keys: WorldFilterKey[] = [
      "brand",
      "model",
      "concept",
      "gender",
      "type",
      "material",
      "color",
    ];
    for (const key of keys) {
      const sel = filters[key];
      if (sel === "All") continue;
      const val = inferFacet(p, key).toLowerCase().trim();
      const target = sel.toLowerCase().trim();
      if (key === "gender") {
        const isMen = target === "erkek" || target === "men" || target === "man";
        const isWomen = target === "kadın" || target === "women" || target === "woman";
        const pMen = val === "erkek" || val === "men" || val === "man";
        const pWomen = val === "kadın" || val === "women" || val === "woman";
        if (isMen && !pMen) return false;
        if (isWomen && !pWomen) return false;
        if (!isMen && !isWomen && val !== target) return false;
      } else if (val !== target) {
        return false;
      }
    }
    return true;
  });
}

export function CatalogFilterBar({
  products,
  filters,
  onChange,
  onReset,
  viewMode,
  onViewModeChange,
}: {
  products: Product[];
  filters: WorldFilterState;
  onChange: (key: WorldFilterKey, value: string) => void;
  onReset: () => void;
  viewMode: "grid" | "rail";
  onViewModeChange: (mode: "grid" | "rail") => void;
}) {
  const t = useTranslations("catalog");
  const tRare = useTranslations("rareBagsPage");
  const locale = useLocale();
  const isTr = locale === "tr";
  const isAr = locale === "ar";

  const [openKey, setOpenKey] = useState<WorldFilterKey | null>(null);
  const barRef = useRef<HTMLDivElement>(null);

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

  const getLabel = useCallback(
    (key: WorldFilterKey) => {
      if (key === "brand") return isTr ? "MARKA" : isAr ? "العلامة" : "BRAND";
      if (key === "model") return isTr ? "MODEL" : isAr ? "الموديل" : "MODEL";
      if (key === "concept") return isTr ? "KONSEPT" : isAr ? "المفهوم" : "CONCEPT";
      if (key === "gender") return isTr ? "CİNSİYET" : isAr ? "الجنس" : "GENDER";
      if (key === "type") return isTr ? "TÜR" : isAr ? "النوع" : "TYPE";
      if (key === "material") return isTr ? "MATERYAL" : isAr ? "المادة" : "MATERIAL";
      return isTr ? "RENK" : isAr ? "اللون" : "COLOR";
    },
    [isTr, isAr]
  );

  const formatOpt = useCallback(
    (key: WorldFilterKey, opt: string) => {
      if (opt.toLowerCase() === "all") return isTr ? "Tümü" : isAr ? "الكل" : "All";
      if (key === "brand" || key === "model") return opt;
      return localizeTerm(opt, locale);
    },
    [isTr, isAr, locale]
  );

  const FILTER_KEYS: WorldFilterKey[] = [
    "brand",
    "model",
    "concept",
    "gender",
    "type",
    "material",
    "color",
  ];

  const options = useMemo(() => {
    const opts: Record<WorldFilterKey, string[]> = {
      brand: ["All"],
      model: ["All"],
      concept: ["All"],
      gender: ["All"],
      type: ["All"],
      material: ["All"],
      color: ["All"],
    };
    products.forEach((p) => {
      FILTER_KEYS.forEach((key) => {
        const val = inferFacet(p, key);
        if (val && !opts[key].some((o) => o.toLowerCase() === val.toLowerCase())) {
          opts[key].push(val);
        }
      });
    });
    return opts;
  }, [products]);

  const activeCount = Object.values(filters).filter((v) => v !== "All").length;

  return (
    <div
      ref={barRef}
      className="relative z-30 hairline-t hairline-b"
      style={{ backgroundColor: "var(--scene-bg)" }}
    >
      <div className="mx-auto max-w-stage px-4 sm:px-6 lg:px-12 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-x-5 gap-y-2 flex-1 overflow-x-auto sm:overflow-visible sm:flex-wrap no-scrollbar py-0.5">
          {FILTER_KEYS.map((key) => {
            const opts = options[key];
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
                    {getLabel(key)}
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
                    {formatOpt(key, filters[key])}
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
                          onClick={() => {
                            onChange(key, opt);
                            setOpenKey(null);
                          }}
                          className="flex w-full items-center justify-between px-4 py-2.5 text-start font-mono text-[10px] tracking-[0.15em] uppercase hairline-b transition-colors hover:bg-[var(--scene-surface)] cursor-pointer"
                          style={{
                            color: sel ? "var(--scene-accent)" : "var(--scene-fg)",
                            opacity: sel ? 1 : 0.72,
                          }}
                        >
                          <span>{formatOpt(key, opt)}</span>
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
              onClick={() => {
                onReset();
                setOpenKey(null);
              }}
              className="inline-flex items-center gap-1 py-1.5 font-mono text-[10px] tracking-[0.22em] uppercase cursor-pointer hover:opacity-80"
              style={{ color: "var(--scene-accent)" }}
            >
              <X className="h-3 w-3" />
              <span>{t("reset")}</span>
            </button>
          )}
        </div>

        {/* Grid / Rail view toggle */}
        <div className="flex items-center gap-1 hairline-all p-0.5">
          <button
            type="button"
            onClick={() => onViewModeChange("grid")}
            aria-label={t("gridView")}
            className={`flex h-8 w-8 items-center justify-center transition-opacity cursor-pointer ${
              viewMode === "grid" ? "opacity-100 bg-[var(--scene-surface)]" : "opacity-45"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" strokeWidth={1.25} />
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange("rail")}
            aria-label={tRare("railView")}
            title={tRare("railView")}
            className={`flex h-8 w-8 items-center justify-center transition-opacity cursor-pointer ${
              viewMode === "rail" ? "opacity-100 bg-[var(--scene-surface)]" : "opacity-45"
            }`}
          >
            <List className="h-3.5 w-3.5" strokeWidth={1.25} />
          </button>
        </div>
      </div>
    </div>
  );
}
