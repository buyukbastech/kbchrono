/**
 * Prices are stored in USD in the panel. Every visitor sees their own
 * country's currency (decided from the visitor's location, no switcher).
 * Rates are indicative and rounded so prices look clean.
 */
export type CurrencyCode =
  | "USD"
  | "AED"
  | "SAR"
  | "QAR"
  | "KWD"
  | "BHD"
  | "OMR"
  | "EUR"
  | "GBP"
  | "CHF"
  | "TRY";

export const CURRENCIES: CurrencyCode[] = [
  "USD",
  "AED",
  "SAR",
  "QAR",
  "KWD",
  "BHD",
  "OMR",
  "EUR",
  "GBP",
  "CHF",
  "TRY",
];

/** USD → currency. AED/SAR/QAR/BHD/OMR are pegged; the rest are updated by hand or by a daily job. */
export const USD_EXCHANGE_RATES: Record<CurrencyCode, number> = {
  USD: 1,
  AED: 3.6725,
  SAR: 3.75,
  QAR: 3.64,
  KWD: 0.307,
  BHD: 0.376,
  OMR: 0.385,
  EUR: 0.934,
  GBP: 0.784,
  CHF: 0.871,
  TRY: 51.4,
};

/** Currencies that float (the Gulf ones are pegged to the dollar and never change). */
export const FLOATING: CurrencyCode[] = ["EUR", "GBP", "CHF", "TRY", "KWD"];

/** Applies today's market rates (from /api/rates). Ignores anything absurd so a bad feed can't break prices. */
export function applyLiveRates(rates: Partial<Record<string, number>> | null | undefined): boolean {
  if (!rates) return false;
  let changed = false;
  for (const c of FLOATING) {
    const v = Number(rates[c]);
    const base = USD_EXCHANGE_RATES[c];
    if (Number.isFinite(v) && v > 0 && v > base * 0.6 && v < base * 1.6 && v !== base) {
      USD_EXCHANGE_RATES[c] = v;
      changed = true;
    }
  }
  return changed;
}

/** Rounding step per currency so prices look like a boutique price list. */
const ROUND_STEP: Record<CurrencyCode, number> = {
  USD: 10,
  AED: 50,
  SAR: 50,
  QAR: 50,
  KWD: 5,
  BHD: 5,
  OMR: 5,
  EUR: 10,
  GBP: 10,
  CHF: 10,
  TRY: 1000,
};

const SYMBOL: Partial<Record<CurrencyCode, string>> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  TRY: "₺",
};

const EUROZONE = [
  "AT", "BE", "HR", "CY", "EE", "FI", "FR", "DE", "GR", "IE", "IT", "LV", "LT",
  "LU", "MT", "NL", "PT", "SK", "SI", "ES", "MC", "SM", "VA", "AD", "ME", "XK",
];

export function currencyForCountry(country: string | null | undefined): CurrencyCode {
  const c = String(country || "").toUpperCase();
  if (c === "AE") return "AED";
  if (c === "SA") return "SAR";
  if (c === "QA") return "QAR";
  if (c === "KW") return "KWD";
  if (c === "BH") return "BHD";
  if (c === "OM") return "OMR";
  if (c === "GB") return "GBP";
  if (c === "CH" || c === "LI") return "CHF";
  if (c === "TR") return "TRY";
  if (EUROZONE.includes(c)) return "EUR";
  return "USD";
}

export function parseUsdPrice(raw: string | number | null | undefined): number | null {
  if (raw == null) return null;
  if (typeof raw === "number") return Number.isFinite(raw) && raw > 0 ? raw : null;
  const digits = String(raw).replace(/[^0-9]/g, "");
  if (!digits) return null;
  const num = Number(digits);
  return Number.isFinite(num) && num > 0 ? num : null;
}

export function convertUsd(usdAmount: number, currency: CurrencyCode): number {
  const step = ROUND_STEP[currency] || 1;
  return Math.max(step, Math.round((usdAmount * USD_EXCHANGE_RATES[currency]) / step) * step);
}

/**
 * Formats a USD base amount in the visitor's currency, Western digits in every locale.
 * Empty price → "Price on request".
 */
export function formatPrice(
  usdAmount: number | null,
  currency: CurrencyCode,
  _locale: string = "en",
  priceOnRequestLabel = "Price on request"
): string {
  if (usdAmount == null || usdAmount <= 0) return priceOnRequestLabel;
  const value = convertUsd(usdAmount, currency).toLocaleString("en-US");
  const sym = SYMBOL[currency];
  return sym ? `${sym} ${value}` : `${currency} ${value}`;
}
