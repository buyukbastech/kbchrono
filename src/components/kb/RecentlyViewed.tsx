"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import type { Product } from "@/lib/commerce/types";
import { usePreview } from "@/lib/preview";
import { SmartProductImage } from "@/components/ui/SmartProductImage";

type Seen = { id: string; slug: string; name: string; img: string };
const KEY = "kb-recent";

const read = (): Seen[] => {
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
};

/** Remembers a product page the visitor opened (newest first, 12 at most). */
export function rememberViewed(p: Product, name: string) {
  try {
    const item: Seen = { id: p.id, slug: p.legacySlug || p.slug, name, img: p.coverImage };
    const next = [item, ...read().filter((x) => x.id !== p.id)].slice(0, 12);
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
}

/** "Recently viewed" strip: lets a returning visitor pick up where they left off. */
export function RecentlyViewed({ exclude, className = "", always = false }: { exclude?: string; className?: string; always?: boolean }) {
  const locale = useLocale();
  const preview = usePreview();
  const [items, setItems] = useState<Seen[]>([]);
  useEffect(() => setItems(read().filter((x) => x.id !== exclude)), [exclude]);
  if (items.length === 0 || !(preview || always)) return null;
  return (
    <section className={className}>
      <div className="kb-mono text-[10px] text-[var(--kb-gold)] md:text-[11px]">Pick up where you left off</div>
      <h2 className="kb-serif mt-1 text-[22px] md:text-[34px]">Recently viewed</h2>
      <div className="kb-noscroll mt-4 flex gap-2.5 overflow-x-auto pb-1">
        {items.map((x) => (
          <Link key={x.id} href={`/${locale}/watch/${x.slug}`} className="w-[132px] flex-none md:w-[170px]">
            <div className="relative h-[160px] border border-[var(--kb-line)] bg-[var(--kb-card)] md:h-[210px]">
              <SmartProductImage src={x.img} alt={x.name} className="kb-cut absolute left-[14%] top-[10%] h-[80%] w-[72%] object-contain" />
            </div>
            <div className="mt-1.5 line-clamp-2 text-[11.5px] leading-snug md:text-[12.5px]">{x.name}</div>
          </Link>
        ))}
      </div>
    </section>
  );
}
