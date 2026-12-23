"use client";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale } from "next-intl";
import { arBrand, arText, t } from "@/lib/kb/ar";
import { SlidersHorizontal, X } from "lucide-react";
import type { Product } from "@/lib/commerce/types";
import { accCatOf, ACC_CATS, brandOf, filterFor, genderOf, modelOf, type DeptSlug } from "@/lib/kb/taxonomy";
import { ProductCard } from "./ProductCard";

export type FacetKey = "brand" | "model" | "gender" | "category" | "material" | "color";

const FACET_TITLE: Record<FacetKey, string> = {
  brand: "Brand",
  model: "Model",
  gender: "For",
  category: "Category",
  material: "Material",
  color: "Colour",
};

function valueOf(p: Product, k: FacetKey): string {
  switch (k) {
    case "brand": {
      const b = brandOf(p);
      return /^(other|jewellery|jewelry|rare bags|bags|old money|timepieces|clothing & shoes|accessories|personalization)$/i.test(b) ? "" : b;
    }
    case "model":
      return modelOf(p);
    case "gender":
      return genderOf(p) === "men" ? "Men" : genderOf(p) === "women" ? "Women" : "";
    case "category": {
      const c = accCatOf(p);
      return ACC_CATS.find((x) => x.slug === c)?.title || "";
    }
    case "material":
      return p.filterMeta?.material || "";
    case "color":
      return p.filterMeta?.color || "";
  }
}

type Sort = "mixed" | "newest" | "low" | "high";

type GridProps = Parameters<typeof ShopGridInner>[0];

/** The Men / Women / Gold / Silver… choice follows the address bar (also when it changes on the same page).
 *  While the page is pre-built the full list shows, so cards are always in the page from the first moment. */
export function ShopGrid(props: Omit<GridProps, "forParam">) {
  return (
    <Suspense fallback={<ShopGridInner {...props} forParam="" />}>
      <WithFor {...props} />
    </Suspense>
  );
}
function WithFor(props: Omit<GridProps, "forParam">) {
  const f = useSearchParams()?.get("for") || "";
  return <ShopGridInner key={f} {...props} forParam={f} />;
}

