"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { useStage } from "@/components/providers/StageProvider";
import { formatPrice } from "@/lib/currency";
import { SmartProductImage } from "@/components/ui/SmartProductImage";

function normalizeSearch(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/İ/g, "i")
    .replace(/ı/g, "i")
    .toLowerCase()
    .trim();
}

function compactSearch(s: string): string {
  return normalizeSearch(s).replace(/[^a-z0-9]+/g, "");
}

export function SearchOverlay() {
  const t = useTranslations("search");
  const tNav = useTranslations("nav");
  const locale = useLocale();
  const { searchOpen, setSearchOpen, catalogPreview, currency } = useStage();
  const [query, setQuery] = useState("");
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("kb_recent_searches");
      if (saved) setRecent(JSON.parse(saved));
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (!searchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchOpen, setSearchOpen]);

  const { results, totalMatches } = useMemo(() => {
    const qNorm = normalizeSearch(query);
    const qCompact = compactSearch(query);
    if (!qNorm) return { results: [], totalMatches: 0 };

    const tokens = qNorm.split(/\s+/).filter(Boolean);
    const matched = catalogPreview.filter((p) => {
      const rawHay = [
        p.name,
        p.rawName,
        p.brand,
        p.reference,
        p.subtitle,
        p.worldLabel,
        p.filterMeta?.collection,
        p.filterMeta?.model,
        p.filterMeta?.concept,
        p.filterMeta?.type,
        p.filterMeta?.material,
        p.filterMeta?.color,
        p.specs?.material,
        p.specs?.color,
      ]
        .filter(Boolean)
        .join(" ");

      const hayNorm = normalizeSearch(rawHay);
      const hayCompact = compactSearch(rawHay);

      // Direct compact match handles "67-02", "67 02", "6702", "RM67-02", etc.
      if (qCompact && hayCompact.includes(qCompact)) return true;

      // Multi-word token match (every word must appear in raw or compact form)
      return tokens.every((tok) => {
        const tc = tok.replace(/[^a-z0-9]+/g, "");
        return hayNorm.includes(tok) || (tc.length > 0 && hayCompact.includes(tc));
      });
    });

    return { results: matched.slice(0, 24), totalMatches: matched.length };
  }, [query, catalogPreview]);

  const recordSearch = (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    const next = [trimmed, ...recent.filter((r) => r !== trimmed)].slice(0, 5);
    setRecent(next);
    try {
      localStorage.setItem("kb_recent_searches", JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  if (!searchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[170] flex flex-col bg-[#0B0B0C]/95 backdrop-blur-xl text-[#F3EFE7] overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Search"
    >
      <div className="mx-auto w-full max-w-4xl px-6 py-10">
        <div className="flex items-center justify-between pb-10">
          <span className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#A9A39A]">
            {t("escHint")}
          </span>
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="flex h-11 w-11 items-center justify-center opacity-70 hover:opacity-100"
            aria-label="Close search"
          >
            <X className="h-6 w-6" strokeWidth={1.25} />
          </button>
        </div>

        <div className="flex items-center gap-4 border-b border-white/20 pb-4 focus-within:border-[#C9A96E]">
          <Search className="h-5 w-5 text-[#A9A39A]" strokeWidth={1.25} />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("placeholder")}
            className="w-full bg-transparent font-display text-2xl sm:text-3xl text-[#F3EFE7] placeholder:text-white/25 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="p-2 opacity-60 hover:opacity-100"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {!query ? (
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-10">
            <div>
              <p className="small-caps-label text-[#A9A39A] mb-4">
                {t("suggested")}
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: tNav("collections"), href: `/${locale}/collections` },
                  { label: tNav("rareBags"), href: `/${locale}/rare-bags` },
                  { label: tNav("jewellery"), href: `/${locale}/jewellery` },
                  { label: tNav("oldMoney"), href: `/${locale}/old-money` },
                  { label: tNav("personalization"), href: `/${locale}/personalization` },
                ].map((w) => (
                  <Link
                    key={w.href}
                    href={w.href}
                    onClick={() => setSearchOpen(false)}
                    className="rounded-pill px-4 py-2 border border-white/15 text-xs tracking-[0.12em] uppercase hover:border-[#C9A96E] hover:text-[#C9A96E] transition-colors"
                  >
                    {w.label}
                  </Link>
                ))}
              </div>
            </div>

            {recent.length > 0 && (
              <div>
                <p className="small-caps-label text-[#A9A39A] mb-4">
                  {t("recent")}
                </p>
                <div className="flex flex-wrap gap-2">
                  {recent.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setQuery(term)}
                      className="rounded-pill px-4 py-2 border border-white/15 font-mono text-xs hover:border-[#C9A96E]"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : results.length === 0 ? (
          <p className="mt-16 text-center text-sm text-[#A9A39A]">
            {t("noResults")}
          </p>
        ) : (
          <div className="mt-8 space-y-4">
            <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#A9A39A] tabular-nums">
              {totalMatches}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {results.map((item) => (
                <Link
                  key={item.id}
                  href={`/${locale}/watch/${item.slug}`}
                  onClick={() => {
                    recordSearch(query);
                    setSearchOpen(false);
                  }}
                  className="flex items-center gap-4 p-3 border border-white/10 hover:border-[#C9A96E] transition-colors"
                >
                  <div className="h-16 w-16 flex-shrink-0 bg-white/[0.03] flex items-center justify-center p-1.5">
                    <SmartProductImage
                      src={item.coverImage}
                      alt={item.name}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[10px] text-[#C9A96E] truncate">
                      {item.brand}
                    </p>
                    <p className="font-display text-sm truncate">{item.name}</p>
                    <p className="font-mono text-xs text-[#A9A39A] mt-0.5 tabular-nums">
                      {formatPrice(item.priceUsd, currency, locale)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
