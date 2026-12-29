import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { Check, Clock, Eye, Home, MessageCircle, Package, Sparkles, Wallet } from "lucide-react";

const WA = "https://wa.me/905306044763";
const PAY = "cash, card, Apple Pay, Google Pay, payment link, crypto, PayPal or Tabby";

export const metadata: Metadata = {
  title: "About us · A private house in Dubai & Istanbul",
  description:
    "KBCHRONO: timepieces, rare bags and fine jewellery. Brand new, full set in the original box. Same-day delivery in Dubai, Abu Dhabi and Istanbul, free express worldwide, pay on delivery.",
};

const FAQ: Array<[string, string]> = [
  ["Are the pieces brand new?", "Yes. Every piece is brand new and unworn, delivered full set in its original box with all box contents."],
  ["Can I see the piece before paying?", "Yes. You pay on delivery, after you check the piece. We can also show it to you on a live video call first."],
  ["How fast is delivery?", "Same-day hand delivery in Dubai, Abu Dhabi and Istanbul. Everywhere else we ship free with express courier services, delivered in 4–5 days."],
  ["Which payment methods do you accept?", "Cash, credit card, Apple Pay, Google Pay, payment link, crypto, PayPal and Tabby."],
  ["Do you ship to my country?", "Yes, we ship worldwide with free express shipping. Message us on WhatsApp for details for your country."],
  ["Can you find a piece that isn't on the site?", "Yes. Send us the model, colour and size on WhatsApp and we will source it for you. Pieces sourced on order are delivered with an invoice."],
  ["Can I visit a boutique?", "Yes, by appointment. Our boutiques are in Business Bay, Dubai (Nobles Tower) and Bebek, Istanbul (Vezirköşkü Sokak). Message us on WhatsApp to book your visit."],
];

