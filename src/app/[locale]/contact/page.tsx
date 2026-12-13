import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Phone, Mail, MapPin, MessageCircle } from "lucide-react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages.contact" });
  return {
    title: t("headline"),
    description: t("hours"),
  };
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "pages.contact" });
  const tFooter = await getTranslations({ locale, namespace: "footer" });

  const cards = [
    {
      icon: Phone,
      label: t("telephone"),
      value: "+90 530 604 47 63",
      href: "tel:+905306044763",
    },
    {
      icon: MessageCircle,
      label: t("whatsapp"),
      value: "+90 530 604 47 63",
      href: "https://wa.me/905306044763",
    },
    {
      icon: Mail,
      label: t("email"),
      value: "info@kbchrono.com",
      href: "mailto:info@kbchrono.com",
    },
    {
      icon: MapPin,
      label: t("dubaiSalon"),
      value: tFooter("dubai"),
      href: "https://maps.google.com/?q=Nobles+Tower+Business+Bay+Dubai",
    },
    {
      icon: MapPin,
      label: t("istanbulSalon"),
      value: tFooter("istanbul"),
      href: "https://maps.google.com/?q=Vezirköşkü+sokak+Bebek+İstanbul",
    },
  ];

  return (
    <div className="pt-32 pb-28 min-h-screen">
      <div className="mx-auto max-w-5xl px-5 lg:px-12 space-y-12">
        <div className="pb-10 hairline-b space-y-3">
          <p className="small-caps-label" style={{ color: "var(--scene-accent)" }}>
            {t("eyebrow")}
          </p>
          <h1 className="headline-display">{t("headline")}</h1>
          <p className="font-mono text-xs opacity-65">{t("hours")}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {cards.map((c) => {
            const Icon = c.icon;
            return (
              <a
                key={c.label}
                href={c.href}
                target={c.href.startsWith("http") ? "_blank" : undefined}
                rel={c.href.startsWith("http") ? "noopener noreferrer" : undefined}
                className="group p-8 hairline-all bg-[var(--scene-surface)] hover:border-[var(--scene-accent)] transition-colors space-y-4"
              >
                <Icon className="h-5 w-5" strokeWidth={1.25} style={{ color: "var(--scene-accent)" }} />
                <div>
                  <p className="small-caps-label opacity-55 mb-1">{c.label}</p>
                  <p className="font-display text-xl">{c.value}</p>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}
