"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { localizeProduct } from "@/lib/commerce/localize";
import { useLocale } from "next-intl";
import { Bell, Heart, MessageCircle, Play } from "lucide-react";
import type { Product } from "@/lib/commerce/types";
import { useStage } from "@/components/providers/StageProvider";
import { formatPrice } from "@/lib/currency";
import { SmartProductImage } from "@/components/ui/SmartProductImage";
import { brandOf, deptByWorld, isSilver, modelOf, slugify } from "@/lib/kb/taxonomy";
import { Crumbs } from "./Blocks";
import { ProductCard, displayName } from "./ProductCard";
import { ProductVideo, videoEmbed } from "./ProductVideo";
import { RecentlyViewed, rememberViewed } from "./RecentlyViewed";
import { track, countForPanel } from "@/lib/track";
import { usePreview } from "@/lib/preview";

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
  const studio = useMemo(() => [product.coverImage, ...product.galleryImages.slice(0, 4)].filter(Boolean), [product]);
  const real = useMemo(() => product.galleryImages.slice(4), [product]);
  // preview deployments only: ?video=<link> shows how a product video looks before one is added in the panel
  const preview = usePreview();
  const [demoVideo, setDemoVideo] = useState<string | undefined>();
  useEffect(() => {
    if (preview) setDemoVideo(new URLSearchParams(window.location.search).get("video") || undefined);
  }, [preview]);
  const video = preview ? product.video || demoVideo : undefined;
  // preview only: ?layout=1|2|3 shows the new product page designs (title first, only our own detail photos)
  const [layout, setLayout] = useState(0);
  useEffect(() => {
    if (preview) setLayout(Number(new URLSearchParams(window.location.search).get("layout")) || 0);
  }, [preview]);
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
    const list = product.galleryImages.filter((u) => {
      const k = key(u);
      if (!u || seen.has(k)) return false;
      seen.add(k);
      return true;
    });
    return list.length ? list : [product.coverImage];
  }, [product]);
  const [slide, setSlide] = useState(0);
  const hasVideo = !!(video && videoEmbed(video));
  const [tab, setTab] = useState<"studio" | "real" | "video">("studio");
  const shots = tab === "studio" ? studio : tab === "real" ? real : [];
  const [idx, setIdx] = useState(0);
  const [size, setSize] = useState<string | null>(product.sizes?.in[0] || null);
  const [part, setPart] = useState<string | null>(null);
  const partItem = parts.find((p) => p.id === part) || null;
  const d = deptByWorld(product.world);
  const brand = brandOf(product);
  const model = modelOf(product);
  const price = formatPrice(product.priceUsd, currency);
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
          ["Home", `/${locale}`],
          [d?.title || product.worldLabel, `/${locale}/${d?.slug || ""}`],
          [brand, `/${locale}/${d?.slug}/${slugify(brand)}`],
          [model],
        ]}
      />
      <div className="md:flex md:gap-14 md:px-14 md:pt-6">
        {layout ? (
          <div className="md:w-[56%]">
            {/* Phone: name and price first */}
            <div className="px-4 pb-5 pt-4 text-center md:hidden">
              <div className="kb-mono text-[9.5px] tracking-[.22em] text-[var(--kb-gold)]">{product.brand}</div>
              <h1 className="kb-serif mt-1.5 text-[24px] leading-tight">{displayName(product)}</h1>
              <div className="mt-2 font-mono text-[19px]">{price}</div>
              <div className="kb-mono mt-2.5 text-[8.5px] text-[var(--kb-muted)]">Same-day delivery · Pay on delivery</div>
            </div>
            {layout === 1 ? (
              <div className="relative">
                <div
                  className="kb-noscroll flex snap-x snap-mandatory gap-1.5 overflow-x-auto px-4 md:gap-2 md:px-0"
                  onScroll={(e) => {
                    const first = e.currentTarget.firstElementChild as HTMLElement | null;
                    setSlide(Math.round(e.currentTarget.scrollLeft / ((first?.offsetWidth || 1) + 6)));
                  }}
                >
                  {photos.map((s, i) => (
                    <div key={s + i} className="relative aspect-[4/5] w-[86%] flex-none snap-center bg-[#E9E6E0] md:w-full">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={s} alt={i ? "" : product.rawName} loading={i ? "lazy" : "eager"} className="absolute inset-0 h-full w-full object-cover" />
                    </div>
                  ))}
                </div>
                <span className="kb-mono absolute left-7 top-3 bg-black/55 px-2 py-1 text-[9px] text-white md:left-3">
                  {Math.min(slide + 1, photos.length)} / {photos.length}
                </span>
                <button type="button" aria-label="Save" onClick={() => toggleWishlist(product.id)} className="absolute right-[16%] top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/80 md:right-3">
                  <Heart size={17} strokeWidth={1.4} fill={saved ? "#0B0B0C" : "none"} />
                </button>
                <div className="mt-3 flex justify-center gap-1.5">
                  {photos.map((s, i) => (
                    <span key={s + i} className={`h-1.5 rounded-full transition-all ${i === slide ? "w-5 bg-[var(--kb-ink)]" : "w-1.5 bg-[#C9C3B8]"}`} />
                  ))}
                </div>
              </div>
            ) : layout === 2 ? (
              <div className="flex flex-col gap-1 md:gap-2">
                {photos.map((s, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={s + i} src={s} alt={i ? "" : product.rawName} loading={i ? "lazy" : "eager"} className="block h-auto w-full bg-[#E9E6E0]" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-1 md:gap-2">
                {photos.map((s, i) => (
                  <div key={s + i} className={`relative bg-[#E9E6E0] ${i === 0 ? "col-span-2 aspect-[4/5]" : "aspect-square"}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s} alt={i ? "" : product.rawName} loading={i ? "lazy" : "eager"} className="absolute inset-0 h-full w-full object-cover" />
                  </div>
                ))}
              </div>
            )}
            {hasVideo && video ? (
              <div className="mt-2 flex justify-center bg-[#111]">
                <div className={videoEmbed(video)?.tall ? "aspect-[9/16] w-full max-w-[420px]" : "aspect-video w-full"}>
                  <ProductVideo url={video} title={product.rawName} />
                </div>
              </div>
            ) : null}
          </div>
        ) : (
        <div className="md:sticky md:top-24 md:w-[56%] md:self-start">
          <div className="relative mt-3 h-[380px] md:mt-0 md:h-[640px] md:border md:border-[var(--kb-line)]" style={{ background: "radial-gradient(60% 60% at 50% 50%,#FFFFFF,#E9E6E0)" }}>
            {tab === "video" && video ? (
              <div className="absolute inset-0 flex items-center justify-center bg-[#111]">
                <div className={videoEmbed(video)?.tall ? "h-full aspect-[9/16] max-w-full" : "aspect-video w-full"}>
                  <ProductVideo url={video} title={product.rawName} />
                </div>
              </div>
            ) : shots[idx] ? (
              <SmartProductImage
                src={shots[idx]}
                alt={product.rawName}
                loading="eager"
                className="kb-cut absolute left-[10%] top-[8%] h-[82%] w-[80%] object-contain"
              />
            ) : null}
            <button type="button" aria-label="Save" onClick={() => toggleWishlist(product.id)} className="absolute right-5 top-4">
              <Heart size={18} strokeWidth={1.4} fill={saved ? "#0B0B0C" : "none"} />
            </button>
          </div>
          <div className="kb-mono mt-3 flex justify-center gap-5 text-[9.5px] md:justify-start md:text-[11px]">
            <button type="button" onClick={() => { setTab("studio"); setIdx(0); }} className={tab === "studio" ? "border-b-[1.5px] border-[var(--kb-ink)] pb-1.5" : "text-[var(--kb-muted)]"}>
              Studio · {studio.length}
            </button>
            {real.length ? (
              <button type="button" onClick={() => { setTab("real"); setIdx(0); }} className={tab === "real" ? "border-b-[1.5px] border-[var(--kb-ink)] pb-1.5" : "text-[var(--kb-muted)]"}>
                Real photos · {real.length}
              </button>
            ) : null}
            {hasVideo ? (
              <button type="button" onClick={() => setTab("video")} className={`inline-flex items-center gap-1 ${tab === "video" ? "border-b-[1.5px] border-[var(--kb-ink)] pb-1.5" : "text-[var(--kb-muted)]"}`}>
                <Play size={10} fill="currentColor" /> Video
              </button>
            ) : null}
          </div>
          <div className="kb-noscroll mt-3 flex gap-2 overflow-x-auto px-3 md:px-0">
            {hasVideo && tab !== "video" ? (
              <button type="button" onClick={() => setTab("video")} aria-label="Play video" className="relative flex h-[72px] w-[72px] flex-none items-center justify-center border border-[var(--kb-line)] bg-white md:h-24 md:w-24">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={product.coverImage} alt="" className="kb-cut h-full w-full object-contain p-1.5 opacity-60" />
                <span className="absolute flex h-8 w-8 items-center justify-center rounded-full bg-[var(--kb-ink)] text-white"><Play size={13} fill="currentColor" /></span>
              </button>
            ) : null}
            {shots.map((s, i) => (
              <button key={s + i} type="button" onClick={() => setIdx(i)} className={`h-[72px] w-[72px] flex-none border bg-white md:h-24 md:w-24 ${i === idx ? "border-[var(--kb-ink)]" : "border-[var(--kb-line)]"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s} alt="" className="kb-cut h-full w-full object-contain p-1.5" />
              </button>
            ))}
          </div>
        </div>
        )}

        {/* Info */}
        <div className="px-4 pt-6 text-center md:max-w-[560px] md:flex-1 md:px-0 md:pt-0 md:text-left">
          <div className={`${layout ? "hidden md:block " : ""}kb-mono text-[9.5px] tracking-[.22em] text-[var(--kb-gold)] md:text-[11.5px]`}>{product.brand}</div>
          <h1 className={`${layout ? "hidden md:block " : ""}kb-serif mt-2 text-[25px] leading-tight md:text-[42px]`}>{displayName(product)}</h1>
          {loc.subtitle && !/masterpiece|başyapıt|atelier|atölye|مشغل/i.test(`${loc.subtitle} ${product.subtitle}`) ? <p className="mt-1.5 text-[13px] text-[var(--kb-muted)] md:text-[15px]">{loc.subtitle}</p> : null}
          <div className={`${layout ? "hidden md:block " : ""}mt-3 font-mono text-[20px] md:text-[26px]`}>{price}</div>
          {!product.priceUsd ? (
            <a href={`https://wa.me/${WA}?text=${waText}`} className="kb-mono mt-2 inline-block text-[10px] underline">
              Ask on WhatsApp
            </a>
          ) : null}

          {product.colorVariations && product.colorVariations.length > 1 ? (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 md:justify-start">
              {product.colorVariations.map((v) => (
                <Link
                  key={v.id}
                  href={`/${locale}/watch/${v.slug}`}
                  title={v.colorLabel}
                  className={`h-[22px] w-[22px] rounded-full ${v.id === product.id ? "outline outline-2 outline-offset-2 outline-[var(--kb-ink)]" : ""}`}
                  style={{ background: v.colorHex, border: "1px solid #CFCAC0" }}
                />
              ))}
            </div>
          ) : null}

          <div className="mt-5 flex border-y border-[var(--kb-line)]">
            {["Same-day delivery<br/>Dubai", "Pay on<br/>delivery", "Worldwide<br/>shipping"].map((t) => (
              <div key={t} className="kb-mono flex-1 border-r border-[var(--kb-line)] px-1 py-3.5 text-center text-[8.5px] leading-relaxed last:border-r-0 md:text-[10px]" dangerouslySetInnerHTML={{ __html: t }} />
            ))}
          </div>

          {product.sizes ? (
            <div className="mt-5 text-left">
              <div className="kb-mono text-[10px]">Size</div>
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
              {product.sizes.out.length ? <p className="mt-2 text-[12px] text-[var(--kb-muted)]">Grey sizes: tap to ask us on WhatsApp.</p> : null}
            </div>
          ) : null}

          {/* Desktop buttons (phone has a sticky bar) */}
          <div className="mt-5 hidden gap-2.5 md:flex">
            <a href={`https://wa.me/${WA}?text=${waText}`} className="kb-mono flex h-14 flex-1 items-center justify-center gap-2 bg-[var(--kb-green)] text-[11.5px] text-white">
              <MessageCircle size={16} /> WhatsApp
            </a>
            <button type="button" onClick={add} className="kb-mono h-14 flex-1 bg-[var(--kb-ink)] text-[11.5px] text-[#F3EFE7]">
              Add to bag
            </button>
          </div>

          {isSilver(product) ? (
            <div className="mt-5 border border-[#D9C9A6] bg-[#F6EFE0] p-4 text-left text-[13px] leading-relaxed">
              <div className="kb-mono mb-1 text-[10px] text-[var(--kb-gold)]">Also in 18K gold</div>
              This piece is also available in 18K gold with genuine diamonds.{" "}
              <a href={`https://wa.me/${WA}?text=${encodeURIComponent(`Hello, I would like ${product.rawName} in 18K gold with genuine diamonds.\n${url}`)}`} className="underline">
                Ask on WhatsApp
              </a>
            </div>
          ) : null}

          {parts.length ? (
            <div className="mt-7 text-left">
              <div className="kb-mono text-[10px] text-[var(--kb-gold)]">Personalize</div>
              <div className="kb-serif mt-1 text-[22px] md:text-[26px]">Make it yours</div>
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                {parts.slice(0, 4).map((p) => (
                  <button key={p.id} type="button" onClick={() => setPart(part === p.id ? null : p.id)} className={`relative border p-3 text-left ${part === p.id ? "border-[var(--kb-ink)] bg-white/60" : "border-[var(--kb-line)]"}`}>
                    <span className={`absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center border-[1.5px] border-[var(--kb-ink)] text-[11px] ${part === p.id ? "bg-[var(--kb-ink)] text-white" : ""}`}>{part === p.id ? "✓" : ""}</span>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.coverImage} alt="" className="kb-cut h-24 w-full object-contain" />
                    <div className="kb-serif mt-2 text-[15px] leading-tight">{displayName(p)}</div>
                    <div className="mt-1 font-mono text-[12px]">{formatPrice(p.priceUsd, currency)}</div>
                  </button>
                ))}
              </div>
              {total ? (
                <div className="mt-4 flex justify-between border-t border-[var(--kb-ink)] pt-3 text-[15px]">
                  <span>Watch + {displayName(partItem!)}</span>
                  <span className="font-mono">{total}</span>
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="mt-7 text-left">
            <div className="kb-mono mb-1 text-[10px] text-[var(--kb-gold)]">The piece</div>
            {spec
              .filter(([, v]) => v && (locale === "ar" || !/[\u0600-\u06FF]/.test(v)))
              .map(([k, v]) => [k, TR_EN[(v || "").toLowerCase()] || v] as [string, string])
              .map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-[var(--kb-line)] py-3 text-[13.5px] md:text-[14.5px]">
                  <span className="text-[var(--kb-muted)]">{k}</span>
                  <span dir="ltr" className="text-right">{v}</span>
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
            <div className="kb-mono mb-1.5 text-[10px]">Delivery &amp; payment</div>
            Same-day hand delivery in Dubai, Abu Dhabi &amp; Istanbul
            <br />
            Free worldwide express shipping
            <br />
            Pay with cash, credit card, payment link, crypto or PayPal
          </div>
        </div>
      </div>

      {related.length ? (
        <div className="px-3 pt-10 md:px-14 md:pt-16">
          <div className="kb-mono text-[10px] text-[var(--kb-gold)] md:text-[11px]">You may also like</div>
          <div className="kb-serif mt-1 text-[22px] md:text-[34px]">More from {product.brand}</div>
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-3.5">
            {related.slice(0, 4).map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        </div>
      ) : null}

      {preview ? <RecentlyViewed exclude={product.id} className="px-3 pt-10 md:px-14 md:pt-16" /> : null}

      {/* Phone: sticky buttons */}
      <div className="fixed bottom-0 left-0 right-0 z-40 flex gap-2 bg-[var(--kb-bg)] px-3 py-2.5 md:hidden">
        <a href={`https://wa.me/${WA}?text=${waText}`} className="kb-mono flex h-12 flex-1 items-center justify-center gap-2 bg-[var(--kb-green)] text-[10.5px] text-white">
          <MessageCircle size={15} /> WhatsApp
        </a>
        <button type="button" onClick={add} className="kb-mono h-12 flex-1 bg-[var(--kb-ink)] text-[10.5px] text-[#F3EFE7]">
          Add to bag
        </button>
      </div>
    </div>
  );
}
