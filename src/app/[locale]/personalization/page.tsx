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
    ...all.filter((p) => p.world === "collections" && /custom/i.test(p.rawName)),
    ...pers.filter((p) => !isPart(p)),
  ];
  // Tile photos chosen together with Muhammed; if one is removed from the panel, the next suitable piece fills in.
  const byId = (id: string) => all.find((p) => p.id === id)?.coverImage;
  const customImgs = [
    byId("ba8662a4-944c-4694-9bff-6c72396e53ee") || customs[0]?.coverImage, // RM 35-03 Rafael Nadal White
    byId("8ed3a556-ee54-4745-8e0b-b5d37ec6c0e5") || customs[1]?.coverImage, // AP Royal Oak Chronograph 26240OR rose gold, blue dial
    byId("2fca1427-1f46-457f-8977-3106896e44c2") || customs[2]?.coverImage, // Patek Philippe Nautilus 5711/1R rose gold
  ].filter(Boolean) as string[];
  const partImgs = [
    byId("716d320e-2c0c-4d58-b8f8-cf1f919a332d") || parts[0]?.coverImage, // RM 11-03 straps, straight front-on
    (parts.find((p) => /volume ring/i.test(p.rawName)) || parts[1])?.coverImage,
  ].filter(Boolean) as string[];
  return (
    <PersonalizationView
      parts={parts}
      customs={customs}
      tab={sp.tab === "parts" ? "parts" : "custom"}
      customImgs={customImgs}
      partImgs={partImgs}
    />
  );
}
