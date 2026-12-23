"use client";
import { useStage } from "@/components/providers/StageProvider";
import { formatPrice } from "@/lib/currency";
import { useLocale } from "next-intl";
import { t } from "@/lib/kb/ar";

export function Price({ usd, className }: { usd: number | null; className?: string }) {
  const { currency } = useStage();
  const locale = useLocale();
  return <span className={className}>{formatPrice(usd, currency, locale, t(locale, "Price on request"))}</span>;
}
