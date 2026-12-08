import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "kbchrono terms of service and sale.",
};

export default async function TermsPage({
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
            Legal
          </p>
          <h1 className="headline-display">Terms & Conditions</h1>
        </div>
        <div className="space-y-4 text-sm opacity-80 leading-relaxed">
          <p>
            All pieces presented on kbchrono.com are subject to availability confirmation through our Dubai and Istanbul concierge.
          </p>
          <p className="font-mono text-xs opacity-65">
            [TODO: Insert complete commercial terms, governing law (UAE / Türkiye), warranty terms, and dispute resolution clause.]
          </p>
        </div>
      </article>
    </div>
  );
}
