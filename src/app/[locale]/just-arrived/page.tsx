import { lite } from "@/lib/commerce/lite";
import { setRequestLocale } from "next-intl/server";
import { commerce } from "@/lib/commerce";
import { Title, WhatsAppBand } from "@/components/kb/Blocks";
import { ShopGrid } from "@/components/kb/ShopGrid";

export const dynamic = "force-dynamic";
export const metadata = { title: "Just arrived" };

/** Newest pieces first (the panel's upload order). */
export default async function JustArrived({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const all = await commerce.getAllProducts();
  const fresh = all.filter((p) => p.world !== "personalization").slice(0, 48);
  return (
    <div className="kb pb-16">
      <Title top="New in our Dubai stock" big="Just arrived" sub="Updated every day" />
      <ShopGrid products={fresh.map(lite)} facets={["brand"]} label="NEW" />
      <WhatsAppBand />
    </div>
  );
}
