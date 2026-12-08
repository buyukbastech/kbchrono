import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";

export const metadata: Metadata = {
  title: "Delivery & Returns",
  description: "Dubai and Istanbul same-day delivery, cash on delivery, and international shipping terms.",
};

export default async function DeliveryReturnsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="pt-32 pb-28 min-h-screen">
      <article className="mx-auto max-w-3xl px-5 lg:px-12 space-y-8">
        <div className="pb-8 hairline-b space-y-3">
          <p className="small-caps-label" style={{ color: "var(--scene-accent)" }}>
            Client Care
          </p>
          <h1 className="headline-display">Delivery & Returns</h1>
        </div>
        <div className="space-y-4 text-sm sm:text-base opacity-80 leading-relaxed">
          <p>
            <strong>Dubai & Istanbul:</strong> Same-day courier delivery and cash on delivery are available within Dubai and Istanbul.
          </p>
          <p>
            <strong>International Destinations:</strong> [TODO: Confirm insured courier partners, transit times, and whether duties and taxes are included or payable on arrival.]
          </p>
          <p>
            <strong>Returns & Exchanges:</strong> [TODO: Confirm return eligibility window, unworn condition requirements, and non-returnable personalized items policy.]
          </p>
        </div>
      </article>
    </div>
  );
}
