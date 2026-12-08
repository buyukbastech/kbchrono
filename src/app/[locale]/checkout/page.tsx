"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { useStage } from "@/components/providers/StageProvider";
import { formatPrice } from "@/lib/currency";
import { buildWhatsAppUrl } from "@/components/shell/Concierge";

export default function CheckoutPage() {
  const t = useTranslations("bag");
  const locale = useLocale();
  const { bag, subtotalUsd, currency, giftWrap, giftNote } = useStage();

  const [customer, setCustomer] = useState({
    name: "",
    email: "",
    phone: "",
    city: "Dubai",
    address: "",
  });

  const formattedSubtotal = formatPrice(subtotalUsd, currency, locale);

  const onCompleteWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = [
      "kbchrono Order Confirmation Request",
      `Client: ${customer.name} (${customer.phone}, ${customer.email})`,
      `Delivery: ${customer.city} — ${customer.address}`,
      "",
      ...bag.map(
        (i) =>
          `- ${i.product.name} (${i.product.reference}) · ${i.variantLabel} × ${i.quantity} (${formatPrice(
            (i.product.priceUsd || 0) * i.quantity,
            currency,
            locale
          )})`
      ),
      giftWrap ? `Gift wrap: Yes${giftNote ? ` — "${giftNote}"` : ""}` : "",
      `Subtotal: ${formattedSubtotal} (${currency})`,
    ]
      .filter(Boolean)
      .join("\n");
    window.open(buildWhatsAppUrl(lines), "_blank", "noopener,noreferrer");
  };

  return (
    <div className="pt-32 pb-28 min-h-screen">
      <div className="mx-auto max-w-4xl px-5 lg:px-12 space-y-10">
        <div className="pb-8 hairline-b space-y-2">
          <p className="small-caps-label" style={{ color: "var(--scene-accent)" }}>
            kbchrono · {currency}
          </p>
          <h1 className="headline-display">{t("checkout")}</h1>
        </div>

        {bag.length === 0 ? (
          <div className="py-16 text-center space-y-5 hairline-all">
            <p className="text-sm opacity-75">{t("empty")}</p>
            <Link
              href={`/${locale}/collections`}
              className="inline-flex min-h-[46px] items-center px-8 hairline-all small-caps-label hover:border-[var(--scene-accent)]"
            >
              {t("explore")}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <form onSubmit={onCompleteWhatsApp} className="lg:col-span-7 space-y-4">
              <p className="small-caps-label opacity-65">Client Details (Guest Checkout)</p>
              <input
                required
                placeholder="Full name"
                value={customer.name}
                onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                className="w-full h-12 bg-transparent px-4 text-sm hairline-all focus:border-[var(--scene-accent)] focus:outline-none"
              />
              <input
                required
                type="email"
                placeholder="Email address"
                value={customer.email}
                onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                className="w-full h-12 bg-transparent px-4 text-sm hairline-all focus:border-[var(--scene-accent)] focus:outline-none"
              />
              <input
                required
                placeholder="WhatsApp / Phone"
                value={customer.phone}
                onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                className="w-full h-12 bg-transparent px-4 text-sm hairline-all focus:border-[var(--scene-accent)] focus:outline-none"
              />
              <input
                required
                placeholder="City / Country"
                value={customer.city}
                onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                className="w-full h-12 bg-transparent px-4 text-sm hairline-all focus:border-[var(--scene-accent)] focus:outline-none"
              />
              <textarea
                rows={3}
                placeholder="Delivery address (Same-day COD available in Dubai & Istanbul)"
                value={customer.address}
                onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                className="w-full bg-transparent p-4 text-sm hairline-all focus:border-[var(--scene-accent)] focus:outline-none"
              />

              <div className="p-4 hairline-all text-xs opacity-70">
                Online card gateway (Apple Pay / Google Pay): [TODO: Confirm payment provider integration]. Concierge WhatsApp & cash-on-delivery orders are live immediately.
              </div>

              <button
                type="submit"
                className="w-full min-h-[52px] small-caps-label font-medium hover:opacity-90"
                style={{
                  backgroundColor: "var(--scene-fg)",
                  color: "var(--scene-bg)",
                }}
              >
                {t("completeWhatsApp")}
              </button>
            </form>

            <aside className="lg:col-span-5 p-6 hairline-all bg-[var(--scene-surface)] space-y-5 h-fit">
              <p className="small-caps-label opacity-65">Order Summary</p>
              <div className="space-y-4">
                {bag.map((item) => (
                  <div key={item.key} className="flex justify-between gap-3 text-xs pb-3 hairline-b">
                    <div>
                      <p className="font-display text-sm">{item.product.name}</p>
                      <p className="font-mono opacity-60">
                        {item.product.reference} × {item.quantity}
                      </p>
                    </div>
                    <span className="font-mono tabular-nums">
                      {formatPrice((item.product.priceUsd || 0) * item.quantity, currency, locale)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between font-mono text-sm pt-2">
                <span>{t("subtotal")}</span>
                <span className="tabular-nums">{formattedSubtotal}</span>
              </div>
              <p className="text-[11px] opacity-60">{t("dutiesNote")}</p>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
