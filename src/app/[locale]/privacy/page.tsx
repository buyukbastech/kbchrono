import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages.privacy" });
  return {
    title: t("headline"),
  };
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "pages.privacy" });

  return (
    <div className="pt-32 pb-28 min-h-screen">
      <article className="mx-auto max-w-3xl px-5 lg:px-12 space-y-8">
        <div className="pb-8 hairline-b space-y-3">
          <p className="small-caps-label" style={{ color: "var(--scene-accent)" }}>
            {t("eyebrow")}
          </p>
          <h1 className="headline-display">{t("headline")}</h1>
        </div>
        <div className="space-y-4 text-sm opacity-80 leading-relaxed">
          <p>{t("p1")}</p>
          <p>{t("p2")}</p>
        </div>
      </article>
    </div>
  );
}
