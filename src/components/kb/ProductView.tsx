"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { localizeProduct } from "@/lib/commerce/localize";
import { useLocale } from "next-intl";
import { Bell, MessageCircle } from "lucide-react";
import type { Product } from "@/lib/commerce/types";
import { useStage } from "@/components/providers/StageProvider";
import { formatPrice } from "@/lib/currency";
import { limitedNo, privateViewingHref } from "@/lib/kb/limited";
import { brandOf, deptByWorld, isSilver, modelOf, slugify } from "@/lib/kb/taxonomy";
import { Crumbs } from "./Blocks";
import { ProductCard, displayName } from "./ProductCard";
import { ProductGallery } from "./ProductGallery";
import { TrueSwatch } from "./TrueSwatch";
import { RecentlyViewed, rememberViewed } from "./RecentlyViewed";
import { track, countForPanel } from "@/lib/track";
import { usePreview } from "@/lib/preview";
import { arBrand, arText, t } from "@/lib/kb/ar";

const WA = "905306044763";
const TR_EN: Record<string, string> = {
  karbon: "Carbon", otomatik: "Automatic", kurmalı: "Manual winding", kuvars: "Quartz", çelik: "Steel",
  "paslanmaz çelik": "Stainless steel", altın: "Gold", "pembe altın": "Rose gold", "beyaz altın": "White gold",
  "sarı altın": "Yellow gold", titanyum: "Titanium", seramik: "Ceramic", deri: "Leather", kauçuk: "Rubber", platin: "Platinum",
};

