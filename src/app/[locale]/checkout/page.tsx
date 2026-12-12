"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useStage } from "@/components/providers/StageProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { formatPrice } from "@/lib/currency";
import { buildWhatsAppUrl } from "@/components/shell/Concierge";
import { getSupabaseBrowser } from "@/lib/supabaseBrowser";

export default function CheckoutPage() {
  const t = useTranslations("bag");
  const locale = useLocale();
  const { bag, subtotalUsd, currency, giftWrap, giftNote } = useStage();
  const { user, ready, openAuth } = useAuth();

  const [customer, setCustomer] = useState({
    name: "",
    email: "",
    phone: "",
    city: "Dubai",
    address: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderNo, setOrderNo] = useState<string | null>(null);

  // Prefill from the signed-in account
  useEffect(() => {
    if (!user) return;
    setCustomer((c) => ({
      ...c,
      name: c.name || String(user.user_metadata?.full_name || ""),
      email: c.email || user.email || "",
      phone: c.phone || String(user.user_metadata?.phone || ""),
    }));
  }, [user]);

  const formattedSubtotal = formatPrice(subtotalUsd, currency, locale);

  const onCompleteWhatsApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      openAuth("login");
      return;
    }
    setBusy(true);
    setError(null);

    // 1) Save the order to the database (server rejects anonymous / blocked users)
    const { data, error: rpcError } = await getSupabaseBrowser().rpc(
      "place_order",
      {
        p_customer_name: customer.name,
        p_customer_email: customer.email,
        p_customer_phone: customer.phone,
        p_delivery_city: customer.city,
        p_delivery_address: customer.address,
        p_currency: currency,
        p_gift_wrap: giftWrap,
        p_gift_note: giftNote,
        p_items: bag.map((i) => ({
          product_id: i.product.id,
          product_ref: i.product.reference,
          product_name: i.product.rawName || i.product.name,
          variant_label: i.variantLabel,
          size: i.size || null,
          quantity: i.quantity,
          unit_price_usd: i.product.priceUsd || 0,
        })),
      }
    );
    setBusy(false);

    if (rpcError) {
      setError(
        rpcError.message.includes("not_authenticated")
          ? "Please sign in to place an order."
          : rpcError.message.includes("account_blocked")
          ? "This account cannot place orders. Please contact the concierge."
          : "Your order could not be saved. Please try again or contact the concierge."
      );
      return;
    }

    const no = String(data || "");
    setOrderNo(no);

    // 2) Send the confirmation to the concierge on WhatsApp
    const lines = [
      `kbchrono Order ${no}`,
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

        {!ready ? null : !user ? (
          <div className="py-16 px-6 text-center space-y-5 hairline-all">
            <p className="text-sm opacity-80 max-w-md mx-auto">
              Orders can only be placed by signed-in clients. Please sign in, or create an account if you do not have one yet.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => openAuth("login")}
                className="min-h-[48px] px-8 small-caps-label font-medium cursor-pointer"
                style={{ backgroundColor: "var(--scene-fg)", color: "var(--scene-bg)" }}
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => openAuth("register")}
                className="min-h-[48px] px-8 hairline-all small-caps-label cursor-pointer hover:border-[var(--scene-accent)]"
              >
                Create account
              </button>
            </div>
          </div>
        ) : bag.length === 0 ? (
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
              <p className="small-caps-label opacity-65">Client Details</p>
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

              {error && <p className="text-xs text-red-400">{error}</p>}
              {orderNo && (
                <p className="text-xs" style={{ color: "var(--scene-accent)" }}>
                  Order {orderNo} received. Our concierge will confirm it on WhatsApp.
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-[52px] small-caps-label font-medium hover:opacity-90 disabled:opacity-60"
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
