import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { commerce } from "@/lib/commerce";
import { RareBagsClient } from "@/components/worlds/RareBagsClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: "The Archive — Rare Bags",
    description: "Structured leather archive bags curated for collectors in Dubai and Istanbul.",
    alternates: {
      canonical: `/${locale}/rare-bags`,
      languages: { en: "/en/rare-bags", ar: "/ar/rare-bags", tr: "/tr/rare-bags" },
    },
  };
}

export default async function RareBagsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const products = await commerce.getProductsByWorld("rare-bags");
  return <RareBagsClient products={products} />;
}
