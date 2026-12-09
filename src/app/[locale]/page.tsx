import { setRequestLocale } from "next-intl/server";
import { commerce } from "@/lib/commerce";
import { TuckStageHero } from "@/components/stage/TuckStageHero";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const heroProducts = await commerce.getHeroProducts();

  return <TuckStageHero heroProducts={heroProducts} />;
}
