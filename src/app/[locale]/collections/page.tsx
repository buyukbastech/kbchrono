import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { commerce } from "@/lib/commerce";
import { CollectionsClient } from "@/components/catalog/CollectionsClient";
import type { SceneId } from "@/lib/scenes";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const tNav = await getTranslations({ locale, namespace: "nav" });
  const tBrand = await getTranslations({ locale, namespace: "brand" });
  return {
    title: tNav("collections"),
    description: tBrand("metaDescription"),
    alternates: {
      canonical: `/${locale}/collections`,
      languages: { en: "/en/collections", ar: "/ar/collections", tr: "/tr/collections" },
    },
  };
}

export default async function CollectionsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ scene?: string }>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  setRequestLocale(locale);

  const products = await commerce.getProductsByWorld("collections");
  const initialScene =
    sp.scene && ["MIDNIGHT", "SAHARA", "EMERALD", "OXBLOOD", "PEARL"].includes(sp.scene)
      ? (sp.scene as SceneId)
      : "all";

  return (
    <CollectionsClient
      products={products}
      initialWorld="collections"
      initialScene={initialScene}
    />
  );
}
