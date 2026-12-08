"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import {
  Search,
  ShoppingBag,
  Heart,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  Menu,
  X,
  MessageCircle,
} from "lucide-react";
import { useStage } from "@/components/providers/StageProvider";
import { CURRENCIES, type CurrencyCode } from "@/lib/currency";
import { buildWhatsAppUrl } from "./Concierge";

const LOCALES = [
  { code: "en", label: "EN" },
  { code: "ar", label: "العربية" },
  { code: "tr", label: "TR" },
] as const;

export function Header() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const {
    scene,
    toggleDayNight,
    currency,
    setCurrency,
    bagCount,
    setBagOpen,
    wishlist,
    setSearchOpen,
    soundOn,
    toggleSound,
    catalogPreview,
  } = useStage();

  const [scrolled, setScrolled] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMegaOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const switchLocale = (nextLocale: string) => {
    if (nextLocale === locale) return;
    const segments = pathname.split("/");
    if (segments[1] && ["en", "ar", "tr"].includes(segments[1])) {
      segments[1] = nextLocale;
      router.push(segments.join("/") || `/${nextLocale}`);
    } else {
      router.push(`/${nextLocale}${pathname}`);
    }
  };

  const navItems = [
    { label: t("collections"), href: `/${locale}/collections` },
    { label: t("rareBags"), href: `/${locale}/rare-bags` },
    { label: t("jewellery"), href: `/${locale}/jewellery` },
    { label: t("oldMoney"), href: `/${locale}/old-money` },
    { label: t("personalization"), href: `/${locale}/personalization` },
  ];

  const isLight = scene === "PEARL" || scene === "SAHARA";

  return (
    <>
      <header
        onMouseLeave={() => setMegaOpen(false)}
        className="fixed top-0 inset-x-0 z-50 transition-all duration-300 ease-kb-out"
        style={{
          backgroundColor:
            scrolled || megaOpen
              ? "color-mix(in srgb, var(--scene-bg) 86%, transparent)"
              : "transparent",
          backdropFilter: scrolled || megaOpen ? "blur(16px)" : "none",
          borderBottom:
            scrolled || megaOpen
              ? "1px solid var(--scene-hairline)"
              : "1px solid transparent",
          color: "var(--scene-fg)",
        }}
      >
        <div className="mx-auto flex h-20 max-w-stage items-center justify-between px-5 lg:px-12">
          {/* Left: Worlds nav (desktop) / Menu button (mobile) */}
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="flex h-11 w-11 items-center justify-center lg:hidden"
              aria-label={t("menu")}
            >
              <Menu className="h-5 w-5" strokeWidth={1.25} />
            </button>

            <nav className="hidden lg:flex items-center gap-6" aria-label="Primary">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onMouseEnter={() => setMegaOpen(true)}
                  onFocus={() => setMegaOpen(true)}
                  className="editorial-link small-caps-label py-2 transition-opacity hover:opacity-100 opacity-85"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Center: Wordmark */}
          <Link
            href={`/${locale}`}
            className="absolute left-1/2 -translate-x-1/2 font-display text-lg sm:text-xl tracking-[0.34em] uppercase"
            aria-label="kbchrono home"
          >
            KBCHRONO
          </Link>

          {/* Right: Search, Language, Currency, Wishlist, Bag, Day/Night, Sound */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex h-11 w-11 items-center justify-center opacity-80 hover:opacity-100 transition-opacity"
              aria-label={t("search")}
            >
              <Search className="h-4 w-4" strokeWidth={1.25} />
            </button>

            {/* Language switcher (desktop) */}
            <div className="hidden xl:flex items-center gap-1.5 px-2 hairline-all h-8">
              {LOCALES.map((l, idx) => (
                <span key={l.code} className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => switchLocale(l.code)}
                    className={`font-mono text-[10px] tracking-[0.12em] transition-opacity ${
                      locale === l.code
                        ? "opacity-100 underline underline-offset-4"
                        : "opacity-50 hover:opacity-90"
                    }`}
                  >
                    {l.label}
                  </button>
                  {idx < LOCALES.length - 1 && (
                    <span className="opacity-25 text-[10px]">|</span>
                  )}
                </span>
              ))}
            </div>

            {/* Currency selector (desktop) */}
            <select
              aria-label="Currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="hidden md:block h-8 bg-transparent px-2 font-mono text-[10px] tracking-[0.14em] uppercase hairline-all cursor-pointer focus:outline-none"
              style={{ color: "var(--scene-fg)" }}
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c} className="bg-[#0B0B0C] text-[#F3EFE7]">
                  {c}
                </option>
              ))}
            </select>

            {/* Wishlist indicator */}
            <Link
              href={`/${locale}/collections?saved=1`}
              className="hidden sm:flex h-11 w-10 items-center justify-center relative opacity-80 hover:opacity-100"
              aria-label={t("wishlist")}
            >
              <Heart className="h-4 w-4" strokeWidth={1.25} />
              {wishlist.length > 0 && (
                <span className="absolute top-2.5 end-1.5 font-mono text-[9px]">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Bag */}
            <button
              type="button"
              onClick={() => setBagOpen(true)}
              className="flex h-11 items-center gap-1.5 px-2 opacity-90 hover:opacity-100"
              aria-label={t("bag")}
            >
              <ShoppingBag className="h-4 w-4" strokeWidth={1.25} />
              <span className="font-mono text-[11px] tabular-nums">
                ({bagCount})
              </span>
            </button>

            {/* Sun / Moon Day-Night Override */}
            <button
              type="button"
              onClick={toggleDayNight}
              className="hidden sm:flex h-11 w-10 items-center justify-center opacity-75 hover:opacity-100"
              aria-label="Toggle day and night theme"
              title="Day / Night"
            >
              {isLight ? (
                <Moon className="h-4 w-4" strokeWidth={1.25} />
              ) : (
                <Sun className="h-4 w-4" strokeWidth={1.25} />
              )}
            </button>

            {/* Sound Toggle (off by default) */}
            <button
              type="button"
              onClick={toggleSound}
              className="hidden lg:flex h-11 w-9 items-center justify-center opacity-60 hover:opacity-100"
              aria-label="Toggle subtle mechanical sound"
              title={soundOn ? "Sound on" : "Sound off"}
            >
              {soundOn ? (
                <Volume2 className="h-3.5 w-3.5" strokeWidth={1.25} />
              ) : (
                <VolumeX className="h-3.5 w-3.5" strokeWidth={1.25} />
              )}
            </button>
          </div>
        </div>

        {/* ── Mega Menu (300ms clip-path reveal) ── */}
        <div
          className="hidden lg:block overflow-hidden transition-[clip-path,opacity] duration-300 ease-kb-out"
          style={{
            clipPath: megaOpen
              ? "inset(0 0 0% 0)"
              : "inset(0 0 100% 0)",
            opacity: megaOpen ? 1 : 0,
            pointerEvents: megaOpen ? "auto" : "none",
            backgroundColor: "var(--scene-bg)",
            borderTop: "1px solid var(--scene-hairline)",
          }}
        >
          <div className="mx-auto max-w-stage px-12 py-10 grid grid-cols-12 gap-8">
            <div className="col-span-2 space-y-3">
              <p className="small-caps-label opacity-50">By World</p>
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block text-sm opacity-80 hover:opacity-100 transition-opacity"
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <div className="col-span-2 space-y-3">
              <p className="small-caps-label opacity-50">By Tone</p>
              {["MIDNIGHT", "SAHARA", "EMERALD", "OXBLOOD", "PEARL"].map((tone) => (
                <Link
                  key={tone}
                  href={`/${locale}/collections?scene=${tone}`}
                  className="block font-mono text-xs tracking-[0.14em] opacity-80 hover:opacity-100"
                >
                  {tone}
                </Link>
              ))}
            </div>
            <div className="col-span-2 space-y-3">
              <p className="small-caps-label opacity-50">The House</p>
              <Link href={`/${locale}/about`} className="block text-sm opacity-80 hover:opacity-100">
                {t("about")}
              </Link>
              <Link href={`/${locale}/contact`} className="block text-sm opacity-80 hover:opacity-100">
                {t("contact")}
              </Link>
              <Link href={`/${locale}/faq`} className="block text-sm opacity-80 hover:opacity-100">
                FAQ
              </Link>
              <Link href={`/${locale}/delivery-returns`} className="block text-sm opacity-80 hover:opacity-100">
                Delivery & Returns
              </Link>
            </div>

            {/* New arrivals preview strip */}
            <div className="col-span-6">
              <p className="small-caps-label opacity-50 mb-4">{t("newThisWeek")}</p>
              <div className="grid grid-cols-3 gap-4">
                {catalogPreview.slice(0, 3).map((item) => (
                  <Link
                    key={item.id}
                    href={`/${locale}/watch/${item.slug}`}
                    className="group block p-3 hairline-all transition-colors hover:border-[var(--scene-accent)]"
                  >
                    <div className="aspect-square flex items-center justify-center p-3 mb-2">
                      <img
                        src={item.coverImage}
                        alt={item.name}
                        className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <p className="font-mono text-[10px] opacity-55">{item.reference}</p>
                    <p className="font-display text-sm truncate">{item.name}</p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ── Full-Screen Mobile Menu (40ms stagger + fixed bottom bar) ── */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-[150] flex flex-col justify-between lg:hidden"
          style={{ backgroundColor: "var(--scene-bg)", color: "var(--scene-fg)" }}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile menu"
        >
          <div className="flex h-20 items-center justify-between px-5 hairline-b">
            <span className="font-display text-base tracking-[0.34em] uppercase">
              KBCHRONO
            </span>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="flex h-11 w-11 items-center justify-center"
              aria-label={t("close")}
            >
              <X className="h-5 w-5" strokeWidth={1.25} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-10 flex flex-col justify-center gap-6">
            {[...navItems, { label: t("about"), href: `/${locale}/about` }, { label: t("contact"), href: `/${locale}/contact` }].map(
              (item, idx) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="font-display text-3xl tracking-tight hairline-b pb-4 transition-opacity hover:opacity-70"
                  style={{ transitionDelay: `${idx * 40}ms` }}
                >
                  {item.label}
                </Link>
              )
            )}

            {/* Language + Currency row */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
              <div className="flex items-center gap-4">
                {LOCALES.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => switchLocale(l.code)}
                    className={`font-mono text-xs tracking-[0.16em] ${
                      locale === l.code
                        ? "underline underline-offset-4 opacity-100"
                        : "opacity-55"
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-3">
                <select
                  aria-label="Currency"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                  className="h-9 bg-transparent px-2.5 font-mono text-xs hairline-all"
                  style={{ color: "var(--scene-fg)" }}
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c} className="bg-[#0B0B0C] text-[#F3EFE7]">
                      {c}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={toggleDayNight}
                  className="flex h-9 w-9 items-center justify-center hairline-all"
                  aria-label="Toggle day and night theme"
                >
                  {isLight ? (
                    <Moon className="h-4 w-4" strokeWidth={1.25} />
                  ) : (
                    <Sun className="h-4 w-4" strokeWidth={1.25} />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Fixed thumb-reach Concierge + Bag bar */}
          <div className="grid grid-cols-2 hairline-t">
            <a
              href={buildWhatsAppUrl("Hello kbchrono concierge. I would like private assistance.")}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[56px] items-center justify-center gap-2 small-caps-label border-e"
            >
              <MessageCircle className="h-4 w-4" strokeWidth={1.25} />
              <span>{t("concierge")}</span>
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setBagOpen(true);
              }}
              className="flex min-h-[56px] items-center justify-center gap-2 small-caps-label"
            >
              <ShoppingBag className="h-4 w-4" strokeWidth={1.25} />
              <span>
                {t("bag")} ({bagCount})
              </span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