function ShopGridInner({
  forParam,
  products: allProducts,
  facets = ["brand", "model"],
  label: baseLabel = "PIECES",
  pageSize = 24,
  initial = {},
  dept,
}: {
  forParam: string;
  dept?: DeptSlug;
  products: Product[];
  facets?: FacetKey[];
  label?: string;
  pageSize?: number;
  initial?: Partial<Record<FacetKey, string[]>>;
}) {
  // department pages: the Men / Women / Gold / Silver… choice is read here, so the page itself can be pre-built

  const products = useMemo(() => (dept ? filterFor(dept, forParam, allProducts) : allProducts), [dept, forParam, allProducts]);
  const locale = useLocale();
  const label = dept && forParam && forParam !== "shoes" ? `${t(locale, forParam.charAt(0).toUpperCase() + forParam.slice(1)).toUpperCase()} · ${baseLabel}` : baseLabel;

  const [sel, setSel] = useState<Partial<Record<FacetKey, string[]>>>(initial);
  const [sort, setSort] = useState<Sort>("mixed");
  // Every visit shows the pieces in a fresh mixed order (new and older together)
  const [order, setOrder] = useState<Map<string, number> | null>(null);
  useEffect(() => {
    const m = new Map<string, number>();
    products.forEach((p) => m.set(p.id, Math.random()));
    setOrder(m);
  }, [products]);
  const [sheet, setSheet] = useState(false);
  const [limit, setLimit] = useState(pageSize);

  const options = useMemo(() => {
    const out: Partial<Record<FacetKey, Array<[string, number]>>> = {};
    for (const f of facets) {
      const m = new Map<string, number>();
      for (const p of products) {
        const v = valueOf(p, f);
        if (v) m.set(v, (m.get(v) || 0) + 1);
      }
      if (m.size > 1) out[f] = [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12);
    }
    return out;
  }, [products, facets]);

  const list = useMemo(() => {
    let l = products.filter((p) =>
      (Object.keys(sel) as FacetKey[]).every((k) => !sel[k]?.length || sel[k]!.includes(valueOf(p, k)))
    );
    if (sort === "mixed" && order) {
      l = [...l].sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
    } else if (sort === "low" || sort === "high") {
      l = [...l].sort((a, b) => {
        const x = a.priceUsd ?? Infinity;
        const y = b.priceUsd ?? Infinity;
        return sort === "low" ? x - y : (b.priceUsd ?? -1) - (a.priceUsd ?? -1);
      });
    }
    return l;
  }, [products, sel, sort, order]);

  const toggle = (k: FacetKey, v: string) =>
    setSel((s) => {
      const cur = s[k] || [];
      return { ...s, [k]: cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v] };
    });

  const Filters = (
    <div>
      {(Object.keys(options) as FacetKey[]).map((k) => (
        <div key={k} className="border-b border-[var(--kb-line)] py-4">
          <div className="kb-mono text-[10.5px]">{t(locale, FACET_TITLE[k])}</div>
          {options[k]!.map(([v, n]) => {
            const on = sel[k]?.includes(v);
            return (
              <button
                key={v}
                type="button"
                onClick={() => toggle(k, v)}
                className="mt-3 flex w-full items-center gap-2.5 text-left text-[14px]"
              >
                <span className={`h-3.5 w-3.5 border border-[var(--kb-ink)] ${on ? "bg-[var(--kb-ink)]" : ""}`} />
                <span className="flex-1">{k === "brand" ? arBrand(v, locale) : arText(t(locale, v), locale)}</span>
                <span className="font-mono text-[11px] text-[var(--kb-muted)]">{n}</span>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );

  const sortSel = (
    <select
      value={sort}
      onChange={(e) => setSort(e.target.value as Sort)}
      className="kb-mono cursor-pointer bg-transparent text-[10.5px] outline-none"
    >
      <option value="mixed">{t(locale, "Featured")}</option>
      <option value="newest">{t(locale, "Newest")}</option>
      <option value="low">{t(locale, "Price ↑")}</option>
      <option value="high">{t(locale, "Price ↓")}</option>
    </select>
  );

  return (
    <section id="shop" className="mt-6 scroll-mt-20 md:mt-10 md:flex md:gap-10 md:scroll-mt-32 md:px-14">
      {/* Desktop: filter always open on the left */}
      <aside className="hidden w-60 flex-none md:block">
        <div className="kb-mono border-b border-[var(--kb-ink)] pb-1.5 text-[11px]">{t(locale, "Filter")}</div>
        {Filters}
      </aside>
      {/* Mobile: filter bar opens a sheet */}
      <div className="flex h-[54px] items-center justify-between border-y border-[#D6D1C7] px-4 md:hidden">
        <button type="button" onClick={() => setSheet(true)} className="kb-mono flex items-center gap-2 text-[11px]">
          <SlidersHorizontal size={15} strokeWidth={1.5} /> {t(locale, "Filter")}
        </button>
        <span className="kb-mono text-[10px] text-[var(--kb-muted)]">
          {list.length} {label}
        </span>
        {sortSel}
      </div>
      <div className="min-w-0 flex-1">
        <div className="hidden justify-between pb-3.5 md:flex">
          <span className="kb-mono text-[11px] text-[var(--kb-muted)]">
            {list.length} {label}
          </span>
          {sortSel}
        </div>
        {dept && !products.length ? (
          <div className="px-6 py-20 text-center">
            <div className="kb-serif text-[34px]">{t(locale, "Coming soon")}</div>
            <p className="mt-2 text-[14px] text-[var(--kb-muted)]">New pieces arrive shortly. Ask us on WhatsApp for a piece.</p>
          </div>
        ) : null}
        <div className="mt-4 grid grid-cols-2 gap-3 px-3 md:mt-0 md:grid-cols-4 md:gap-3.5 md:px-0">
          {list.slice(0, limit).map((p, i) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
        {list.length > limit ? (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => setLimit((l) => l + pageSize)}
              className="kb-mono border border-[var(--kb-ink)] px-8 py-4 text-[11px]"
            >
              {t(locale, "Show more")} · {list.length - limit}
            </button>
          </div>
        ) : null}
      </div>
      {sheet ? (
        <div className="fixed inset-0 z-[80] bg-black/40 md:hidden" onClick={() => setSheet(false)}>
          <div
            className="kb absolute bottom-0 left-0 right-0 max-h-[80vh] overflow-y-auto rounded-t-2xl px-5 pb-8 pt-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="kb-serif text-[24px]">{t(locale, "Filter")}</span>
              <button type="button" aria-label="Close" onClick={() => setSheet(false)}>
                <X size={20} />
              </button>
            </div>
            {Filters}
            <button
              type="button"
              onClick={() => setSheet(false)}
              className="kb-mono mt-5 h-12 w-full bg-[var(--kb-ink)] text-[11px] text-[#F3EFE7]"
            >
              {t(locale, "Show")} {list.length}
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
