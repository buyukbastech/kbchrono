import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

/**
 * Custom 404 page: a horological watch dial stopped at 4:04.
 * "This hour is not in our collection."
 */
export default function LocaleNotFound() {
  const t = useTranslations("notFound");
  const locale = useLocale();

  // 4:04 -> hour hand at 122 deg, minute hand at 24 deg
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 py-32 text-center gap-8">
      <svg
        width="180"
        height="180"
        viewBox="0 0 180 180"
        aria-label="Watch stopped at 4:04"
      >
        <circle
          cx="90"
          cy="90"
          r="82"
          fill="none"
          stroke="var(--scene-hairline)"
          strokeWidth="1.25"
        />
        <circle
          cx="90"
          cy="90"
          r="72"
          fill="none"
          stroke="var(--scene-accent)"
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        {Array.from({ length: 12 }).map((_, i) => (
          <line
            key={i}
            x1="90"
            y1="16"
            x2="90"
            y2={i % 3 === 0 ? "26" : "21"}
            stroke="var(--scene-fg)"
            strokeOpacity={i % 3 === 0 ? 0.85 : 0.35}
            strokeWidth={i % 3 === 0 ? 1.5 : 1}
            transform={`rotate(${i * 30} 90 90)`}
          />
        ))}
        {/* Hour hand at 4:04 (122 deg) */}
        <line
          x1="90"
          y1="90"
          x2="90"
          y2="46"
          stroke="var(--scene-fg)"
          strokeWidth="2.2"
          strokeLinecap="round"
          transform="rotate(122 90 90)"
        />
        {/* Minute hand at 4:04 (24 deg) */}
        <line
          x1="90"
          y1="90"
          x2="90"
          y2="30"
          stroke="var(--scene-accent)"
          strokeWidth="1.5"
          strokeLinecap="round"
          transform="rotate(24 90 90)"
        />
        <circle cx="90" cy="90" r="3.5" fill="var(--scene-accent)" />
      </svg>

      <div className="space-y-3">
        <p className="font-mono text-sm tracking-[0.28em]" style={{ color: "var(--scene-accent)" }}>
          {t("code")}
        </p>
        <h1 className="headline-display">{t("headline")}</h1>
      </div>

      <Link
        href={`/${locale}/collections`}
        className="inline-flex min-h-[48px] items-center px-8 hairline-all small-caps-label hover:border-[var(--scene-accent)]"
      >
        {t("cta")}
      </Link>
    </div>
  );
}
