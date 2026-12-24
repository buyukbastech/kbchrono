"use client";
/**
 * One place for marketing events. Meta Pixel / Google Analytics get them when their IDs are set
 * (see components/analytics/AdTracking.tsx); our own product counters (views, WhatsApp taps) go to /api/track.
 */
type Fn = (...a: unknown[]) => void;
const w = () => (typeof window === "undefined" ? undefined : (window as unknown as { fbq?: Fn; gtag?: Fn }));

const GA_NAME: Record<string, string> = { ViewContent: "view_item", AddToCart: "add_to_cart", Contact: "contact", Lead: "generate_lead", InitiateCheckout: "begin_checkout", Search: "search" };

export function track(event: "ViewContent" | "AddToCart" | "Contact" | "Lead" | "InitiateCheckout" | "Search", data: Record<string, unknown> = {}) {
  const win = w();
  if (!win) return;
  try { win.fbq?.("track", event, data); } catch {}
  try { win.gtag?.("event", GA_NAME[event] || event, data); } catch {}
}

/** Counts a product page view (once per visit) or a WhatsApp tap for the panel's statistics. */
export function countForPanel(id: string, kind: "view" | "wa") {
  if (typeof window === "undefined" || !id) return;
  const key = `kb-${kind}-${id}`;
  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
  } catch {}
  const body = JSON.stringify({ id, kind });
  try {
    if (navigator.sendBeacon) navigator.sendBeacon("/api/track", new Blob([body], { type: "application/json" }));
    else fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true });
  } catch {}
}