/** Product page: phone = photo on top, info below; desktop = photo left, info right. */
export function ProductView({ product, related, parts }: { product: Product; related: Product[]; parts: Product[] }) {
  const locale = useLocale();
  const { currency, addToBag, wishlist, toggleWishlist, setBagOpen } = useStage();
  const preview = usePreview();
  // product video from the panel: shown only on products that have one
  const video = product.video;
  // one gallery: our own photos after the cover, without the cover again (it can come back under another address)
  const photos = useMemo(() => {
    const key = (u: string) => {
      try {
        const x = new URL(u, "https://x");
        return (x.searchParams.get("u") || x.pathname).split("/").pop() || u;
      } catch {
        return u;
      }
    };
    const seen = new Set([key(product.coverImage)]);
    return product.galleryImages.filter((u) => {
      const k = key(u);
      if (!u || seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }, [product]);
  const [size, setSize] = useState<string | null>(product.sizes?.in[0] || null);
  const [part, setPart] = useState<string | null>(null);
  const partItem = parts.find((p) => p.id === part) || null;
  const d = deptByWorld(product.world);
  const brand = brandOf(product);
  const model = modelOf(product);
  const hidden = !!product.limited?.hidePrice;
  const price = hidden ? t(locale, "Price on request") : formatPrice(product.priceUsd, currency);
  const total = product.priceUsd && partItem?.priceUsd ? formatPrice(product.priceUsd + partItem.priceUsd, currency) : null;
  const saved = wishlist.includes(product.id);
  const loc = localizeProduct(product, locale);
  const [url, setUrl] = useState(`https://www.kbchrono.com/${locale}/watch/${product.legacySlug || product.slug}`);
  useEffect(() => setUrl(window.location.href.split("?")[0]), []);
  useEffect(() => {
    rememberViewed(product, displayName(product));
    countForPanel(product.id, "view");
    track("ViewContent", { content_ids: [product.id], content_name: product.rawName, content_type: "product", value: product.priceUsd || undefined, currency: "USD" });
  }, [product]);
  const add = () => {
    addToBag(product, product.scene, size || undefined, 1);
    setBagOpen(true);
    track("AddToCart", { content_ids: [product.id], content_name: product.rawName, content_type: "product", value: product.priceUsd || undefined, currency: "USD" });
  };
  const soldHref = `https://wa.me/${WA}?text=${encodeURIComponent(`Hello KBCHRONO, please let me know when this piece is available again:\n${product.rawName}\n${url}`)}`;
  const notifyHref = `https://wa.me/${WA}?text=${encodeURIComponent(`Hello KBCHRONO, please let me know when new colours or new pieces of ${model ? `${brand} ${model}` : product.rawName} arrive.\n${url}`)}`;
  const waText = encodeURIComponent(
    `Hello KBCHRONO, I would like to order:\n${product.rawName}${size ? `\nSize: ${size}` : ""}${partItem ? `\n+ ${partItem.rawName}` : ""}\n${price}\n${url}`
  );
  const askSize = (s: string) =>
    `https://wa.me/${WA}?text=${encodeURIComponent(`Hello, is ${product.rawName} available in size ${s}?\n${url}`)}`;

  const spec: Array<[string, string | undefined]> = [
    ["Reference", product.reference],
    ["Model", model],
    ["Case", loc.specs.caseMaterial],
    ["Size", loc.specs.caseSize],
    ["Movement", loc.specs.movement],
    ["Material", loc.specs.material],
    ["Colour", loc.specs.color],
    ["Comes with", "Original box & papers"],
  ];

  return (
    <div className="kb pb-28 md:pb-16" data-pid={product.id}>
      <Crumbs
        items={[
          [t(locale, "Home"), `/${locale}`],
          [(locale === "ar" ? d?.ar : d?.title) || product.worldLabel, `/${locale}/${d?.slug || ""}`],
          [arBrand(brand, locale), `/${locale}/${d?.slug}/${slugify(brand)}`],
          [arText(model, locale)],
        ]}
      />
      <div className="md:flex md:gap-14 md:px-14 md:pt-6">
        {/* Photos */}
          <div className="mt-3 md:sticky md:top-24 md:mt-0 md:w-[56%] md:self-start">
            <ProductGallery cover={product.coverImage} photos={photos} name={product.rawName} video={video} saved={saved} onSave={() => toggleWishlist(product.id)} />
          </div>

        {/* Info */}
        <div className="px-4 pt-6 text-center md:max-w-[560px] md:flex-1 md:px-0 md:pt-0 md:text-left">
          <div className="kb-mono text-[9.5px] tracking-[.22em] text-[var(--kb-gold)] md:text-[11.5px]">{arBrand(product.brand, locale)}</div>
          <h1 className="kb-serif mt-2 text-[25px] leading-tight md:text-[42px]">{displayName(product, locale)}</h1>
          {loc.subtitle && !/masterpiece|başyapıt|atelier|atölye|مشغل/i.test(`${loc.subtitle} ${product.subtitle}`) ? <p className="mt-1.5 text-[13px] text-[var(--kb-muted)] md:text-[15px]">{loc.subtitle}</p> : null}
          {product.limited ? (
            <div className="kb-mono mt-2 text-[10px] tracking-[.24em] text-[var(--kb-gold)] md:text-[11px]">
              ✦ {t(locale, "Limited Edition")}{limitedNo(product) ? ` · ${limitedNo(product)}` : ""}
            </div>
          ) : null}
          <div className={hidden ? "kb-mono mt-3 text-[13px] tracking-[.2em] md:text-[15px]" : "mt-3 font-mono text-[20px] md:text-[26px]"}>{price}</div>
          {!product.priceUsd && !product.limited ? (
            <a href={`https://wa.me/${WA}?text=${waText}`} className="kb-mono mt-2 inline-block text-[10px] underline">
              {t(locale, "Ask on WhatsApp")}
            </a>
          ) : null}

          {product.colorVariations && product.colorVariations.length > 1 && !product.limited ? (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 md:justify-start">
              {product.colorVariations.map((v) => (
                <TrueSwatch
                  key={v.id}
                  href={`/${locale}/watch/${v.slug}`}
                  title={v.colorLabel}
                  image={v.image}
                  fallback={v.colorHex}
                  active={v.id === product.id}
                />
              ))}
            </div>
          ) : null}

          <div className="mt-5 flex border-y border-[var(--kb-line)]">
            {["Same-day delivery<br/>Dubai", "Pay on<br/>delivery", "Worldwide<br/>shipping"].map((x) => (
              <div key={x} className="kb-mono flex-1 border-r border-[var(--kb-line)] px-1 py-3.5 text-center text-[8.5px] leading-relaxed last:border-r-0 md:text-[10px]" dangerouslySetInnerHTML={{ __html: t(locale, x) }} />
            ))}
          </div>

          {product.sizes ? (
            <div className="mt-5 text-left">
              <div className="kb-mono text-[10px]">{t(locale, "Size")}</div>
              <div className="kb-noscroll mt-2.5 flex gap-1.5 overflow-x-auto">
                {[...product.sizes.in, ...product.sizes.out]
                  .sort((a, b) => parseFloat(a) - parseFloat(b) || a.localeCompare(b))
                  .map((s) =>
                    product.sizes!.out.includes(s) ? (
                      <a key={s} href={askSize(s)} title="Ask on WhatsApp" className="min-w-[52px] flex-none border border-[#D6D1C7] bg-[#F2F0EC] py-3 text-center font-mono text-[12px] text-[#B0AAA0] line-through">
                        {s}
                      </a>
                    ) : (
                      <button key={s} type="button" onClick={() => setSize(s)} className={`min-w-[52px] flex-none border py-3 text-center font-mono text-[12px] ${size === s ? "border-[var(--kb-ink)] bg-[var(--kb-ink)] text-[#F3EFE7]" : "border-[#C9C3B8]"}`}>
                        {s}
                      </button>
                    )
                  )}
              </div>
              {product.sizes.out.length ? <p className="mt-2 text-[12px] text-[var(--kb-muted)]">{t(locale, "Grey sizes: tap to ask us on WhatsApp.")}</p> : null}
            </div>
          ) : null}

          {/* Desktop buttons (phone has a sticky bar) */}
          {product.limited ? (
            <div className="mt-5 hidden gap-2.5 md:flex">
              <a href={privateViewingHref(product, url)} className="kb-mono flex h-14 flex-1 items-center justify-center gap-2 bg-[#0E0D0B] text-[11.5px] text-[#C9A96E]">
                ✦ {t(locale, "Private Viewing")}
              </a>
              {!hidden ? (
                <button type="button" onClick={add} className="kb-mono h-14 flex-1 border border-[var(--kb-ink)] text-[11.5px]">
                  {t(locale, "Add to bag")}
                </button>
              ) : null}
            </div>
          ) : product.soldOut ? (
            <div className="mt-5 hidden md:flex">
              <a href={soldHref} data-wa="notify" onClick={() => track("Lead", { content_ids: [product.id], content_name: product.rawName })} className="kb-mono flex h-14 flex-1 items-center justify-center gap-2 bg-[var(--kb-green)] text-[11.5px] text-white">
                <Bell size={16} /> {t(locale, "Notify me when available")}
              </a>
            </div>
          ) : (
          <div className="mt-5 hidden gap-2.5 md:flex">
            <a href={`https://wa.me/${WA}?text=${waText}`} className="kb-mono flex h-14 flex-1 items-center justify-center gap-2 bg-[var(--kb-green)] text-[11.5px] text-white">
              <MessageCircle size={16} /> {t(locale, "WhatsApp")}
            </a>
            <button type="button" onClick={add} className="kb-mono h-14 flex-1 bg-[var(--kb-ink)] text-[11.5px] text-[#F3EFE7]">
              {t(locale, "Add to bag")}
            </button>
          </div>
          )}
          {product.limited ? (
            <p className="mt-3 text-[12.5px] leading-relaxed text-[var(--kb-muted)] md:text-[13.5px]">
              {t(locale, "In our Business Bay boutique or on a live video call. We reply in minutes.")}
            </p>
          ) : null}

          {isSilver(product) ? (
            <div className="mt-5 border border-[#D9C9A6] bg-[#F6EFE0] p-4 text-left text-[13px] leading-relaxed">
              <div className="kb-mono mb-1 text-[10px] text-[var(--kb-gold)]">{t(locale, "Also in 18K gold")}</div>
              This piece is also available in 18K gold with genuine diamonds.{" "}
              <a href={`https://wa.me/${WA}?text=${encodeURIComponent(`Hello, I would like ${product.rawName} in 18K gold with genuine diamonds.\n${url}`)}`} className="underline">
                Ask on WhatsApp
              </a>
            </div>
          ) : null}

          {parts.length ? (
            <div className="mt-7 text-left">
              <div className="kb-mono text-[10px] text-[var(--kb-gold)]">{t(locale, "Personalize")}</div>
              <div className="kb-serif mt-1 text-[22px] md:text-[26px]">{t(locale, "Make it yours")}</div>
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                {parts.slice(0, 4).map((p) => (
                  <button key={p.id} type="button" onClick={() => setPart(part === p.id ? null : p.id)} className={`relative border p-3 text-left ${part === p.id ? "border-[var(--kb-ink)] bg-white/60" : "border-[var(--kb-line)]"}`}>
                    <span className={`absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center border-[1.5px] border-[var(--kb-ink)] text-[11px] ${part === p.id ? "bg-[var(--kb-ink)] text-white" : ""}`}>{part === p.id ? "✓" : ""}</span>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.coverImage} alt="" className="kb-cut h-24 w-full object-contain" />
                    <div className="kb-serif mt-2 text-[15px] leading-tight">{displayName(p, locale)}</div>
                    <div className="mt-1 font-mono text-[12px]">{formatPrice(p.priceUsd, currency)}</div>
                  </button>
                ))}
              </div>
              {total ? (
                <div className="mt-4 flex justify-between border-t border-[var(--kb-ink)] pt-3 text-[15px]">
                  <span>{t(locale, "Watch")} + {displayName(partItem!, locale)}</span>
                  <span className="font-mono">{total}</span>
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="mt-7 text-left">
            <div className="kb-mono mb-1 text-[10px] text-[var(--kb-gold)]">{t(locale, "The piece")}</div>
            {spec
              .filter(([, v]) => v && (locale === "ar" || !/[\u0600-\u06FF]/.test(v)))
              .map(([k, v]) => [k, TR_EN[(v || "").toLowerCase()] || v] as [string, string])
              .map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-[var(--kb-line)] py-3 text-[13.5px] md:text-[14.5px]">
                  <span className="text-[var(--kb-muted)]">{t(locale, k)}</span>
                  <span dir={locale === "ar" ? "rtl" : "ltr"} className="text-right">{k === "Reference" ? v : t(locale, v) !== v ? t(locale, v) : arText(v, locale)}</span>
                </div>
              ))}
          </div>

          {preview ? <a href={notifyHref} data-wa="notify" onClick={() => track("Lead", { content_ids: [product.id], content_name: product.rawName })} className="mt-6 flex items-center gap-3 border border-[var(--kb-line)] bg-white/45 p-4 text-left text-[13.5px] leading-snug">
            <Bell size={18} strokeWidth={1.5} className="flex-none text-[var(--kb-gold)]" />
            <span className="flex-1">
              <span className="kb-mono block text-[10px] text-[var(--kb-gold)]">Notify me</span>
              Tell me on WhatsApp when new colours of {model ? `${brand} ${model}` : "this piece"} arrive
            </span>
            <span className="kb-mono flex-none text-[10px]">→</span>
          </a> : null}

          <div className="mt-6 border border-[var(--kb-line)] bg-white/45 p-4 text-left text-[13.5px] leading-relaxed">
            <div className="kb-mono mb-1.5 text-[10px]">{t(locale, "Delivery & payment")}</div>
            {t(locale, "Same-day hand delivery in Dubai, Abu Dhabi & Istanbul")}
            <br />
            {t(locale, "Free worldwide express shipping")}
            <br />
            {t(locale, "Pay with cash, credit card, payment link, crypto or PayPal")}
          </div>
        </div>
      </div>

      {related.length ? (
        <div className="px-3 pt-10 md:px-14 md:pt-16">
          <div className="kb-mono text-[10px] text-[var(--kb-gold)] md:text-[11px]">{t(locale, "You may also like")}</div>
          <div className="kb-serif mt-1 text-[22px] md:text-[34px]">{t(locale, "More from")} {arBrand(product.brand, locale)}</div>
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-3.5">
            {related.slice(0, 4).map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        </div>
      ) : null}

      <RecentlyViewed always exclude={product.id} className="px-3 pt-10 md:px-14 md:pt-16" />

      {/* Phone: sticky buttons */}
      {product.limited ? (
        <div className="fixed bottom-0 left-0 right-0 z-40 flex gap-2 bg-[var(--kb-bg)] px-3 py-2.5 md:hidden">
          <a href={privateViewingHref(product, url)} className="kb-mono flex h-12 flex-1 items-center justify-center bg-[#0E0D0B] text-[10.5px] text-[#C9A96E]">
            ✦ {t(locale, "Private Viewing")}
          </a>
          {!hidden ? (
            <button type="button" onClick={add} className="kb-mono h-12 flex-1 border border-[var(--kb-ink)] text-[10.5px]">
              {t(locale, "Add to bag")}
            </button>
          ) : null}
        </div>
      ) : product.soldOut ? (
        <div className="fixed bottom-0 left-0 right-0 z-40 flex bg-[var(--kb-bg)] px-3 py-2.5 md:hidden">
          <a href={soldHref} data-wa="notify" onClick={() => track("Lead", { content_ids: [product.id], content_name: product.rawName })} className="kb-mono flex h-12 flex-1 items-center justify-center gap-2 bg-[var(--kb-green)] text-[10.5px] text-white">
            <Bell size={15} /> {t(locale, "Notify me when available")}
          </a>
        </div>
      ) : (
      <div className="fixed bottom-0 left-0 right-0 z-40 flex gap-2 bg-[var(--kb-bg)] px-3 py-2.5 md:hidden">
        <a href={`https://wa.me/${WA}?text=${waText}`} className="kb-mono flex h-12 flex-1 items-center justify-center gap-2 bg-[var(--kb-green)] text-[10.5px] text-white">
          <MessageCircle size={15} /> {t(locale, "WhatsApp")}
        </a>
        <button type="button" onClick={add} className="kb-mono h-12 flex-1 bg-[var(--kb-ink)] text-[10.5px] text-[#F3EFE7]">
          {t(locale, "Add to bag")}
        </button>
      </div>
      )}
    </div>
  );
}
