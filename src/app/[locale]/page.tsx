import { setRequestLocale } from "next-intl/server";
import { headers } from "next/headers";
import { commerce } from "@/lib/commerce";
import { TuckStageHero } from "@/components/stage/TuckStageHero";

export const dynamic = "force-dynamic";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const requestHeaders = await headers();
  const userAgent = requestHeaders.get("user-agent") || "";
  const initialMobile = /(android|iphone|ipad|ipod|mobile|windows phone)/i.test(
    userAgent
  );
  const heroProducts = await commerce.getHeroProducts();

  return <TuckStageHero heroProducts={heroProducts} initialMobile={initialMobile} />;
}
