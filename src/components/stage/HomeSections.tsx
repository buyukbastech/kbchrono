"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Clock, ShieldCheck, MessageCircle, Package } from "lucide-react";
import { prefersReducedMotion } from "@/lib/motion";
import { buildWhatsAppUrl } from "@/components/shell/Concierge";

gsap.registerPlugin(ScrollTrigger);

/**
 * Section 6.2: Scrubbed Manifesto (words reveal 15% -> 100% opacity on scroll).
 */
export function ManifestoSection() {
  const t = useTranslations("home");
  const lines = [t("manifesto.0"), t("manifesto.1"), t("manifesto.2")];
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !sectionRef.current) return;
    const words = sectionRef.current.querySelectorAll(".manifesto-word");
    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { opacity: 0.15 },
        {
          opacity: 1,
          stagger: 0.08,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
            end: "bottom 55%",
            scrub: 1,
          },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="py-32 lg:py-44 hairline-t">
      <div className="mx-auto max-w-5xl px-5 lg:px-12 text-center space-y-2">
        {lines.map((line, lIdx) => (
          <p
            key={lIdx}
            className="font-display text-3xl sm:text-5xl lg:text-6xl leading-[1.15]"
          >
            {line.split(" ").map((word, wIdx) => (
              <span key={wIdx} className="manifesto-word inline-block me-[0.28em]">
                {word}
              </span>
            ))}
          </p>
        ))}
      </div>
    </section>
  );
}

/**
 * Section 6.3: Four Worlds expanding accordion panels.
 */
