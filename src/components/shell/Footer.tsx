"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useStage } from "@/components/providers/StageProvider";
import { CURRENCIES, type CurrencyCode } from "@/lib/currency";

/**
 * Editorial Footer with full-width cropped KBCHRONO wordmark at bottom edge.
 */
export function Footer() {
  const t = useTranslations("footer");
  const tNav = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const { currency, setCurrency } = useStage();

  const switchLocale = (nextLocale: string) => {
    const segments = pathname.split("/");
    if (segments[1] && ["en", "ar", "tr"].includes(segments[1])) {
      segments[1] = nextLocale;
      router.push(segments.join("/") || `/${nextLocale}`);
    } else {
      router.push(`/${nextLocale}`);
    }
  };

  return (
    <footer className="hairline-t pt-20 overflow-hidden">
      <div className="mx-auto max-w-stage px-5 lg:px-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 pb-16">
          {/* Shop */}
          <div className="space-y-3">
            <p className="small-caps-label opacity-50 mb-4">{t("shop")}</p>
            <Link href={`/${locale}/collections`} className="block text-sm opacity-80 hover:opacity-100">{tNav("collections")}</Link>
            <Link href={`/${locale}/rare-bags`} className="block text-sm opacity-80 hover:opacity-100">{tNav("rareBags")}</Link>
            <Link href={`/${locale}/jewellery`} className="block text-sm opacity-80 hover:opacity-100">{tNav("jewellery")}</Link>
            <Link href={`/${locale}/old-money`} className="block text-sm opacity-80 hover:opacity-100">{tNav("oldMoney")}</Link>
            <Link href={`/${locale}/personalization`} className="block text-sm opacity-80 hover:opacity-100">{tNav("personalization")}</Link>
          </div>

          {/* Client Care */}
          <div className="space-y-3">
            <p className="small-caps-label opacity-50 mb-4">{t("clientCare")}</p>
            <Link href={`/${locale}/faq`} className="block text-sm opacity-80 hover:opacity-100">{t("faq")}</Link>
            <Link href={`/${locale}/delivery-returns`} className="block text-sm opacity-80 hover:opacity-100">{t("deliveryReturns")}</Link>
            <Link href={`/${locale}/privacy`} className="block text-sm opacity-80 hover:opacity-100">{t("privacy")}</Link>
            <Link href={`/${locale}/terms`} className="block text-sm opacity-80 hover:opacity-100">{t("terms")}</Link>
          </div>

          {/* The House */}
          <div className="space-y-3">
            <p className="small-caps-label opacity-50 mb-4">{t("theHouse")}</p>
            <Link href={`/${locale}/about`} className="block text-sm opacity-80 hover:opacity-100">{tNav("about")}</Link>
            <Link href={`/${locale}/contact`} className="block text-sm opacity-80 hover:opacity-100">{t("contact")}</Link>
            <a
              href="https://www.instagram.com/chrono.kb/"
              target="_blank"
              rel="noopener noreferrer"
              className="block text-sm opacity-80 hover:opacity-100"
            >
              Instagram (@chrono.kb)
            </a>
          </div>

          {/* Contact & Salons */}
          <div className="space-y-3">
            <p className="small-caps-label opacity-50 mb-4">{t("contact")}</p>
            <p className="text-sm opacity-80">{t("dubai")}</p>
            <p className="text-sm opacity-80">{t("istanbul")}</p>
            <a href="tel:+905306044763" className="block font-mono text-xs opacity-80 hover:opacity-100">
              +90 530 604 47 63
            </a>
            <a href="mailto:info@kbchrono.com" className="block font-mono text-xs opacity-80 hover:opacity-100">
              info@kbchrono.com
            </a>
          </div>
        </div>

        {/* Meta strip: language, currency, rights */}
        <div className="hairline-t py-6 flex flex-wrap items-center justify-between gap-4 text-xs opacity-65">
          <p>{t("rights")}</p>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 font-mono text-[11px]">
              {(["en", "ar", "tr"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => switchLocale(l)}
                  className={locale === l ? "underline underline-offset-4 opacity-100" : "opacity-60 hover:opacity-100"}
                >
                  {l === "ar" ? "العربية" : l.toUpperCase()}
                </button>
              ))}
            </div>
            <select
              aria-label="Footer currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="bg-transparent font-mono text-[11px] uppercase hairline-all px-2 py-1"
              style={{ color: "var(--scene-fg)" }}
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c} className="bg-[#0B0B0C] text-[#F3EFE7]">
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Full-width wordmark cropped cleanly at bottom edge */}
      <div
        aria-hidden="true"
        className="w-full overflow-hidden select-none leading-none text-center -mb-[0.18em] pt-4"
      >
        <span
          className="font-display block uppercase tracking-[-0.03em] whitespace-nowrap"
          style={{
            fontSize: "clamp(64px, 16.2vw, 260px)",
            opacity: 0.14,
          }}
        >
          KBCHRONO
        </span>
      </div>
    </footer>
  );
}
