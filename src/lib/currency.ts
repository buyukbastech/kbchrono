export type CurrencyCode = "AED" | "USD" | "EUR" | "SAR" | "TRY";

export const CURRENCIES: CurrencyCode[] = ["AED", "USD", "EUR", "SAR", "TRY"];

/**
 * Indicative FX rates relative to USD (base prices in Supabase are in USD).
 * [TODO: Confirm live FX feed or fixed boutique price list per currency]
 */
export const USD_EXCHANGE_RATES: Record<CurrencyCode, number> = {
  USD: 1,
  AED: 3.6725,
  EUR: 0.92,
  SAR: 3.75,
  TRY: 38.5,
};

export function parseUsdPrice(raw: string | number | null | undefined): number | null {
  if (raw == null) return null;
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : null;
  const digits = String(raw).replace(/[^0-9]/g, "");
  if (!digits) return null;
  const num = Number(digits);
  return Number.isFinite(num) && num > 0 ? num : null;
}

/**
 * Formats a USD base amount into the chosen currency using Western digits (0-9)
 * across all locales (including Arabic per Section 10).
 */
export function formatPrice(
  usdAmount: number | null,
  currency: CurrencyCode,
  locale: string = "en",
  priceOnRequestLabel = "Price on request"
): string {
  if (usdAmount == null || usdAmount <= 0) return priceOnRequestLabel;
  const converted = Math.round(usdAmount * USD_EXCHANGE_RATES[currency]);
  const intlLocale =
    locale === "ar" ? "ar-AE-u-nu-latn" : locale === "tr" ? "tr-TR" : "en-AE";
  try {
    return new Intl.NumberFormat(intlLocale, {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(converted);
  } catch {
    return `${currency} ${converted.toLocaleString("en-US")}`;
  }
}
