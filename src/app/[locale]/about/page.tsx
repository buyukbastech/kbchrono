import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";

export const metadata: Metadata = {
  title: "The House",
  description: "About kbchrono — a private luxury house in Dubai and Istanbul.",
};

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="pt-32 pb-28 min-h-screen">
      <article className="mx-auto max-w-3xl px-5 lg:px-12 space-y-10">
        <div className="space-y-3 pb-10 hairline-b">
          <p className="small-caps-label" style={{ color: "var(--scene-accent)" }}>
            The House
          </p>
          <h1 className="headline-display">Time, kept beautifully.</h1>
        </div>
        <p className="text-base sm:text-lg leading-relaxed opacity-85">
          kbchrono is a private house in Dubai and Istanbul dedicated to timepieces, rare archive bags, fine jewellery, tailored wardrobe pieces, and bespoke personalization.
        </p>
        <p className="text-sm sm:text-base leading-relaxed opacity-75">
          We keep few things. Each piece is selected for proportion, material integrity, and quiet longevity. Consultations are arranged directly through our private concierge in English, Arabic, and Turkish.
        </p>
        <div className="p-6 hairline-all font-mono text-xs opacity-65">
          [TODO: Confirm documented founding year and house provenance notes before publication.]
        </div>
      </article>
    </div>
  );
}
