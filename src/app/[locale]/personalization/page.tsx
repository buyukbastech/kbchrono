import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { commerce } from "@/lib/commerce";
import { PersonalizationClient } from "@/components/worlds/PersonalizationClient";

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
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const products = await commerce.getProductsByWorld("personalization");
  return <PersonalizationClient products={products} />;
}
