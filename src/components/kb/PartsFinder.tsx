"use client";
import { useMemo, useState } from "react";
import type { Product } from "@/lib/commerce/types";
import { ProductCard } from "./ProductCard";

const kindOf = (p: Product) =>
  /ring|bezel/i.test(p.rawName) ? "Volume rings" : /strap|bracelet/i.test(p.rawName) ? "Straps" : "Other";
const BRANDS = ["Richard Mille", "Audemars Piguet", "Patek Philippe", "Rolex", "Hermès", "Other"];
const brandOfPart = (p: Product) => BRANDS.find((b) => p.rawName.toLowerCase().includes(b.toLowerCase().replace("è", "e")) || p.rawName.includes(b)) || "Other";
const modelOfPart = (p: Product) => p.rawName.match(/\bRM\s?\d{2,3}(?:-\d{2})?/i)?.[0].toUpperCase().replace(/^RM\s?/, "RM ") || "All models";

/** Personalization: pick brand + model, see only the straps and rings that fit. */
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
        <h1 className="kb-serif text-[38px] md:text-[64px]">Personalization</h1>
        <p className="mt-1.5 text-[13.5px] text-[var(--kb-muted)] md:text-[16px]">Straps and rings that fit your exact model.</p>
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
