import { setRequestLocale } from "next-intl/server";
import { headers } from "next/headers";
import { commerce } from "@/lib/commerce";
import { TuckStageHero } from "@/components/stage/TuckStageHero";
import { PopularProductsRail } from "@/components/stage/PopularProductsRail";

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

  const [heroProducts, allProducts] = await Promise.all([
    commerce.getHeroProducts(),
    commerce.getAllProducts(),
  ]);

  // Curated mix of popular pieces across worlds for the horizontal entrance rail
  const watches = allProducts.filter((p) => p.world === "collections").slice(0, 8);
  const bags = allProducts.filter((p) => p.world === "rare-bags").slice(0, 4);
  const oldMoney = allProducts.filter((p) => p.world === "old-money").slice(0, 4);
  const jewellery = allProducts.filter((p) => p.world === "jewellery").slice(0, 4);
  const popular = [...watches, ...bags, ...oldMoney, ...jewellery];

  return (
    <>
      <TuckStageHero heroProducts={heroProducts} initialMobile={initialMobile} />
      <PopularProductsRail products={popular} />
    </>
  );
}
