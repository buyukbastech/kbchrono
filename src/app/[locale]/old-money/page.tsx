import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { commerce } from "@/lib/commerce";
import { OldMoneyClient } from "@/components/worlds/OldMoneyClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: "Old Money — The Editorial",
    description: "Three editorial chapters and a ten-piece capsule wardrobe in camel, navy, cream, and bottle green.",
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
