import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { commerce } from "@/lib/commerce";
import { OldMoneyClient } from "@/components/worlds/OldMoneyClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "oldMoneyPage" });
  const tBrand = await getTranslations({ locale, namespace: "brand" });
  return {
    title: `${t("title")} — ${t("subtitle")}`,
    description: tBrand("metaDescription"),
    alternates: {
      canonical: `/${locale}/old-money`,
      languages: { en: "/en/old-money", ar: "/ar/old-money", tr: "/tr/old-money" },
    },
  };
}

export default async function OldMoneyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const products = await commerce.getProductsByWorld("old-money");
  return <OldMoneyClient products={products} />;
}
