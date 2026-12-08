import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "kbchrono privacy and data protection notice.",
};

export default async function PrivacyPage({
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
          <h1 className="headline-display">Privacy Policy</h1>
        </div>
        <div className="space-y-4 text-sm opacity-80 leading-relaxed">
          <p>
            kbchrono treats client inquiries and private consultation details with strict confidentiality.
          </p>
          <p>
            Analytics: Yandex Metrika (counter 111394495) is used to measure site performance. Contact inquiries initiated via WhatsApp or email are handled directly by our client concierge.
          </p>
          <p className="font-mono text-xs opacity-65">
            [TODO: Insert full legal entity name, registered address, and UAE PDPL / GDPR / KVKK compliance clauses.]
          </p>
        </div>
      </article>
    </div>
  );
}
