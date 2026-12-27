import type { Product } from "@/lib/commerce/types";

/** Next Limited Edition drop. Change the date for each new drop; the countdown hides itself once it has passed. */
export const NEXT_DROP = { at: "2027-01-09T20:00:00+04:00", title: "Drop N° 02" };

export const WA = "905306044763";
export const isLimited = (p: Product) => !!p.limited;
export const priceHidden = (p: Product) => !!p.limited?.hidePrice;
export const limitedNo = (p: Product) => (p.limited?.no ? `N° ${p.limited.no}${p.limited.of ? ` / ${p.limited.of}` : ""}` : "");

export function privateViewingHref(p: Product, url: string) {
  const no = limitedNo(p);
  return `https://wa.me/${WA}?text=${encodeURIComponent(
    `Hello KBCHRONO, I would like a private viewing of ${p.rawName}${no ? ` (Limited Edition ${no})` : " (Limited Edition)"}, in the boutique or by video call.\n${url}`
  )}`;
}

export const notifyDropHref = () =>
  `https://wa.me/${WA}?text=${encodeURIComponent("Hello KBCHRONO, please tell me on WhatsApp when the next Limited Edition drop opens.")}`;
