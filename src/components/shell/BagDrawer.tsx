"use client";

import Link from "next/link";
import { useState } from "react";
import { useLocale } from "next-intl";
import { X } from "lucide-react";
import { useStage } from "@/components/providers/StageProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { formatPrice } from "@/lib/currency";
import { displayName } from "@/components/kb/ProductCard";

const WA = "905306044763";

/** The bag: pieces, delivery choice, gift in the brand's original box, total, then order. Nothing is paid now. */
export function BagDrawer() {
  const locale = useLocale();
  const { bag, bagOpen, setBagOpen, subtotalUsd, currency, removeFromBag, giftWrap, setGiftWrap, giftNote, setGiftNote } = useStage();
  const { user, openAuth } = useAuth();
  const [delivery, setDelivery] = useState<"delivery" | "boutique">("delivery");
  if (!bagOpen) return null;
  // Member welcome: 10% off straps & accessories only (never watches, bags or jewellery)
  const perkUsd = Math.round(
    bag
      .filter((i) => i.product.world === "accessories" || i.product.world === "personalization")
      .reduce((s, i) => s + (i.product.priceUsd || 0) * i.quantity, 0) * 0.1
  );
  const memberOff = user && perkUsd > 0 ? perkUsd : 0;
  const total = formatPrice(subtotalUsd - memberOff, currency);
  const msg = [
    "Hello KBCHRONO, I would like to order:",
    ...bag.map((i) => `- ${i.product.rawName}${i.size ? ` · Size ${i.size}` : ""} × ${i.quantity} (${formatPrice((i.product.priceUsd || 0) * i.quantity, currency)})`),
    delivery === "delivery" ? "Delivery to my address" : "I will visit the boutique",
    giftWrap ? `Gift in the original box${giftNote ? ` — card: "${giftNote}"` : ""}` : "",
    memberOff ? `Member 10% off straps & accessories: -${formatPrice(memberOff, currency)}` : "",
    `Total: ${total}`,
  ]
    .filter(Boolean)
    .join("\n");

  const opt = (key: typeof delivery, t: string, s: string) => (
    <button type="button" onClick={() => setDelivery(key)} className={`mt-2 flex w-full gap-3 border p-3.5 text-left ${delivery === key ? "border-[var(--kb-ink)] bg-white/50" : "border-[var(--kb-line)]"}`}>
      <span className="mt-0.5 flex h-4 w-4 flex-none items-center justify-center rounded-full border-[1.5px] border-[var(--kb-ink)]">
        {delivery === key ? <span className="h-2 w-2 rounded-full bg-[var(--kb-ink)]" /> : null}
      </span>
      <span>
        <span className="block text-[14.5px]">{t}</span>
        <span className="block text-[12px] text-[var(--kb-muted)]">{s}</span>
      </span>
    </button>
  );

  return (
    <div className="fixed inset-0 z-[160] flex justify-end bg-black/40" onClick={() => setBagOpen(false)} role="dialog" aria-modal="true">
      <aside className="kb flex h-full w-full max-w-[480px] flex-col overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 pt-5">
          <div>
            <div className="kb-mono text-[9.5px] text-[var(--kb-gold)]">Your bag · {bag.length} pieces</div>
            <h2 className="kb-serif mt-1 text-[32px]">Your bag</h2>
          </div>
          <button type="button" aria-label="Close" onClick={() => setBagOpen(false)}>
            <X size={22} strokeWidth={1.3} />
          </button>
        </div>
        {bag.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <p className="text-[15px] text-[var(--kb-muted)]">Your bag is empty.</p>
            <Link href={`/${locale}/collections`} onClick={() => setBagOpen(false)} className="kb-mono mt-6 inline-block border border-[var(--kb-ink)] px-8 py-4 text-[11px]">
              Continue shopping
            </Link>
          </div>
        ) : (
          <div className="px-5 pb-8">
            {bag.map((i) => (
              <div key={i.key} className="flex gap-3.5 border-b border-[var(--kb-line)] py-3.5">
                <div className="flex h-[110px] w-24 flex-none items-center justify-center border border-[var(--kb-line)] bg-[var(--kb-card)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={i.product.coverImage} alt="" className="kb-cut h-[90px] w-[84px] object-contain" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="kb-mono text-[9px] text-[var(--kb-gold)]">{i.product.brand}</div>
                  <div className="kb-serif mt-1 text-[16px] leading-tight">{displayName(i.product)}</div>
                  {i.size ? <div className="mt-1 text-[12px] text-[var(--kb-muted)]">Size {i.size}</div> : null}
                  <div className="mt-3 flex items-center justify-between">
                    <span className="font-mono text-[13px]">{formatPrice((i.product.priceUsd || 0) * i.quantity || null, currency)}</span>
                    <button type="button" onClick={() => removeFromBag(i.key)} className="kb-mono text-[9px] text-[#8A8378] underline">
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
            <div className="kb-mono mt-5 text-[9.5px] text-[var(--kb-gold)]">Delivery</div>
            {opt("delivery", "Same-day delivery", "Dubai, Abu Dhabi & Istanbul · free. Other countries: free express shipping")}
            {opt("boutique", "Visit our boutique", "Business Bay, Dubai · Bebek, Istanbul")}
            <button type="button" onClick={() => setGiftWrap(!giftWrap)} className="mt-3.5 flex w-full items-center gap-3 bg-[#13211B] p-3.5 text-left text-[#F3EFE7]">
              <span className="kb-serif text-[22px] text-[#C9A96E]">✦</span>
              <span className="flex-1">
                <span className="block text-[14px]">Gift it in the brand&apos;s original box</span>
                <span className="block text-[11.5px] text-[#B9C2BC]">Add a handwritten card · free</span>
              </span>
              <span className={`relative h-[22px] w-[38px] rounded-full ${giftWrap ? "bg-[#C9A96E]" : "bg-[#4A5650]"}`}>
                <span className={`absolute top-0.5 h-[18px] w-[18px] rounded-full bg-white transition-all ${giftWrap ? "right-0.5" : "left-0.5"}`} />
              </span>
            </button>
            {giftWrap ? (
              <textarea value={giftNote} onChange={(e) => setGiftNote(e.target.value)} placeholder="Card message (English or Arabic)" className="mt-2 h-20 w-full border border-[var(--kb-line)] bg-white/60 p-3 text-[14px] outline-none" />
            ) : null}
            <div className="mt-4 text-[13.5px]">
              <div className="flex justify-between py-2"><span className="text-[var(--kb-muted)]">Subtotal</span><span className="font-mono">{formatPrice(subtotalUsd, currency)}</span></div>
              {memberOff ? (
                <div className="flex justify-between py-2 text-[var(--kb-green)]"><span>Member 10% · straps &amp; accessories</span><span className="font-mono">-{formatPrice(memberOff, currency)}</span></div>
              ) : perkUsd > 0 ? (
                <button type="button" onClick={() => openAuth("register")} className="w-full py-2 text-left text-[12.5px] text-[var(--kb-green)] underline">Join free and save 10% on straps &amp; accessories</button>
              ) : null}
              <div className="flex justify-between py-2"><span className="text-[var(--kb-muted)]">Delivery</span><span className="font-mono">Free</span></div>
              <div className="mt-1 flex justify-between border-t border-[var(--kb-ink)] pt-3 font-semibold"><span>Total</span><span className="font-mono">{total}</span></div>
            </div>
            <p className="mt-2 text-[12px] leading-relaxed text-[var(--kb-muted)]">Nothing to pay now. Pay on delivery: cash, credit card, payment link, crypto or PayPal.</p>
            <Link href={`/${locale}/checkout`} onClick={() => setBagOpen(false)} className="kb-mono mt-3 flex h-[52px] items-center justify-center bg-[var(--kb-ink)] text-[11px] text-[#F3EFE7]">
              Place order
            </Link>
            <a href={`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`} className="kb-mono mt-2.5 flex h-[52px] items-center justify-center bg-[var(--kb-green)] text-[11px] text-white">
              Order on WhatsApp
            </a>
            <p className="mt-3 text-center text-[11.5px] text-[#8A8378]">🔒 Your details are private</p>
          </div>
        )}
      </aside>
    </div>
  );
}
