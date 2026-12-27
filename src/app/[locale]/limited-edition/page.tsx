import { setRequestLocale } from "next-intl/server";
import { commerce } from "@/lib/commerce";
import { lite } from "@/lib/commerce/lite";
import { ProductCard } from "@/components/kb/ProductCard";
import { LimitedCountdown } from "@/components/kb/LimitedCountdown";
import { WhatsAppBand } from "@/components/kb/Blocks";
import { WA } from "@/lib/kb/limited";
import { t } from "@/lib/kb/ar";

export const revalidate = 60;
export const metadata = {
  title: "Limited Edition Bags",
  description: "Rare and limited edition bags, one of each. Private viewing in Dubai, same-day delivery.",
};

/** Limited Edition Bags: pieces marked "limited" in the panel. Dark gold hero, next-drop countdown, private viewing. */
export default async function LimitedEdition({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const all = await commerce.getAllProducts();
  const num = (n?: string) => (n ? parseInt(n, 10) || 999 : 999);
  const items = all.filter((p) => p.limited).sort((a, b) => num(a.limited?.no) - num(b.limited?.no)).map(lite);
  const ar = locale === "ar";
  const viewing = `https://wa.me/${WA}?text=${encodeURIComponent("Hello KBCHRONO, I would like a private viewing of the Limited Edition bags, in the boutique or by video call.")}`;
  return (
    <div className="kb pb-16">
      <section className="bg-[#0E0D0B] px-4 pb-10 pt-10 text-center text-[#F3EFE7] md:pb-16 md:pt-16">
        <div className="kb-mono text-[10px] tracking-[.34em] text-[#C9A96E] md:text-[12px]">✦ {t(locale, "Limited Edition")} ✦</div>
        <h1 className="kb-serif mt-3 text-[40px] uppercase leading-[1.02] tracking-[.04em] md:text-[84px]">
          {ar ? "حقائب الإصدار المحدود" : (<>Limited<br className="md:hidden" /> Edition Bags</>)}
        </h1>
        <p className="mx-auto mt-3 max-w-[460px] text-[13px] leading-relaxed text-[#B8AE9C] md:text-[16px]">
          {t(locale, "Rare pieces, one of each. Viewing by private appointment in Dubai.")}
        </p>
        <LimitedCountdown />
      </section>

      <div className="kb-mono px-4 pb-3 pt-6 text-[10px] text-[var(--kb-muted)] md:px-14 md:pt-10 md:text-[11px]">
        {items.length ? `${items.length} ${t(locale, "PIECES")} · ` : ""}{t(locale, "One of each")}
      </div>
      {items.length ? (
        <div className="grid grid-cols-2 gap-2.5 px-3 md:grid-cols-4 md:gap-3.5 md:px-14">
          {items.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      ) : (
        <p className="kb-serif px-4 py-10 text-center text-[22px] md:text-[30px]">{t(locale, "The first pieces are being prepared.")}</p>
      )}

      <section className="mx-3 mt-10 border border-[#D9C9A6] bg-[#F6EFE0] px-5 py-7 text-center md:mx-14 md:mt-16 md:py-12">
        <div className="kb-mono text-[10px] tracking-[.28em] text-[var(--kb-gold)] md:text-[11px]">{t(locale, "Private Viewing")}</div>
        <h2 className="kb-serif mt-2 text-[26px] leading-tight md:text-[40px]">{t(locale, "See it before you decide")}</h2>
        <p className="mx-auto mt-2 max-w-[460px] text-[13px] leading-relaxed text-[var(--kb-muted)] md:text-[15px]">
          {t(locale, "In our Business Bay boutique or on a live video call. We reply in minutes.")}
        </p>
        <a href={viewing} className="kb-mono mx-auto mt-5 flex h-12 max-w-[360px] items-center justify-center bg-[#0E0D0B] text-[11px] text-[#C9A96E]">
          {t(locale, "Book a private viewing")}
        </a>
      </section>
      <WhatsAppBand />
    </div>
  );
}
