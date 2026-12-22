import { setRequestLocale } from "next-intl/server";

export const metadata = { title: "Gifts in the original box" };

const BOXES: Array<[string, string, string, string]> = [
  ["Hermès", "#F37021", "#D9560D", "hermes"],
  ["Cartier", "#B3112E", "#7E0A20", "cartier"],
  ["Rolex", "#0E5A3A", "#07392A", "rolex"],
  ["Van Cleef & Arpels", "#C9203A", "#8F1226", "vca"],
  ["Patek Philippe", "#1B2A44", "#0E1626", "patek"],
  ["Richard Mille", "#2A2A2A", "#0B0B0B", "rm"],
];

/** Gift page. Boxes are drawn in each brand's colour (no logos), until real photos of our own boxes are added. */
export default async function GiftPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <div className="kb pb-16">
      <div className="px-5 pt-8 text-center md:pt-14">
        <div className="kb-mono text-[10px] tracking-[.28em] text-[var(--kb-gold)] md:text-[12px]">The gift</div>
        <h1 className="kb-serif mt-2.5 text-[34px] leading-tight md:text-[64px]">
          In its <i>original box.</i>
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-[13.5px] leading-relaxed text-[var(--kb-muted)] md:text-[16px]">
          Every piece arrives in the brand&apos;s own box, exactly as it left the boutique. Add a handwritten card and we deliver it the same day.
        </p>
        <p className="mt-1.5 font-[var(--font-amiri)] text-[16px] md:text-[20px]">هدية في علبتها الأصلية</p>
      </div>
      <div className="grid grid-cols-2 gap-2 px-3 pt-6 md:grid-cols-6 md:gap-3 md:px-14 md:pt-10">
        {BOXES.map(([n, a, b, k]) => (
          <div key={k} className="border border-[var(--kb-line)] bg-white/55 px-2 pb-4 pt-6 text-center md:pt-10">
            <div className="relative mx-auto h-[86px] w-[120px] md:h-[122px] md:w-[170px]">
              <div className="absolute inset-0 rounded-[2px] shadow-[0_14px_22px_-8px_rgba(0,0,0,.45)]" style={{ background: `linear-gradient(160deg,${a},${b})` }} />
              {k === "hermes" ? <div className="absolute inset-x-0 top-[40%] h-[7%] bg-[#5A3A22]" /> : null}
              {k === "cartier" || k === "patek" ? <div className="absolute inset-[6%] border border-[#D4AF63]" /> : null}
              {k === "vca" ? <div className="absolute inset-y-0 left-1/2 w-[5%] -translate-x-1/2 bg-[#E7C7A0]" /> : null}
              {k === "rm" ? <div className="absolute inset-x-0 bottom-[12%] h-[3%] bg-[#C8102E]" /> : null}
            </div>
            <div className="kb-serif mt-4 text-[15px] md:text-[19px]">{n}</div>
          </div>
        ))}
      </div>
      <div className="px-5 pt-6 md:flex md:items-center md:gap-12 md:px-14 md:pt-11">
        <div className="md:grid md:flex-1 md:grid-cols-2 md:gap-x-10">
          {["Original box, papers and dust bag", "Handwritten card in English or Arabic", "Price never shown inside the box", "Same-day delivery in Dubai, Abu Dhabi & Istanbul"].map((t) => (
            <div key={t} className="flex gap-3 border-b border-[var(--kb-line)] py-3.5 text-[14.5px]">
              <span className="kb-serif text-[var(--kb-gold)]">✦</span>
              {t}
            </div>
          ))}
        </div>
        <a href={`https://wa.me/905306044763?text=${encodeURIComponent("Hello, I would like to plan a gift.")}`} className="kb-mono mt-5 flex h-[52px] items-center justify-center bg-[var(--kb-green)] px-10 text-[11px] text-white md:mt-0">
          Plan a gift on WhatsApp
        </a>
      </div>
    </div>
  );
}