export function WorldsPanels() {
  const t = useTranslations("home.worlds");
  const locale = useLocale();
  const [hovered, setHovered] = useState<number | null>(null);

  const worlds = [
    {
      key: "collections",
      href: `/${locale}/collections`,
      title: t("collections.title"),
      note: t("collections.note"),
      image: "/showcase/diamond-timepiece.jpg",
    },
    {
      key: "rareBags",
      href: `/${locale}/rare-bags`,
      title: t("rareBags.title"),
      note: t("rareBags.note"),
      image: "/showcase/rare-handbag.jpg",
    },
    {
      key: "jewellery",
      href: `/${locale}/jewellery`,
      title: t("jewellery.title"),
      note: t("jewellery.note"),
      image: "/showcase/high-jewellery-bracelet.jpg",
    },
    {
      key: "oldMoney",
      href: `/${locale}/old-money`,
      title: t("oldMoney.title"),
      note: t("oldMoney.note"),
      image: "/showcase/bespoke-alligator-strap.jpg",
    },
  ];

  return (
    <section className="py-24 lg:py-32">
      <div className="mx-auto max-w-stage px-5 lg:px-12">
        <p className="small-caps-label mb-8" style={{ color: "var(--scene-accent)" }}>
          {t("eyebrow")}
        </p>

        <div className="flex flex-col lg:flex-row gap-3 lg:h-[72vh] min-h-[520px]">
          {worlds.map((w, idx) => {
            const isExpanded = hovered === idx;
            const flexVal =
              hovered === null ? 1 : isExpanded ? 2.1 : 0.7;

            return (
              <Link
                key={w.key}
                href={w.href}
                onMouseEnter={() => setHovered(idx)}
                onMouseLeave={() => setHovered(null)}
                style={{ flex: flexVal }}
                className="group relative min-h-[260px] lg:min-h-0 overflow-hidden hairline-all transition-[flex] duration-500 ease-kb-out flex flex-col justify-end p-6 lg:p-8 bg-[#0B0B0C] text-[#F3EFE7]"
              >
                <img
                  src={w.image}
                  alt={w.title}
                  className="absolute inset-0 h-full w-full object-cover opacity-55 transition-transform duration-700 ease-kb-out group-hover:scale-105 group-hover:opacity-75"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                <div className="relative z-10 space-y-1">
                  <span className="font-mono text-[10px] tracking-[0.2em] text-[#C9A96E]">
                    0{idx + 1}
                  </span>
                  <h3 className="font-display text-3xl lg:text-4xl">
                    {w.title}
                  </h3>
                  <p className="text-xs text-[#A9A39A]">{w.note}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/**
 * Section 6.7: Live Latin / Arabic SVG Engraving Teaser.
 */
export function PersonalizationTeaser() {
  const t = useTranslations("home.personalization");
  const locale = useLocale();
  const [text, setText] = useState(locale === "ar" ? "ك · ب" : "K · B");

  const isArabic = /[\u0600-\u06FF]/.test(text);

  return (
    <section className="py-28 lg:py-36 hairline-t">
      <div className="mx-auto max-w-stage px-5 lg:px-12 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        {/* Live engraved caseback SVG */}
        <div className="flex items-center justify-center p-10 sm:p-16 hairline-all bg-[var(--scene-surface)]">
          <svg
            viewBox="0 0 320 320"
            className="w-64 h-64 sm:w-80 sm:h-80"
            aria-label="Live engraving preview"
          >
            <defs>
              <radialGradient id="caseback-metal" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#3B3834" />
                <stop offset="55%" stopColor="#1A1918" />
                <stop offset="100%" stopColor="#0B0B0C" />
              </radialGradient>
              <filter id="engrave-emboss">
                <feDropShadow dx="0" dy="1" stdDeviation="0.6" floodColor="#000000" floodOpacity="0.9" />
                <feDropShadow dx="0" dy="-0.5" stdDeviation="0.4" floodColor="#F3EFE7" floodOpacity="0.35" />
              </filter>
            </defs>
            <circle cx="160" cy="160" r="144" fill="url(#caseback-metal)" stroke="#C9A96E" strokeOpacity="0.45" strokeWidth="1.5" />
            <circle cx="160" cy="160" r="126" fill="none" stroke="#F3EFE7" strokeOpacity="0.12" strokeWidth="1" />
            <text
              x="160"
              y="102"
              textAnchor="middle"
              fill="#C9A96E"
              fillOpacity="0.55"
              fontFamily="var(--font-mono)"
              fontSize="9"
              letterSpacing="4"
            >
              KBCHRONO · ATELIER
            </text>
            <text
              x="160"
              y="174"
              textAnchor="middle"
              direction={isArabic ? "rtl" : "ltr"}
              fill="#E5D5B2"
              filter="url(#engrave-emboss)"
              fontFamily={isArabic ? "var(--font-amiri)" : "var(--font-bodoni)"}
              fontSize={text.length > 8 ? "24" : "36"}
              letterSpacing={isArabic ? "0" : "4"}
            >
              {text || "K · B"}
            </text>
            <text
              x="160"
              y="228"
              textAnchor="middle"
              fill="#A9A39A"
              fillOpacity="0.5"
              fontFamily="var(--font-mono)"
              fontSize="8.5"
              letterSpacing="3"
            >
              DUBAI · ISTANBUL
            </text>
          </svg>
        </div>

        {/* Input & CTA */}
        <div className="space-y-6">
          <p className="small-caps-label" style={{ color: "var(--scene-accent)" }}>
            {t("eyebrow")}
          </p>
          <h2 className="headline-display">{t("headline")}</h2>
          <p className="text-sm sm:text-base opacity-75 max-w-md">{t("copy")}</p>

          <div className="max-w-sm space-y-4 pt-2">
            <input
              type="text"
              value={text}
              maxLength={14}
              onChange={(e) => setText(e.target.value)}
              placeholder={t("placeholder")}
              dir="auto"
              aria-label="Engraving initials"
              className="w-full h-12 bg-transparent px-4 font-display text-xl hairline-all focus:border-[var(--scene-accent)] focus:outline-none"
            />
            <Link
              href={`/${locale}/personalization`}
              className="inline-flex min-h-[48px] items-center px-8 small-caps-label font-medium transition-opacity hover:opacity-90"
              style={{
                backgroundColor: "var(--scene-fg)",
                color: "var(--scene-bg)",
              }}
            >
              {t("cta")}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Section 6.10: The Salon (Dubai & Istanbul private viewing).
 */
export function TheSalon() {
  const t = useTranslations("home.salon");

  return (
    <section className="relative min-h-[75vh] w-full flex items-end overflow-hidden bg-[#0B0B0C] text-[#F3EFE7]">
      <img
        src="/scenes/salon.jpg"
        alt="Private kbchrono salon in Dubai at dusk"
        className="absolute inset-0 h-full w-full object-cover opacity-70"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
      <div className="relative z-10 mx-auto w-full max-w-stage px-5 lg:px-12 py-20 space-y-5">
        <p className="small-caps-label text-[#C9A96E]">{t("eyebrow")}</p>
        <h2 className="headline-display">{t("headline")}</h2>
        <p className="text-sm sm:text-base text-[#D2CCC3] max-w-lg">{t("copy")}</p>
        <p className="font-mono text-[11px] text-[#A9A39A]">{t("hoursTodo")}</p>
        <div className="pt-2">
          <a
            href={buildWhatsAppUrl("Hello kbchrono concierge. I would like to book a private viewing.")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] items-center px-8 bg-[#F3EFE7] text-[#0B0B0C] small-caps-label font-medium hover:opacity-90"
          >
            {t("cta")}
          </a>
        </div>
      </div>
    </section>
  );
}

/**
 * Section 6.11: Service Promises (4 columns with thin line icons).
 */
export function ServicePromises() {
  const t = useTranslations("home.promises");
  const items = [
    { icon: Clock, title: t("p1.title"), copy: t("p1.copy") },
    { icon: ShieldCheck, title: t("p2.title"), copy: t("p2.copy") },
    { icon: MessageCircle, title: t("p3.title"), copy: t("p3.copy") },
    { icon: Package, title: t("p4.title"), copy: t("p4.copy") },
  ];

  return (
    <section className="py-24 hairline-t">
      <div className="mx-auto max-w-stage px-5 lg:px-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="space-y-3 p-6 hairline-all">
              <Icon className="h-5 w-5" strokeWidth={1.25} style={{ color: "var(--scene-accent)" }} />
              <h3 className="font-display text-xl">{item.title}</h3>
              <p className="text-xs sm:text-sm opacity-70 leading-relaxed">{item.copy}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/**
 * Section 6.12: Journal & Instagram (6 tiles).
 */
export function JournalGrid() {
  const t = useTranslations("home.journal");
  const tiles = [
    "/showcase/diamond-timepiece.jpg",
    "/showcase/rare-handbag.jpg",
    "/showcase/high-jewellery-bracelet.jpg",
    "/showcase/watch-case.jpg",
    "/showcase/signet-ring.jpg",
    "/showcase/birkin-croc.jpg",
  ];

  return (
    <section className="py-24 hairline-t">
      <div className="mx-auto max-w-stage px-5 lg:px-12">
        <div className="flex items-end justify-between gap-4 mb-10">
          <div className="space-y-2">
            <p className="small-caps-label" style={{ color: "var(--scene-accent)" }}>
              {t("eyebrow")}
            </p>
            <h2 className="headline-display">{t("headline")}</h2>
          </div>
          <a
            href="https://www.instagram.com/chrono.kb/"
            target="_blank"
            rel="noopener noreferrer"
            className="editorial-link font-mono text-xs tracking-[0.16em]"
          >
            {t("handle")}
          </a>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {tiles.map((src, idx) => (
            <a
              key={src}
              href="https://www.instagram.com/chrono.kb/"
              target="_blank"
              rel="noopener noreferrer"
              className="group relative aspect-[4/5] overflow-hidden hairline-all bg-[#0B0B0C]"
            >
              <img
                src={src}
                alt={`kbchrono journal ${idx + 1}`}
                loading="lazy"
                className="h-full w-full object-cover opacity-85 transition-transform duration-700 ease-kb-out group-hover:scale-105 group-hover:opacity-100"
              />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * Section 6.13: The Private List (one email field, zero discount pitch).
 */
export function PrivateList() {
  const t = useTranslations("home.privateList");
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setDone(true);
    setEmail("");
  };

  return (
    <section className="py-28 lg:py-36 hairline-t">
      <div className="mx-auto max-w-2xl px-5 text-center space-y-6">
        <p className="small-caps-label" style={{ color: "var(--scene-accent)" }}>
          {t("eyebrow")}
        </p>
        <h2 className="headline-display">{t("headline")}</h2>
        {done ? (
          <p className="font-mono text-xs tracking-[0.14em]" style={{ color: "var(--scene-accent)" }}>
            {t("confirmed")}
          </p>
        ) : (
          <form
            onSubmit={onSubmit}
            className="mx-auto flex max-w-md flex-col sm:flex-row gap-3 pt-2"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("placeholder")}
              className="h-12 flex-1 bg-transparent px-4 text-sm hairline-all focus:border-[var(--scene-accent)] focus:outline-none"
            />
            <button
              type="submit"
              className="h-12 px-8 small-caps-label font-medium transition-opacity hover:opacity-90"
              style={{
                backgroundColor: "var(--scene-fg)",
                color: "var(--scene-bg)",
              }}
            >
              {t("submit")}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
