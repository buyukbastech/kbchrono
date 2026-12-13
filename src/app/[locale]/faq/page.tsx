import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages.faq" });
  return {
    title: t("headline"),
  };
}

export default async function FaqPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "pages.faq" });
  const items = t.raw("items") as Array<{ q: string; a: string }>;

  return (
    <div className="pt-32 pb-28 min-h-screen">
      <div className="mx-auto max-w-3xl px-5 lg:px-12 space-y-10">
        <div className="pb-8 hairline-b space-y-3">
          <p className="small-caps-label" style={{ color: "var(--scene-accent)" }}>
            {t("eyebrow")}
          </p>
          <h1 className="headline-display">{t("headline")}</h1>
        </div>
        <div className="space-y-4">
          {items.map((item) => (
            <details key={item.q} className="group p-6 hairline-all bg-[var(--scene-surface)]">
              <summary className="cursor-pointer font-display text-xl list-none flex justify-between items-center gap-4">
                <span>{item.q}</span>
                <span className="font-mono text-xs opacity-50 group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="mt-4 text-sm opacity-75 leading-relaxed">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
