"use client";
import { useStage } from "@/components/providers/StageProvider";
import { formatPrice } from "@/lib/currency";

export function Price({ usd, className }: { usd: number | null; className?: string }) {
  const { currency } = useStage();
  return <span className={className}>{formatPrice(usd, currency)}</span>;
}