const Row = ({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) => (
  <div className="flex items-start gap-3.5 border-b border-[var(--kb-line)] py-4">
    <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-[#16140F] text-[#C9A96E]">{icon}</span>
    <div>
      <div className="text-[15px] font-semibold md:text-[16px]">{title}</div>
      <div className="mt-0.5 text-[13.5px] leading-relaxed text-[var(--kb-muted)] md:text-[14.5px]">{text}</div>
    </div>
  </div>
);

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="pb-24">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0E0D0B] px-5 pb-8 pt-24 text-[#F3EFE7] md:px-14 md:pb-14 md:pt-32">
        <div className="relative mx-auto h-[200px] max-w-[560px] md:h-[300px]">
          {/* eslint-disable @next/next/no-img-element */}
          <img src="/about/kelly.webp" alt="Kelly Dépêches" className="absolute bottom-2 left-0 w-[34%]" />
          <img src="/about/rm.webp" alt="Richard Mille" className="absolute left-1/2 top-0 h-full -translate-x-1/2 object-contain" />
          <img src="/about/birkin.webp" alt="Birkin" className="absolute bottom-2 right-0 w-[31%]" />
          {/* eslint-enable @next/next/no-img-element */}
        </div>
        <div className="mx-auto mt-8 max-w-[560px]">
          <div className="kb-mono text-[10px] text-[#C9A96E] md:text-[11px]">The House</div>
          <h1 className="kb-serif mt-2 text-[34px] leading-[1.12] md:text-[52px]">A private house in Dubai &amp; Istanbul.</h1>
          <p className="mt-3 text-[13.5px] text-[#BDB6A8] md:text-[15px]">Timepieces · Rare bags · Fine jewellery</p>
        </div>
      </section>

      <div className="mx-auto max-w-[620px] px-5 md:px-0">
        {/* Promise */}
        <section className="pt-8">
          <div className="kb-mono text-[10px] text-[var(--kb-gold)]">Our promise</div>
          <Row icon={<Sparkles size={15} />} title="Brand new & full set" text="Every piece arrives in its original box with full box contents." />
          <Row icon={<Clock size={15} />} title="Same-day delivery" text="Dubai, Abu Dhabi, Istanbul. Free express worldwide, delivered in 4–5 days." />
          <Row icon={<Wallet size={15} />} title="Pay on delivery" text={`${PAY[0].toUpperCase()}${PAY.slice(1)}.`} />
        </section>

        {/* Trust */}
        <section className="pt-12">
          <div className="kb-mono text-[10px] text-[var(--kb-gold)]">About us</div>
          <h2 className="kb-serif mt-2 text-[28px] leading-tight md:text-[36px]">Why clients buy from KBCHRONO</h2>
          <div className="mt-5 grid grid-cols-2 gap-px bg-[var(--kb-line)]">
            {[
              ["2", "Boutiques", "Dubai · Istanbul"],
              ["Same day", "Hand delivery", "in 3 cities"],
              ["100%", "Brand new", "in original box"],
              ["Free", "Express shipping", "worldwide"],
            ].map(([a, b, c]) => (
              <div key={b} className="bg-[var(--kb-bg)] px-3 py-5 text-center">
                <div className="kb-serif text-[26px] md:text-[30px]">{a}</div>
                <div className="mt-1 text-[11.5px] leading-snug text-[var(--kb-muted)]">{b}<br />{c}</div>
              </div>
            ))}
          </div>
          <div className="mt-3">
            <Row icon={<Eye size={15} />} title="See it before you pay" text="Check the piece at delivery or on a live video call, then pay." />
            <Row icon={<Package size={15} />} title="Full set, sealed" text="Box, papers, dust bag and all box contents included." />
            <Row icon={<MessageCircle size={15} />} title="Real people, fast replies" text="WhatsApp in English, Arabic, Turkish or Russian, within minutes." />
            <Row icon={<Home size={15} />} title="Visit us" text="Boutiques in Business Bay, Dubai and Bebek, Istanbul, by appointment." />
          </div>
        </section>

        {/* How it works */}
        <section className="pt-12">
          <div className="kb-mono text-[10px] text-[var(--kb-gold)]">How it works</div>
          {[
            ["Choose your piece", "on the site, or send us a model."],
            ["Message us on WhatsApp", "— we reply in minutes."],
            ["Delivered today", "— full set, in its original box."],
            ["Check it, then pay", `— ${PAY}.`],
          ].map(([a, b], i) => (
            <div key={a} className="mt-4 flex gap-3 text-[14px] md:text-[15px]">
              <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full border border-[var(--kb-gold)] text-[12px] font-bold text-[var(--kb-gold)]">{i + 1}</span>
              <div className="pt-0.5"><b>{a}</b> {b}</div>
            </div>
          ))}
        </section>

        {/* Boutiques */}
        <section className="pt-12">
          <div className="kb-mono text-[10px] text-[var(--kb-gold)]">Boutiques · by appointment</div>
          {[
            { city: "Dubai", country: "UAE", addr: "Nobles Tower, Business Bay", map: "https://maps.google.com/?q=Nobles+Tower+Business+Bay+Dubai", color: "#00843D", btn: "#0D5C33", border: "#D3DFD5", glow: "rgba(0,132,61,.20),rgba(0,132,61,.05) 45%", line: "linear-gradient(90deg,#EF3340 0 12%,#00843D 12% 50%,#FFFFFF 50% 75%,#111111 75%)" },
            { city: "Istanbul", country: "Türkiye", addr: "Vezirköşkü Sokak, Bebek", map: "https://maps.google.com/?q=Vezirk%C3%B6%C5%9Fk%C3%BC+Sokak+Bebek+Istanbul", color: "#C8102E", btn: "#A50D1E", border: "#EAD2D2", glow: "rgba(227,10,23,.17),rgba(227,10,23,.04) 45%", line: "#E30A17" },
          ].map((b) => (
            <div key={b.city} className="relative mt-3 overflow-hidden rounded-[4px] border p-4 pb-5 md:p-5" style={{ borderColor: b.border, background: `radial-gradient(120% 140% at 100% 0%, ${b.glow}, #FAF8F3 70%)` }}>
              <div className="kb-mono text-[10px] tracking-[.24em]" style={{ color: b.color }}>{b.city} · {b.country}</div>
              <div className="kb-serif mt-1.5 text-[21px] md:text-[23px]">{b.addr}</div>
              <div className="mt-1 text-[12.5px] text-[var(--kb-muted)]">By appointment · Same-day delivery</div>
              <div className="mt-3.5 flex gap-2">
                <a href={b.map} className="kb-mono flex h-11 flex-1 items-center justify-center border border-[var(--kb-ink)] text-[10.5px]">Map</a>
                <a href={`${WA}?text=${encodeURIComponent(`Hello KBCHRONO, I would like to book a visit to your ${b.city} boutique.`)}`} className="kb-mono flex h-11 flex-1 items-center justify-center text-[10.5px] text-white" style={{ background: b.btn }}>Book a visit</a>
              </div>
              <div className="absolute inset-x-0 bottom-0 h-[3px]" style={{ background: b.line }} />
            </div>
          ))}
        </section>

        {/* FAQ */}
        <section className="pt-12">
          <div className="kb-mono text-[10px] text-[var(--kb-gold)]">Questions</div>
          <h2 className="kb-serif mt-2 text-[26px] md:text-[32px]">Before you buy</h2>
          <div className="mt-3">
            {FAQ.map(([q, a], i) => (
              <details key={q} open={i < 1} className="group border-b border-[var(--kb-line)] py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[14.5px] font-semibold md:text-[15.5px]">
                  {q}
                  <span className="text-[18px] font-normal text-[var(--kb-gold)] group-open:hidden">+</span>
                  <span className="hidden text-[18px] font-normal text-[var(--kb-gold)] group-open:inline">−</span>
                </summary>
                <p className="mt-3 border-l-2 border-[var(--kb-gold)] bg-white/50 px-3.5 py-3 text-[13.5px] leading-relaxed text-[var(--kb-muted)] md:text-[14.5px]">{a}</p>
              </details>
            ))}
          </div>
          <a href={WA} className="kb-mono mt-6 flex h-13 items-center justify-center gap-2 bg-[var(--kb-green)] py-4 text-[11px] text-white">
            <Check size={14} /> Still a question? Ask on WhatsApp
          </a>
        </section>
      </div>
    </div>
  );
}
