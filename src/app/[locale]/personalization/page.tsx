import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { commerce } from "@/lib/commerce";
import { PersonalizationView } from "@/components/kb/PartsFinder";
import { isPart } from "@/lib/kb/taxonomy";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "personalizationPage" });
  const tBrand = await getTranslations({ locale, namespace: "brand" });
  return {
    title: `${t("title")} — ${t("subtitle")}`,
    description: tBrand("metaDescription"),
    alternates: {
      canonical: `/${locale}/personalization`,
      languages: { en: "/en/personalization", ar: "/ar/personalization", tr: "/tr/personalization" },
    },
  };
}

export default async function PersonalizationPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams?: Promise<Record<string, string | undefined>>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const sp = (await searchParams) || {};
  const all = await commerce.getAllProducts();
  const pers = all.filter((p) => p.world === "personalization");
  const parts = pers.filter(isPart);
  // Custom watches: personalization pieces that are watches + any "custom-made" watch in Timepieces
  const customs = [
    ...pers.filter((p) => !isPart(p)),
    ...all.filter((p) => p.world === "collections" && /custom/i.test(p.rawName)),
  ];
  return <PersonalizationView parts={parts} customs={customs} tab={sp.tab === "parts" ? "parts" : "custom"} />;
}
