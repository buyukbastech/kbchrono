import Link from "next/link";
import { arText, t } from "@/lib/kb/ar";
import type { Product } from "@/lib/commerce/types";
import type { Group } from "@/lib/kb/taxonomy";
import { SmartProductImage } from "@/components/ui/SmartProductImage";

export function Title({ top, big, sub, ar }: { top: string; big: string; sub?: string; ar?: string }) {
  return (
    <div className="px-4 pb-5 pt-2 text-center md:pb-9 md:pt-12">
      <div className="kb-mono text-[10px] tracking-[.28em] text-[var(--kb-gold)] md:text-[12px]">{top}</div>
      <h1 className="kb-serif mt-2 text-[44px] uppercase leading-none tracking-[.04em] md:text-[84px]">{big}</h1>
      {sub ? <p className="mt-2.5 text-[13px] text-[var(--kb-muted)] md:text-[16px]">{sub}</p> : null}
      {ar ? <p className="mt-1 font-[var(--font-amiri)] text-[16px]">{ar}</p> : null}
    </div>
  );
}

export function Crumbs({ items }: { items: Array<[string, string?]> }) {
  return (
    <nav className="kb-mono px-4 pt-5 text-[9.5px] text-[var(--kb-muted)] md:px-14 md:pt-6 md:text-[10.5px]">
      {items.map(([label, href], i) => (
        <span key={label}>
          {i ? " / " : ""}
          {href ? <Link href={href}>{label}</Link> : <span className="text-[var(--kb-ink)]">{label}</span>}
        </span>
      ))}
    </nav>
  );
}

export function Halves({
  items,
  locale,
}: {
  items: Array<{ href: string; img: string; k: string; t: string; ar: string; bg: string; on?: boolean }>;
  locale?: string;
}) {
  const shop = locale === "ar" ? "تسوّق ←" : "Shop →";
  return (
    <div className="flex gap-2.5 px-3 md:gap-3.5 md:px-14">
      {items.map((h) => (
        <Link
          key={h.t}
          href={h.href}
          className={`relative h-[360px] flex-1 overflow-hidden rounded-[4px] md:h-[520px] ${h.on ? "outline outline-2 outline-offset-2 outline-[var(--kb-ink)]" : ""}`}
          style={{ background: h.bg }}
        >
          <SmartProductImage
            src={h.img}
            alt=""
            className="kb-cut absolute left-1/2 top-11 h-[170px] w-[78%] -translate-x-1/2 object-contain md:top-12 md:h-[300px]"
          />
          <span className="kb-shadow top-[205px] md:top-[350px]" />
          <div className="absolute bottom-4 left-3.5 right-3.5 md:bottom-9 md:left-10 md:right-10 xl:flex xl:items-end xl:justify-between">
            <div>
              <div className="kb-mono text-[9px] tracking-[.2em] text-[var(--kb-gold)] md:text-[11px]">{h.k}</div>
              <div className={`kb-serif mt-1.5 leading-[1.08] md:whitespace-nowrap md:text-[34px] xl:text-[48px] ${h.t.length > 12 ? "text-[21px]" : "text-[30px]"}`}>{h.t}</div>
              <div className="kb-mono mt-2 hidden text-[11px] md:block">{shop}</div>
            </div>
            <div className="whitespace-nowrap text-right font-[var(--font-amiri)] text-[15px] md:mt-2 md:text-left md:text-[22px] xl:mt-0 xl:text-right xl:text-[24px]">{locale === "ar" ? null : h.ar}</div>
            <div className="kb-mono mt-2 text-[9.5px] md:hidden">{shop}</div>
          </div>
        </Link>
      ))}
    </div>
  );
}

export function Bubbles({ items }: { items: Array<{ href: string; img: string; label: string }> }) {
  return (
    <div className="kb-noscroll flex gap-4 overflow-x-auto px-4 pt-6 md:justify-center md:gap-9 md:px-14 md:pt-10">
      {items.map((b) => (
        <Link key={b.label} href={b.href} className="w-[70px] flex-none text-center md:w-[110px]">
          <div className="mx-auto flex h-[64px] w-[64px] items-center justify-center overflow-hidden rounded-full border border-[var(--kb-line)] bg-white md:h-[104px] md:w-[104px]">
            <SmartProductImage src={b.img} alt="" className="kb-cut h-[78%] w-[78%] object-contain" />
          </div>
          <div className="kb-mono mt-2 text-[8.5px] leading-tight md:text-[10.5px]">{b.label}</div>
        </Link>
      ))}
    </div>
  );
}

