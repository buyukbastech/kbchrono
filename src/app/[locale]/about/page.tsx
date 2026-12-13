import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages.about" });
  return {
    title: t("eyebrow"),
    description: t("p1"),
  };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "pages.about" });

  return (
    <div className="pt-32 pb-28 min-h-screen">
      <article className="mx-auto max-w-3xl px-5 lg:px-12 space-y-10">
        <div className="space-y-3 pb-10 hairline-b">
          <p className="small-caps-label" style={{ color: "var(--scene-accent)" }}>
            {t("eyebrow")}
          </p>
          <h1 className="headline-display">{t("headline")}</h1>
        </div>
        <p className="text-base sm:text-lg leading-relaxed opacity-85">{t("p1")}</p>
        <p className="text-sm sm:text-base leading-relaxed opacity-75">{t("p2")}</p>
      </article>
    </div>
  );
}
