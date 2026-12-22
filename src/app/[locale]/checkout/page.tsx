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
  const tc = useTranslations("checkout");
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
          ? tc("errAuth")
          : rpcError.message.includes("account_blocked")
          ? tc("errBlocked")
          : tc("errGeneric")
      );
      return;
    }

    const no = String(data || "");
    setOrderNo(no);

    // 2) Send the confirmation to the concierge on WhatsApp
    const lines = [
      tc("waOrderTitle", { orderNo: no }),
      `${tc("waClient")}: ${customer.name} (${customer.phone}, ${customer.email})`,
      `${tc("waDelivery")}: ${customer.city} — ${customer.address}`,
      "",
      ...bag.map(
        (i) =>
          `- ${i.product.name} (${i.product.reference}) · ${i.variantLabel} × ${i.quantity} (${formatPrice(
            (i.product.priceUsd || 0) * i.quantity,
            currency,
            locale
          )})`
      ),
      giftWrap ? `${tc("waGiftWrap")}: ${tc("waYes")}${giftNote ? ` — "${giftNote}"` : ""}` : "",
      `${tc("waSubtotal")}: ${formattedSubtotal} (${currency})`,
    ]
      .filter(Boolean)
      .join("\n");
    window.open(buildWhatsAppUrl(lines), "_blank", "noopener,noreferrer");
  };

  if (orderNo) {
    const steps: Array<[string, string]> = [
      ["Order received", "Just now"],
      ["We confirm on WhatsApp", "Within 15 minutes"],
      ["Delivered to you", "In the original brand box"],
      ["Pay on delivery", "Cash, card, payment link, crypto or PayPal"],
    ];
    return (
      <div className="kb min-h-screen px-5 pb-24 pt-10 text-center md:pt-16">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#1F6B4A] text-[28px] text-white md:h-20 md:w-20">✓</div>
        <h1 className="kb-serif mt-5 text-[36px] leading-tight md:text-[60px]">
          Thank you{customer.name ? "," : "."} <i>{customer.name.split(" ")[0]}</i>
        </h1>
        <p className="mt-2 text-[14px] text-[var(--kb-muted)] md:text-[16px]">Your order is received.</p>
        <p className="mt-1 text-[18px]">شكراً لك</p>
        <div className="kb-mono mt-4 inline-block border border-[var(--kb-ink)] px-4 py-2 text-[11px]">Order {orderNo}</div>
        <div className="mx-auto mt-8 max-w-[1000px] border border-[var(--kb-line)] bg-white/50 p-5 text-left md:flex md:p-8 md:text-center">
          {steps.map(([t, s2], k) => (
            <div key={t} className="flex gap-3.5 py-2.5 md:block md:flex-1">
              <span className={`inline-flex h-8 w-8 flex-none items-center justify-center rounded-full font-mono text-[12px] md:h-10 md:w-10 ${k === 0 ? "bg-[#1F6B4A] text-white" : "border border-[var(--kb-ink)]"}`}>{k === 0 ? "✓" : k + 1}</span>
              <div className="md:mt-3">
                <div className="text-[15px]">{t}</div>
                <div className="text-[12.5px] text-[var(--kb-muted)]">{s2}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="mx-auto mt-6 flex max-w-[660px] flex-col gap-2.5 md:flex-row">
          <a href="https://wa.me/905306044763" className="kb-mono flex h-[52px] flex-1 items-center justify-center bg-[#1F6B4A] text-[11px] text-white">Chat with us on WhatsApp</a>
          <a href={`/${locale}`} className="kb-mono flex h-[52px] flex-1 items-center justify-center border border-[var(--kb-ink)] text-[11px]">Continue shopping</a>
        </div>
      </div>
    );
  }

  return (
    <div className="kb pt-12 pb-28 min-h-screen">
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
              {tc("loginRequired")}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => openAuth("login")}
                className="min-h-[48px] px-8 small-caps-label font-medium cursor-pointer"
                style={{ backgroundColor: "var(--scene-fg)", color: "var(--scene-bg)" }}
              >
                {tc("signIn")}
              </button>
              <button
                type="button"
                onClick={() => openAuth("register")}
                className="min-h-[48px] px-8 hairline-all small-caps-label cursor-pointer hover:border-[var(--scene-accent)]"
              >
                {tc("createAccount")}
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
              <p className="small-caps-label opacity-65">{tc("clientDetails")}</p>
              <input
                required
                placeholder={tc("fullName")}
                value={customer.name}
                onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                className="w-full h-12 bg-transparent px-4 text-sm hairline-all focus:border-[var(--scene-accent)] focus:outline-none"
              />
              <input
                required
                type="email"
                placeholder={tc("email")}
                value={customer.email}
                onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                className="w-full h-12 bg-transparent px-4 text-sm hairline-all focus:border-[var(--scene-accent)] focus:outline-none"
              />
              <input
                required
                placeholder={tc("phone")}
                value={customer.phone}
                onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                className="w-full h-12 bg-transparent px-4 text-sm hairline-all focus:border-[var(--scene-accent)] focus:outline-none"
              />
              <input
                required
                placeholder={tc("city")}
                value={customer.city}
                onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                className="w-full h-12 bg-transparent px-4 text-sm hairline-all focus:border-[var(--scene-accent)] focus:outline-none"
              />
              <textarea
                rows={3}
                placeholder={tc("address")}
                value={customer.address}
                onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                className="w-full bg-transparent p-4 text-sm hairline-all focus:border-[var(--scene-accent)] focus:outline-none"
              />

              <div className="p-4 hairline-all text-xs opacity-70">
                {tc("paymentNote")}
              </div>

              {error && <p className="text-xs text-red-400">{error}</p>}
              {orderNo && (
                <p className="text-xs" style={{ color: "var(--scene-accent)" }}>
                  {tc("orderConfirmed", { orderNo })}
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
              <p className="small-caps-label opacity-65">{tc("orderSummary")}</p>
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
