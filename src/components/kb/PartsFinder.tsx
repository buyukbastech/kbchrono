"use client";
import { useMemo, useState } from "react";
import { SmartProductImage } from "@/components/ui/SmartProductImage";
import type { Product } from "@/lib/commerce/types";
import { ProductCard } from "./ProductCard";

const kindOf = (p: Product) =>
  /ring|bezel/i.test(p.rawName) ? "Volume rings" : /strap|bracelet/i.test(p.rawName) ? "Straps" : "Other";
const BRANDS = ["Richard Mille", "Audemars Piguet", "Patek Philippe", "Rolex", "Hermès", "Other"];
const brandOfPart = (p: Product) => BRANDS.find((b) => p.rawName.toLowerCase().includes(b.toLowerCase().replace("è", "e")) || p.rawName.includes(b)) || "Other";
const modelOfPart = (p: Product) => p.rawName.match(/\bRM\s?\d{2,3}(?:-\d{2})?/i)?.[0].toUpperCase().replace(/^RM\s?/, "RM ") || "All models";

import { isPart } from "@/lib/kb/taxonomy";
export { isPart };

/** Personalization: two halves — Custom Watches (made to the client's wish) and Straps & Volume Rings. */
export function PersonalizationView({ parts, customs, tab, customImgs, partImgs }: { parts: Product[]; customs: Product[]; tab: string; customImgs: string[]; partImgs: string[] }) {
  const halves = [
    { key: "custom", t: "Custom Watches", k: "Made for you", ar: "ساعات حسب الطلب", bg: "#F1F1EF", imgs: customImgs },
    { key: "parts", t: "Dials, Straps & Rings", k: "Fits your model", ar: "مينا وأحزمة وحلقات", bg: "#F3EFE8", imgs: partImgs },
  ];

  return (
    <div className="pb-16">
      <div className="px-4 pb-5 pt-6 text-center md:pb-9 md:pt-12">
        <div className="kb-mono text-[10px] tracking-[.28em] text-[var(--kb-gold)] md:text-[12px]">Made your way</div>
        <h1 className="kb-serif mt-2 text-[32px] uppercase leading-none tracking-[.02em] md:text-[84px] md:tracking-[.04em]">Personalization</h1>
        <p className="mt-2.5 text-[13px] text-[var(--kb-muted)] md:text-[16px]">Custom watches built to your wish · straps and rings for your exact model</p>
      </div>
      <div className="flex flex-col gap-2.5 px-3 md:flex-row md:gap-3.5 md:px-14">
        {halves.map((h) => (
          <a key={h.key} href={`?tab=${h.key}#shop`} className={`relative h-[340px] overflow-hidden rounded-[4px] md:h-[560px] md:flex-1 ${tab === h.key ? "outline outline-2 outline-offset-2 outline-[var(--kb-ink)]" : ""}`} style={{ background: h.bg }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={h.key === "custom" ? "/kb/personalization/custom-watches.webp" : "/kb/personalization/dials-straps-rings.webp"}
              alt={h.t}
              className="absolute inset-x-3 top-5 h-[214px] w-[calc(100%-24px)] object-contain mix-blend-multiply md:inset-x-8 md:top-8 md:h-[340px] md:w-[calc(100%-64px)]"
            />
            <div className="absolute bottom-4 left-3.5 right-3.5 md:bottom-9 md:left-10">
              <div className="kb-mono text-[9px] tracking-[.2em] text-[var(--kb-gold)] md:text-[11px]">{h.k}</div>
              <div className="kb-serif mt-1.5 whitespace-nowrap text-[22px] leading-tight md:text-[34px] xl:text-[44px]">{h.t}</div>
              <div className="mt-1 font-[var(--font-amiri)] text-[14px] md:text-[20px]">{h.ar}</div>
            </div>
          </a>
        ))}
      </div>
      <div id="shop" className="scroll-mt-20 md:scroll-mt-32">
        {tab === "parts" ? (
          <PartsFinder products={parts} />
        ) : (
          <div className="pt-8 md:pt-12">
            <div className="mx-3 flex flex-col gap-4 rounded-[4px] bg-[#13213A] px-5 py-6 text-[#F3EFE7] md:mx-14 md:flex-row md:items-center md:px-12 md:py-10">
              <div className="flex-1">
                <div className="kb-mono text-[9px] tracking-[.2em] text-[#C9A96E] md:text-[11px]">Bespoke</div>
                <div className="kb-serif mt-2 text-[24px] md:text-[36px]">Build your own watch</div>
                <p className="mt-2 text-[13px] text-[#C9CCD4] md:text-[15px]">Choose the model, then the colours, diamonds, dial and strap. We send you a drawing to approve before we start.</p>
              </div>
              <a href={`https://wa.me/905306044763?text=${encodeURIComponent("Hello, I would like a custom watch.")}`} className="kb-mono flex h-[48px] items-center justify-center rounded-full bg-[var(--kb-green)] px-9 text-[10.5px]">
                Start on WhatsApp
              </a>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3 px-3 md:grid-cols-4 md:gap-3.5 md:px-14">
              {customs.map((p) => (
                <ProductCard key={p.id} p={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** Straps & rings: pick brand + model, see only the parts that fit. */
export function PartsFinder({ products }: { products: Product[] }) {
  const [brand, setBrand] = useState("Richard Mille");
  const [model, setModel] = useState("All models");
  const [kind, setKind] = useState("All");
  const brands = useMemo(() => BRANDS.filter((b) => products.some((p) => brandOfPart(p) === b)), [products]);
  const models = useMemo(() => ["All models", ...new Set(products.filter((p) => brandOfPart(p) === brand).map(modelOfPart).filter((m) => m !== "All models"))], [products, brand]);
  const list = products.filter(
    (p) =>
      brandOfPart(p) === brand &&
      (model === "All models" || modelOfPart(p) === model || modelOfPart(p) === "All models") &&
      (kind === "All" || kindOf(p) === kind)
  );
  const count = (k: string) => products.filter((p) => brandOfPart(p) === brand && (k === "All" || kindOf(p) === k)).length;
  const sel = "h-[52px] w-full border border-[var(--kb-ink)] bg-white px-3.5 text-[15px] md:w-[300px]";
  return (
    <div className="pb-16">
      <div className="px-4 pt-6 md:px-14 md:pt-12">
        <h2 className="kb-serif text-[30px] md:text-[48px]">Straps &amp; Volume Rings</h2>
        <p className="mt-1.5 text-[13.5px] text-[var(--kb-muted)] md:text-[16px]">Pick your watch, see only what fits.</p>
        <div className="kb-mono mt-6 text-[10px] text-[var(--kb-gold)]">Find parts for your watch</div>
        <div className="mt-2.5 flex gap-2.5">
          <select value={brand} onChange={(e) => { setBrand(e.target.value); setModel("All models"); }} className={sel}>
            {brands.map((b) => <option key={b}>{b}</option>)}
          </select>
          <select value={model} onChange={(e) => setModel(e.target.value)} className={sel}>
            {models.map((m) => <option key={m}>{m}</option>)}
          </select>
        </div>
        <div className="mt-4 flex gap-2">
          {["All", "Straps", "Volume rings"].map((k) => (
            <button key={k} type="button" onClick={() => setKind(k)} className={`kb-mono rounded-full border px-4 py-2.5 text-[10px] ${kind === k ? "border-[var(--kb-ink)] bg-[var(--kb-ink)] text-[#F3EFE7]" : "border-[#C9C3B8]"}`}>
              {k} · {count(k)}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-3 px-3 md:grid-cols-4 md:gap-3.5 md:px-14">
        {list.map((p) => (
          <ProductCard key={p.id} p={p} tag={model !== "All models" ? `Fits ${model}` : undefined} />
        ))}
      </div>
      <div className="grid gap-3 px-3 pt-10 md:grid-cols-3 md:gap-3.5 md:px-14 md:pt-14">
        {[
          ["Bespoke", "Make it one of a kind", "Diamond bezel, black PVD, custom dial, engraving. Approved with a drawing first."],
          ["At your door", "Strap fitting & service", "We fit your strap at your door in Dubai. Polishing, battery, bracelet sizing."],
          ["Corporate", "Gifts for companies", "Quotes for teams and clients."],
        ].map(([k, t, s]) => (
          <a key={k} href={`https://wa.me/905306044763?text=${encodeURIComponent(`Hello, about ${t}`)}`} className="block border border-[var(--kb-line)] bg-white/45 p-6 md:p-8">
            <div className="kb-mono text-[10px] text-[var(--kb-gold)]">{k}</div>
            <div className="kb-serif mt-2 text-[24px] md:text-[28px]">{t}</div>
            <p className="mt-2 text-[14px] leading-relaxed text-[var(--kb-muted)]">{s}</p>
          </a>
        ))}
      </div>
    </div>
  );
}

