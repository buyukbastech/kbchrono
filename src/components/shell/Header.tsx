"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Menu, X, Search, ShoppingBag, User as UserIcon } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useStage } from "@/components/providers/StageProvider";
import { CURRENCIES, type CurrencyCode } from "@/lib/currency";

/**
 * Ultra-minimal TUCK-inspired top navigation bar:
 * - Zero cluttered boxes, zero heavy borders, zero mega-menu panels
 * - Clean centered wordmark/links and discreet right Bag (count) + locale/currency
 */
export function Header() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const { currency, setCurrency, bagCount, setBagOpen, setSearchOpen } = useStage();
  const { user, openAuth } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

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

  return (
    <>
      <header
        className="absolute top-0 inset-x-0 z-50 h-20 flex items-center transition-colors duration-500"
        style={{ color: "var(--scene-fg)" }}
      >
        <div className="mx-auto w-full max-w-stage flex items-center justify-between px-5 lg:px-12">
          {/* Left: Wordmark (desktop) / Menu icon (mobile) */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="flex h-10 w-10 items-center justify-center lg:hidden"
              aria-label={t("menu")}
            >
              <Menu className="h-5 w-5" strokeWidth={1.25} />
            </button>
            <Link
              href={`/${locale}`}
              className="font-mono text-[11px] tracking-[0.32em] uppercase font-medium"
            >
              KBCHRONO
            </Link>
          </div>

          {/* Center: Clean ultra-minimal nav links */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Primary">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="font-mono text-[10px] tracking-[0.22em] uppercase opacity-70 hover:opacity-100 transition-opacity"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right: Search icon, Locale, Currency, Bag icon */}
          <div className="flex items-center gap-2 sm:gap-5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={t("search")}
              className="flex h-11 w-11 items-center justify-center opacity-75 hover:opacity-100 transition-opacity cursor-pointer"
            >
              <Search className="h-4 w-4" strokeWidth={1.35} />
            </button>

            <div className="hidden md:flex items-center gap-2 font-mono text-[10px] tracking-[0.14em]">
              {(["en", "ar", "tr"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => switchLocale(l)}
                  className={`cursor-pointer transition-opacity ${
                    locale === l ? "opacity-100 underline underline-offset-4" : "opacity-45 hover:opacity-90"
                  }`}
                >
                  {l === "ar" ? "AR" : l.toUpperCase()}
                </button>
              ))}
            </div>

            <select
              aria-label="Currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="hidden sm:block bg-transparent font-mono text-[10px] tracking-[0.14em] uppercase opacity-70 hover:opacity-100 cursor-pointer focus:outline-none"
              style={{ color: "var(--scene-fg)" }}
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c} className="bg-[#0B0B0C] text-[#F3EFE7]">
                  {c}
                </option>
              ))}
            </select>

            {user ? (
              <Link
                href={`/${locale}/account`}
                aria-label={user.email || t("signIn")}
                title={user.email || undefined}
                className="relative flex h-11 w-11 items-center justify-center opacity-85 hover:opacity-100 transition-opacity cursor-pointer"
              >
                <UserIcon className="h-4 w-4" strokeWidth={1.35} />
                <span className="absolute top-2.5 end-2.5 h-1.5 w-1.5 rounded-full bg-[#C9A96E]" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => openAuth("login")}
                aria-label={t("signIn")}
                title={t("signIn")}
                className="flex h-11 w-11 items-center justify-center opacity-75 hover:opacity-100 transition-opacity cursor-pointer"
              >
                <UserIcon className="h-4 w-4" strokeWidth={1.35} />
              </button>
            )}

            <button
              type="button"
              onClick={() => setBagOpen(true)}
              aria-label={`${t("bag")} (${bagCount})`}
              className="relative flex h-11 w-11 items-center justify-center opacity-85 hover:opacity-100 transition-opacity cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" strokeWidth={1.35} />
              {bagCount > 0 && (
                <span
                  className="absolute top-1.5 end-1 min-w-[16px] h-[16px] px-1 rounded-full flex items-center justify-center font-mono text-[9px] font-semibold tabular-nums leading-none"
                  style={{
                    backgroundColor: "var(--scene-fg)",
                    color: "var(--scene-bg)",
                  }}
                >
                  {bagCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Clean Minimal Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-[150] flex flex-col justify-between p-6 lg:hidden"
          style={{ backgroundColor: "#0B0B0C", color: "#F3EFE7" }}
          role="dialog"
          aria-modal="true"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs tracking-[0.32em] uppercase">
              KBCHRONO
            </span>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="p-2"
              aria-label={t("close")}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex flex-col gap-6">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="font-sans font-light text-2xl tracking-[0.18em] uppercase border-b border-white/10 pb-4"
              >
                {item.label}
              </Link>
            ))}
            {user ? (
              <Link
                href={`/${locale}/account`}
                onClick={() => setMobileOpen(false)}
                className="font-sans font-light text-xl tracking-[0.18em] uppercase text-[#C9A96E] pt-2"
              >
                {user.email}
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openAuth("login");
                }}
                className="text-start font-sans font-light text-xl tracking-[0.18em] uppercase text-[#C9A96E] pt-2"
              >
                {t("signIn")}
              </button>
            )}
          </div>

          <div className="flex items-center justify-between pt-4 font-mono text-xs">
            <div className="flex gap-4">
              {(["en", "ar", "tr"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => {
                    switchLocale(l);
                    setMobileOpen(false);
                  }}
                  className={locale === l ? "underline opacity-100" : "opacity-50"}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
            <select
              aria-label="Mobile currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="bg-transparent border border-white/20 px-2 py-1 text-xs"
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c} className="bg-[#0B0B0C]">
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
    </>
  );
}