export function Chips({ label, items }: { label?: string; items: Array<{ href: string; label: string; on?: boolean }> }) {
  return (
    <div className="kb-noscroll flex items-center gap-2 overflow-x-auto whitespace-nowrap px-4 pt-6 md:gap-2.5 md:px-14 md:pt-9">
      {label ? <span className="kb-mono mr-2 text-[9px] text-[#8A8378] md:text-[10.5px]">{label}</span> : null}
      {items.map((c) => (
        <Link
          key={c.label}
          href={c.href}
          className={`kb-mono flex-none rounded-full border px-4 py-2.5 text-[10px] md:px-5 md:text-[10.5px] ${
            c.on ? "border-[var(--kb-ink)] bg-[var(--kb-ink)] text-[#F3EFE7]" : "border-[#C9C3B8]"
          }`}
        >
          {c.label}
        </Link>
      ))}
    </div>
  );
}

/** "Choose your model": the 5 biggest models + a sixth "All models" tile. All from panel data. */
export function ModelTiles({ groups, base, allHref, locale }: { groups: Group[]; base: string; allHref: string; locale?: string }) {
  const top = groups.slice(0, 5);
  const rest = groups.length - top.length;
  return (
    <div>
      <p className="kb-mono mb-3 mt-6 text-center text-[10px] tracking-[.24em] text-[var(--kb-gold)] md:mb-4 md:mt-9 md:text-[11px]">
        Choose your model
      </p>
      <div className="grid grid-cols-3 gap-1.5 px-3 md:grid-cols-6 md:gap-3 md:px-14">
        {top.map((g) => (
          <Link
            key={g.key}
            href={`${base}/${g.key}`}
            className="relative flex h-[214px] flex-col items-center justify-end overflow-hidden rounded-[4px] border border-[var(--kb-line)] pb-3.5 md:h-[250px] md:pb-5"
            style={{ background: "radial-gradient(120% 80% at 50% 30%,#FFFFFF,#EEEBE5 70%)" }}
          >
            <SmartProductImage src={g.cover.coverImage} alt="" className="kb-cut absolute left-[12%] top-5 h-[120px] w-[76%] object-contain md:h-[150px]" />
            <div className="kb-serif text-[11px] italic text-[var(--kb-gold)]">{t(locale, "Discover")}</div>
            <div className="kb-serif mt-0.5 px-1 text-center text-[15px] leading-tight md:text-[20px]">{arText(g.label, locale)}</div>
          </Link>
        ))}
        <Link
          href={allHref}
          className="flex h-[214px] flex-col justify-end rounded-[4px] bg-[#1E3B30] p-3.5 text-[#F3EFE7] md:h-[250px] md:p-5"
        >
          <div className="kb-serif text-[11px] italic text-[#C9A96E] md:text-[14px]">{t(locale, "Discover")}</div>
          <div className="kb-serif mt-1 text-[17px] leading-tight md:text-[24px]">{t(locale, "All models")}</div>
          {rest > 0 ? <div className="kb-mono mt-2.5 text-[9px] text-[#C9CFC9] md:text-[10.5px]">+{rest} {locale === "ar" ? "المزيد ←" : "more →"}</div> : null}
        </Link>
      </div>
    </div>
  );
}

export function WhatsAppBand({ title, text, locale }: { title?: string; text?: string; locale?: string }) {
  const ar = locale === "ar";
  title = title || (ar ? "لم تجد قطعتك؟" : "Can’t find your piece?");
  text = text || (ar ? "أرسل لنا الموديل والمقاس واللون. نجدها ونوصلها إليك." : "Send us the model, size and colour. We find it and deliver it to you.");
  return (
    <div className="mx-3 mt-6 rounded-[4px] bg-[#13213A] px-5 py-6 text-[#F3EFE7] md:mx-14 md:mt-12 md:flex md:items-center md:px-14 md:py-11">
      <div className="md:flex-1">
        <div className="kb-mono text-[9px] tracking-[.2em] text-[#C9A96E] md:text-[11px]">{ar ? "توفير خاص" : "Private sourcing"}</div>
        <div className="kb-serif mt-2 text-[24px] md:text-[38px]">{title}</div>
        <p className="mt-2 text-[13px] text-[#C9CCD4] md:text-[15px]">{text}</p>
      </div>
      <a
        href="https://wa.me/905306044763"
        className="kb-mono mt-4 flex h-[46px] items-center justify-center rounded-full bg-[var(--kb-green)] px-9 text-[10.5px] md:mt-0"
      >
        {ar ? "أرسل عبر واتساب" : "Send on WhatsApp"}
      </a>
    </div>
  );
}

export const coverOf = (p: Product) => p.coverImage;
