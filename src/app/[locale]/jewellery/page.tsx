import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { commerce } from "@/lib/commerce";
import { JewelleryClient } from "@/components/worlds/JewelleryClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: "Jewellery — Light and Glint",
    description: "Fine jewellery pieces shaped for quiet daily wear, with interactive stack builder.",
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
