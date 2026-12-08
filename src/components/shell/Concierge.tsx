"use client";

import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { MessageCircle } from "lucide-react";

export const WHATSAPP_NUMBER = "905306044763";

export function buildWhatsAppUrl(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/**
 * Discreet "Private Concierge" button bottom-end (bottom-right LTR, bottom-left RTL).
 */
export function Concierge() {
  const t = useTranslations("nav");
  const pathname = usePathname();

  const message = `Hello kbchrono concierge. I am viewing ${pathname} and would like private assistance.`;

  return (
    <a
      href={buildWhatsAppUrl(message)}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 end-6 z-40 inline-flex min-h-[44px] items-center gap-2.5 px-4 py-2.5 hairline-all backdrop-blur-md transition-all duration-200 hover:border-[var(--scene-accent)]"
      style={{
        backgroundColor: "color-mix(in srgb, var(--scene-bg) 82%, transparent)",
        color: "var(--scene-fg)",
      }}
      aria-label={t("concierge")}
    >
      <MessageCircle className="h-4 w-4" strokeWidth={1.25} style={{ color: "var(--scene-accent)" }} />
      <span className="hidden sm:inline small-caps-label">{t("concierge")}</span>
    </a>
  );
}
