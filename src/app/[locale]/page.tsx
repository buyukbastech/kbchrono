import Link from "next/link";
import { setRequestLocale } from "next-intl/server";
import { commerce } from "@/lib/commerce";
import type { Product } from "@/lib/commerce/types";
import { KbHero, type HeroSlide } from "@/components/kb/KbHero";
import { ProductCard } from "@/components/kb/ProductCard";
import { SmartProductImage } from "@/components/ui/SmartProductImage";
import { WhatsAppBand } from "@/components/kb/Blocks";
import { brandsIn, DEPTS, isTravel } from "@/lib/kb/taxonomy";

export const dynamic = "force-dynamic";

const good = (p: Product) => /\.(png|webp)/i.test(p.coverImage);

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const all = await commerce.getAllProducts();
  const of = (w: Product["world"], f: (p: Product) => boolean = () => true) =>
    all.filter((p) => p.world === w && f(p)).sort((a, b) => Number(good(b)) - Number(good(a)));

  const pools: Array<[string, Product[]]> = [
    ["Watch", of("collections", (p) => !!p.priceUsd)],
    ["Bag", of("rare-bags", (p) => !isTravel(p))],
    ["Jewellery", of("jewellery")],
    ["Shoes", of("old-money")],
  ];
  const slides: HeroSlide[] = [];
  for (let k = 0; k < 2; k++) for (const [tab, list] of pools) if (list[k]) slides.push({ tab, p: list[k] });
  slides.sort((a, b) => pools.findIndex(([t]) => t === a.tab) - pools.findIndex(([t]) => t === b.tab));

  const cats = DEPTS.filter((d) => d.slug !== "personalization").map((d) => {
    const list = all.filter((p) => p.world === d.world);
    return { d, cover: list.find(good) || list[0], brands: brandsIn(list).slice(0, 3).map((b) => b.label).join(" · ") };
  });
  const fresh = all.filter((p) => p.world === "collections" && p.priceUsd).slice(0, 4);
  const bg = ["#E7E3DC", "#E9E2D6", "#E6E4E0", "#E3E0D8", "#E8E5DF"];

  return (
    <div className="kb">
      <KbHero slides={slides} />
      <section className="px-3 pt-12 md:px-14 md:pt-[70px]">
        <div className="flex items-end justify-between">
          <h2 className="kb-serif text-[28px] md:text-[40px]">Shop by category</h2>
        </div>
        <div className="kb-noscroll mt-5 flex gap-2.5 overflow-x-auto md:grid md:grid-cols-5 md:gap-3 md:overflow-visible">
          {cats.map(({ d, cover, brands }, k) => (
            <Link key={d.slug} href={`/${locale}/${d.slug}`} className="relative h-[300px] w-[230px] flex-none overflow-hidden md:h-[420px] md:w-auto" style={{ background: bg[k] }}>
              {cover ? (
                <SmartProductImage src={cover.coverImage} alt="" className="kb-cut absolute left-[12%] top-12 h-[150px] w-[76%] object-contain md:top-[60px] md:h-[220px]" />
              ) : (
                <span className="kb-serif absolute left-1/2 top-24 -translate-x-1/2 text-[56px] text-[var(--kb-gold)] md:top-32">✦</span>
              )}
              <div className="absolute bottom-6 left-6">
                <div className="kb-mono text-[9px] text-[var(--kb-gold)] md:text-[10px]">{brands}</div>
                <div className="kb-serif mt-1.5 text-[26px] md:text-[30px]">{d.title}</div>
                <div className="kb-mono mt-2.5 text-[10px]">Shop →</div>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section className="px-3 pt-14 md:px-14 md:pt-20">
        <div className="kb-mono text-[10px] text-[var(--kb-gold)] md:text-[11px]">In stock · Dubai</div>
        <h2 className="kb-serif mt-1.5 text-[28px] md:text-[40px]">Just arrived</h2>
        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-3.5">
          {fresh.map((p, i) => (
            <ProductCard key={p.id} p={p} tag={i % 2 ? "New in" : "In stock · Dubai"} />
          ))}
        </div>
      </section>
      <WhatsAppBand />
      <div className="h-16" />
    </div>
  );
}
