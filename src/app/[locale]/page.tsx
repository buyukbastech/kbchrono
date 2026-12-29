import Link from "next/link";
import { setRequestLocale } from "next-intl/server";
import { commerce } from "@/lib/commerce";
import type { Product } from "@/lib/commerce/types";
import { KbHero, type HeroSlide } from "@/components/kb/KbHero";
import { ProductCard } from "@/components/kb/ProductCard";
import { SmartProductImage } from "@/components/ui/SmartProductImage";
import { WhatsAppBand } from "@/components/kb/Blocks";
import { brandsIn, DEPTS, isTravel } from "@/lib/kb/taxonomy";
import { RecentlyViewed } from "@/components/kb/RecentlyViewed";
import { arBrand, t } from "@/lib/kb/ar";

export const revalidate = 60;

const good = (p: Product) => /\.(png|webp)/i.test(p.coverImage);

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const all = await commerce.getAllProducts();
  const of = (w: Product["world"], f: (p: Product) => boolean = () => true) =>
    all.filter((p) => p.world === w && f(p)).sort((a, b) => Number(good(b)) - Number(good(a)));

  // Fixed first-screen pieces (chosen together). If one is sold/removed, the next best of its kind fills in.
  const FIXED: Array<[string, string, Product["world"]]> = [
    ["Watch", "48b01756-7b87-4d35-ac68-0ced46a59712", "collections"], // RM 67-02 Alexis Pinturault
    ["Bag", "39d6fac8-47f7-416a-b728-18a357e579b9", "rare-bags"], // Birkin 25 Jaune Poussin
    ["Jewellery", "db6ab17c-8c84-498d-9e36-8d73e4d1b75e", "jewellery"], // Cartier Love
    ["Accessories", "", "accessories"],
    ["Shoes", "a542b70d-9f0c-4516-9bba-605df558847e", "old-money"], // Hermès Bouncing White
  ];
  const slides: HeroSlide[] = [];
  for (const [tab, id, world] of FIXED) {
    const p = (id && all.find((x) => x.id === id)) || of(world, (x) => !isTravel(x))[0];
    if (p) slides.push({ tab, p });
  }

  const cats = DEPTS.filter((d) => d.slug !== "personalization").map((d) => {
    const list = all.filter((p) => p.world === d.world);
    return { d, cover: list.find(good) || list[0], brands: brandsIn(list).slice(0, 3).map((b) => b.label).join(" · ") };
  });
  const fresh = all.filter((p) => p.world === "collections" && p.priceUsd).slice(0, 4);
  const bg = ["#E7E3DC", "#E9E2D6", "#E6E4E0", "#E3E0D8", "#E8E5DF"];

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://www.kbchrono.com/#org",
        name: "KBCHRONO",
        url: "https://www.kbchrono.com",
        telephone: "+905306044763",
        email: "info@kbchrono.com",
        sameAs: ["https://www.instagram.com/chrono.kb", "https://www.tiktok.com/@chrono.kb", "https://www.youtube.com/@kunbrand.official"],
      },
      {
        "@type": "Store",
        name: "KBCHRONO Dubai",
        parentOrganization: { "@id": "https://www.kbchrono.com/#org" },
        address: { "@type": "PostalAddress", streetAddress: "Nobles Tower, Business Bay", addressLocality: "Dubai", addressCountry: "AE" },
        telephone: "+905306044763",
        url: "https://www.kbchrono.com",
      },
      {
        "@type": "Store",
        name: "KBCHRONO Istanbul",
        parentOrganization: { "@id": "https://www.kbchrono.com/#org" },
        address: { "@type": "PostalAddress", streetAddress: "Vezirköşkü Sokak, Bebek", addressLocality: "Istanbul", addressCountry: "TR" },
        telephone: "+905306044763",
        url: "https://www.kbchrono.com",
      },
    ],
  };

  return (
    <div className="kb">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
      <KbHero slides={slides} />
      <section className="px-3 pt-12 md:px-14 md:pt-[70px]">
        <div className="flex items-end justify-between">
          <h2 className="kb-serif text-[28px] md:text-[40px]">{t(locale, "Shop by category")}</h2>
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
                <div className="kb-mono text-[9px] text-[var(--kb-gold)] md:text-[10px]">{locale === "ar" ? brands.split(" · ").map((b) => arBrand(b, locale)).join(" · ") : brands}</div>
                <div className="kb-serif mt-1.5 text-[26px] md:text-[30px]">{locale === "ar" ? d.ar : d.title}</div>
                <div className="kb-mono mt-2.5 text-[10px]">{t(locale, "Shop →")}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section className="px-3 pt-14 md:px-14 md:pt-20">
        <div className="kb-mono text-[10px] text-[var(--kb-gold)] md:text-[11px]">{t(locale, "In stock · Dubai")}</div>
        <h2 className="kb-serif mt-1.5 text-[28px] md:text-[40px]">{t(locale, "Just arrived")}</h2>
        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-3.5">
          {fresh.map((p, i) => (
            <ProductCard key={p.id} p={p} tag="New in" />
          ))}
        </div>
      </section>
      <RecentlyViewed always className="px-3 pt-14 md:px-14 md:pt-20" />
      <WhatsAppBand locale={locale} />
      <div className="h-16" />
    </div>
  );
}
