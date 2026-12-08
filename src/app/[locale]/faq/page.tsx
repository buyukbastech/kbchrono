import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Frequently asked questions about kbchrono delivery, private viewings, and personalization.",
};

const FAQS = [
  {
    q: "Where are same-day delivery and cash on delivery available?",
    a: "Same-day delivery and cash on delivery are available in Dubai and Istanbul.",
  },
  {
    q: "How do I reserve a piece or arrange a private viewing?",
    a: "Select 'Reserve on WhatsApp' on any piece or contact our private concierge at +90 530 604 47 63.",
  },
  {
    q: "Can pieces be personalized in Arabic or Latin script?",
    a: "Yes. Use our live Personalization configurator to preview engraving in Arabic or Latin script and send your specification directly to the atelier.",
  },
  {
    q: "What are the international shipping terms, duties, and return window?",
    a: "[TODO: Confirm insured worldwide courier terms, duties/taxes policy, and return window.]",
  },
];

export default async function FaqPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="pt-32 pb-28 min-h-screen">
      <div className="mx-auto max-w-3xl px-5 lg:px-12 space-y-10">
        <div className="pb-8 hairline-b space-y-3">
          <p className="small-caps-label" style={{ color: "var(--scene-accent)" }}>
            Client Care
          </p>
          <h1 className="headline-display">Frequently Asked Questions</h1>
        </div>
        <div className="space-y-4">
          {FAQS.map((item) => (
            <details key={item.q} className="group p-6 hairline-all bg-[var(--scene-surface)]">
              <summary className="cursor-pointer font-display text-xl list-none flex justify-between items-center gap-4">
                <span>{item.q}</span>
                <span className="font-mono text-xs opacity-50 group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="mt-4 text-sm opacity-75 leading-relaxed">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
