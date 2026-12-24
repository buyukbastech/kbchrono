"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useLocale } from "next-intl";
import { Clock, Search, X } from "lucide-react";
import { track } from "@/lib/track";
import { useStage } from "@/components/providers/StageProvider";
import { formatPrice } from "@/lib/currency";
import { displayName, productHref } from "@/components/kb/ProductCard";
import { brandOf, modelOf } from "@/lib/kb/taxonomy";

const POPULAR = ["Birkin", "Richard Mille", "Kelly", "Daytona", "Alhambra", "Love", "Nautilus", "Chypre"];
const WA = "905306044763";

/** Search: popular + recent searches, live results with photos, and "not online yet → WhatsApp". */
export function SearchOverlay() {
  const locale = useLocale();
  const { searchOpen, setSearchOpen, catalogPreview, currency } = useStage();
  const [q, setQ] = useState("");
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    if (!searchOpen) return;
    try {
      setRecent(JSON.parse(localStorage.getItem("kb_recent_search") || "[]"));
    } catch {}
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSearchOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchOpen, setSearchOpen]);

  const results = useMemo(() => {
    const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return catalogPreview.filter((p) => {
      const hay = `${p.rawName} ${p.brand} ${brandOf(p)} ${modelOf(p)} ${p.reference}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }, [q, catalogPreview]);

  if (!searchOpen) return null;
  const remember = () => {
    const v = q.trim();
    if (!v) return;
    if (v !== recent[0]) track("Search", { search_string: v });
    const next = [v, ...recent.filter((r) => r !== v)].slice(0, 5);
    setRecent(next);
    try {
      localStorage.setItem("kb_recent_search", JSON.stringify(next));
    } catch {}
  };
  const close = () => {
    remember();
    setSearchOpen(false);
  };

  return (
    <div className="fixed inset-0 z-[150] bg-black/35" onClick={close}>
      <div className="kb max-h-full overflow-y-auto px-4 pb-10 pt-4 md:px-14 md:pt-8" onClick={(e) => e.stopPropagation()}>
        <div className="flex h-[52px] items-center gap-3 border border-[var(--kb-ink)] bg-white/40 px-4 md:h-16">
          <Search size={19} strokeWidth={1.5} />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && remember()}
            placeholder="Search watches, bags, jewellery"
            className="h-full flex-1 bg-transparent text-[16px] outline-none md:text-[20px]"
          />
          <button type="button" aria-label="Close" onClick={close}>
            <X size={20} strokeWidth={1.4} />
          </button>
        </div>

        {!q ? (
          <div className="mt-6 md:flex md:gap-16">
            <div className="md:w-[520px]">
              <div className="kb-mono text-[10px] text-[var(--kb-gold)]">Popular now</div>
              <div className="mt-3 flex flex-wrap gap-2">
                {POPULAR.map((t) => (
                  <button key={t} type="button" onClick={() => setQ(t)} className="rounded-full border border-[#C9C3B8] px-4 py-2.5 text-[13.5px]">
                    {t}
                  </button>
                ))}
              </div>
              {recent.length ? (
                <>
                  <div className="kb-mono mt-7 text-[10px] text-[var(--kb-gold)]">Recent searches</div>
                  {recent.map((r) => (
                    <button key={r} type="button" onClick={() => setQ(r)} className="flex w-full items-center gap-2.5 border-b border-[var(--kb-line)] py-3 text-left text-[15px]">
                      <Clock size={14} className="text-[var(--kb-muted)]" /> {r}
                    </button>
                  ))}
                </>
              ) : null}
            </div>
            <div className="mt-7 flex-1 md:mt-0">
              <div className="kb-mono text-[10px] text-[var(--kb-gold)]">Just arrived</div>
              <div className="kb-noscroll mt-3 flex gap-2.5 overflow-x-auto md:grid md:grid-cols-4">
                {catalogPreview.slice(0, 4).map((p) => (
                  <Link key={p.id} href={productHref(locale, p)} onClick={close} className="w-[120px] flex-none border border-[var(--kb-line)] bg-[var(--kb-card)] md:w-auto">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.coverImage} alt="" className="kb-cut mx-auto h-28 w-[75%] object-contain py-3" />
                    <div className="border-t border-[var(--kb-line)] px-2.5 py-2">
                      <div className="kb-serif truncate text-[13px]">{displayName(p)}</div>
                      <div className="font-mono text-[11px]">{formatPrice(p.priceUsd, currency)}</div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ) : results.length ? (
          <>
            <div className="kb-mono mt-5 text-[10.5px] text-[var(--kb-muted)]">{results.length} results</div>
            <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-5">
              {results.slice(0, 30).map((p) => (
                <Link key={p.id} href={productHref(locale, p)} onClick={close} className="border border-[var(--kb-line)] bg-[var(--kb-card)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.coverImage} alt="" className="kb-cut mx-auto h-40 w-[75%] object-contain py-4" />
                  <div className="border-t border-[var(--kb-line)] px-3 py-2.5">
                    <div className="kb-mono text-[9px] text-[var(--kb-gold)]">{p.brand}</div>
                    <div className="kb-serif truncate text-[14px]">{displayName(p)}</div>
                    <div className="font-mono text-[12px]">{formatPrice(p.priceUsd, currency)}</div>
                  </div>
                </Link>
              ))}
            </div>
          </>
        ) : (
          <div className="mx-auto max-w-md py-14 text-center">
            <div className="kb-serif text-[26px] leading-tight">
              Not online yet,
              <br />
              <i>but we can find it.</i>
            </div>
            <p className="mt-3 text-[14px] text-[var(--kb-muted)]">Most pieces we sell never reach the website. Tell us what you are looking for and we reply within 15 minutes.</p>
            <a href={`https://wa.me/${WA}?text=${encodeURIComponent(`Hello, I am looking for: ${q}`)}`} className="kb-mono mt-5 flex h-[50px] items-center justify-center bg-[var(--kb-green)] text-[11px] text-white">
              Ask on WhatsApp
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
