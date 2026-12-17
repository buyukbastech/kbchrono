import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { commerce } from "@/lib/commerce";
import { JewelleryClient } from "@/components/worlds/JewelleryClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "jewelleryPage" });
  const tBrand = await getTranslations({ locale, namespace: "brand" });
  return {
    title: `${t("title")} — ${t("subtitle")}`,
    description: tBrand("metaDescription"),
    alternates: {
      canonical: `/${locale}/jewellery`,
      languages: { en: "/en/jewellery", ar: "/ar/jewellery", tr: "/tr/jewellery" },
    },
  };
}

export default async function JewelleryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const products = await commerce.getProductsByWorld("jewellery");
  return <JewelleryClient products={products} />;
}
