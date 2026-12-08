import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { commerce } from "@/lib/commerce";
import { PersonalizationClient } from "@/components/worlds/PersonalizationClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: "Personalization — Live Atelier",
    description: "Live Latin and Arabic engraving configurator for watch casebacks, leather tags, and straps.",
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
