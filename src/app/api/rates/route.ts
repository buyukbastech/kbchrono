import { USD_EXCHANGE_RATES, FLOATING } from "@/lib/currency";

export const runtime = "nodejs";
export const revalidate = 3600;

/** Today's USD rates for the floating currencies, refreshed every hour from a public feed. Falls back to the built-in rates. */
export async function GET() {
  const out: Record<string, number> = {};
  try {
    const r = await fetch("https://open.er-api.com/v6/latest/USD", { next: { revalidate: 3600 } });
    const j = await r.json();
    if (j?.result === "success" && j.rates) {
      for (const c of FLOATING) if (Number(j.rates[c]) > 0) out[c] = Number(j.rates[c]);
    }
  } catch {}
  for (const c of FLOATING) if (!out[c]) out[c] = USD_EXCHANGE_RATES[c];
  return Response.json(
    { rates: out, updated: new Date().toISOString() },
    { headers: { "Cache-Control": "public, max-age=1800, s-maxage=3600, stale-while-revalidate=86400" } }
  );
}
