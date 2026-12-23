import type { Product } from "@/lib/commerce/types";
import { lite } from "@/lib/commerce/lite";
import {
  ACC_CATS,
  accCatOf,
  brandOf,
  brandsIn,
  deptBySlug,
  genderOf,
  isClothing,
  isSilver,
  modelsIn,
  slugify,
  type DeptSlug,
} from "@/lib/kb/taxonomy";
import { Bubbles, Chips, Crumbs, Halves, ModelTiles, Title, WhatsAppBand } from "./Blocks";
import { ShopGrid, type FacetKey } from "./ShopGrid";
import { AccessoryTiles } from "./AccessoryTiles";

const clear = (p: Product) => /\.(png|webp)(\?|$)/i.test(p.coverImage);
const pick = (list: Product[], f: (p: Product) => boolean) =>
  (list.find((p) => f(p) && clear(p) && p.priceUsd) || list.find((p) => f(p) && clear(p)) || list.find(f) || list[0])?.coverImage || "";

/** Fixed half covers chosen by the owner — they never change. Product id prefixes. */
const FIXED: Record<string, Record<string, string>> = {
  "rare-bags": { men: "47616c06", women: "1ff6c98c" }, // Kelly Dépêches 25 black Togo · Birkin 25 Gold Togo palladium
  collections: { men: "48b01756", women: "aa64f265" }, // RM 67-02 Alexis Pinturault · Patek 7118/1200A blue dial
  jewellery: { gold: "03e1e318", silver: "3afef4e6" }, // Cartier Love 18K with diamonds · Cuban chain 925
};
const fixedImg = (products: Product[], dept: string, half: string) => {
  const id = FIXED[dept]?.[half];
  return id ? products.find((p) => p.id.startsWith(id))?.coverImage || "" : "";
};

/** Department landing: title, two halves, brand bubbles, model chips, filter + grid. */
export function DeptView({
  dept,
  products,
  locale,
  filter,
}: {
  dept: DeptSlug;
  products: Product[];
  locale: string;
  filter?: string;
}) {
  const d = deptBySlug(dept)!;
  const base = `/${locale}/${dept}`;
  let list = products;
  if (filter === "men" || filter === "women") list = products.filter((p) => genderOf(p) === filter);
  if (filter === "gold") list = products.filter((p) => !isSilver(p));
  if (filter === "silver") list = products.filter(isSilver);
  if (filter === "clothing") list = products.filter(isClothing);
  if (filter === "shoes") list = products.filter((p) => !isClothing(p));
  if (dept === "accessories" && filter) list = products.filter((p) => accCatOf(p) === filter);

  const brands = brandsIn(products).slice(0, 8);
  const models = modelsIn(list).slice(0, 8);
  const word = dept === "collections" ? "WATCHES" : dept === "rare-bags" ? "BAGS" : "PIECES";

  let halves: Parameters<typeof Halves>[0]["items"] = [];
  if (dept === "jewellery") {
    halves = [
      { href: `${base}?for=gold#shop`, img: fixedImg(products, dept, "gold") || pick(products, (p) => !isSilver(p) && /love|clou/i.test(p.rawName)), k: "Fine jewellery", t: "18K Gold & Diamond", ar: "ذهب عيار ١٨", bg: "#F4EDE0" },
      { href: `${base}?for=silver#shop`, img: fixedImg(products, dept, "silver") || pick(products, isSilver), k: "Everyday", t: "925 Silver", ar: "فضة ٩٢٥", bg: "#E4E7EE" },
    ];
  } else if (dept !== "accessories" && dept !== "personalization") {
    const her = dept === "collections" ? 1 : 0;
    const H = [
      { href: `${base}?for=men#shop`, img: fixedImg(products, dept, "men") || pick(products, (p) => genderOf(p) === "men"), k: "For him", t: "Men", ar: "للرجال", bg: "#DCE3EC" },
      { href: `${base}?for=women#shop`, img: fixedImg(products, dept, "women") || pick(products, (p) => genderOf(p) === "women"), k: "For her", t: "Women", ar: "للنساء", bg: "#F2DDE2" },
    ];
    halves = (her ? H : [H[1], H[0]]).map((h) => ({ ...h, on: filter === h.t.toLowerCase() }));
  }

  const facets: FacetKey[] =
    dept === "accessories" ? ["category", "brand"] : dept === "collections" ? ["brand", "model", "gender"] : ["brand", "model", "color"];

  return (
    <div className="kb pb-16">
      <Title top={`${products.length} PIECES`} big={d.title} sub={d.sub} />
      {dept === "accessories" ? (
        <AccessoryTiles products={products} base={base} />
      ) : (
        <Halves items={halves} />
      )}
      {dept === "clothing-shoes" ? (
        <div className="flex justify-center px-3 pt-6 md:pt-9">
          <div className="kb-mono flex w-full border border-[var(--kb-ink)] text-[10.5px] md:w-auto">
            <a href={`${base}?for=shoes#shop`} className={`flex-1 px-6 py-3.5 text-center md:px-14 ${filter !== "clothing" ? "bg-[var(--kb-ink)] text-[#F3EFE7]" : ""}`}>
              Shoes · {products.filter((p) => !isClothing(p)).length}
            </a>
            <a href={`${base}?for=clothing#shop`} className={`flex-1 px-6 py-3.5 text-center md:px-14 ${filter === "clothing" ? "bg-[var(--kb-ink)] text-[#F3EFE7]" : ""}`}>
              Clothing
            </a>
          </div>
        </div>
      ) : null}
      {brands.length > 1 ? (
        <Bubbles items={brands.map((b) => ({ href: `${base}/${slugify(b.label)}`, img: b.cover.coverImage, label: b.label }))} />
      ) : null}
      {models.length > 1 ? (
        <Chips
          label="Models"
          items={[
            { href: base, label: "All models", on: true },
            ...models.map((m) => ({ href: `${base}/${slugify(brandOf(m.cover))}/${m.key}`, label: m.label })),
          ]}
        />
      ) : null}
      {dept === "clothing-shoes" && filter === "clothing" && list.length === 0 ? (
        <div className="px-6 py-20 text-center">
          <div className="kb-serif text-[34px]">Coming soon</div>
          <p className="mt-2 text-[14px] text-[var(--kb-muted)]">Clothing arrives shortly. Ask us on WhatsApp for a piece.</p>
        </div>
      ) : (
        <ShopGrid products={list.map(lite)} facets={facets} label={filter && !["shoes"].includes(filter) ? `${filter.toUpperCase()} · ${word}` : word} />
      )}
      <WhatsAppBand />
    </div>
  );
}

/** Brand page: 5 biggest models + "All models", then the brand's pieces. */
export function BrandView({ dept, brand, products, locale }: { dept: DeptSlug; brand: string; products: Product[]; locale: string }) {
  const d = deptBySlug(dept)!;
  const base = `/${locale}/${dept}/${slugify(brand)}`;
  const models = modelsIn(products);
  const travel = brand === "Travel";
  return (
    <div className="kb pb-16">
      <Crumbs items={[["Home", `/${locale}`], [d.title, `/${locale}/${dept}`], [brand]]} />
      {travel ? (
        <div className="px-4 pt-6 text-center md:pt-8">
          <div className="kb-mono text-[10px] tracking-[.28em] text-[var(--kb-gold)] md:text-[12px]">The art of travel</div>
          <h1 className="kb-serif mt-2 text-[38px] italic md:text-[72px]">Arrive beautifully.</h1>
          <p className="mt-2 text-[13px] text-[var(--kb-muted)] md:text-[16px]">
            Trunks &amp; suitcases from Goyard, Louis Vuitton and Rimowa, delivered to your door before you fly.
          </p>
          <p className="mt-1 font-[var(--font-amiri)] text-[16px] md:text-[22px]">سافر بأناقة</p>
        </div>
      ) : (
        <div className="px-4 pt-3 md:px-14 md:pt-4">
          <h1 className="kb-serif text-[40px] md:text-[64px]">{brand}</h1>
          <p className="mt-1 text-[13px] text-[var(--kb-muted)] md:text-[15px]">
            {products.length} pieces · same-day delivery in Dubai
          </p>
        </div>
      )}
      {models.length > 1 ? <ModelTiles groups={models} base={base} allHref={`${base}/models`} /> : null}
      {models.length > 5 ? (
        <Chips label="More" items={models.slice(5, 11).map((m) => ({ href: `${base}/${m.key}`, label: m.label }))} />
      ) : null}
      <ShopGrid products={products.map(lite)} facets={["model", "color", "material"]} label="PIECES" />
      <WhatsAppBand />
    </div>
  );
}

export function ModelView({ dept, brand, model, products, locale }: { dept: DeptSlug; brand: string; model: string; products: Product[]; locale: string }) {
  const d = deptBySlug(dept)!;
  return (
    <div className="kb pb-16">
      <Crumbs items={[["Home", `/${locale}`], [d.title, `/${locale}/${dept}`], [brand, `/${locale}/${dept}/${slugify(brand)}`], [model]]} />
      <div className="px-4 pt-3 md:px-14 md:pt-4">
        <div className="kb-mono text-[10px] text-[var(--kb-gold)] md:text-[11px]">{brand}</div>
        <h1 className="kb-serif mt-1 text-[40px] md:text-[64px]">{model}</h1>
        <p className="mt-1 text-[13px] text-[var(--kb-muted)] md:text-[15px]">{products.length} pieces</p>
      </div>
      <ShopGrid products={products.map(lite)} facets={["color", "material"]} label="PIECES" />
      <WhatsAppBand title={`Not the ${model} you want?`} text={`We source any ${model} for you.`} />
    </div>
  );
}

export function AllModelsView({ dept, brand, products, locale }: { dept: DeptSlug; brand: string; products: Product[]; locale: string }) {
  const d = deptBySlug(dept)!;
  const base = `/${locale}/${dept}/${slugify(brand)}`;
  const models = modelsIn(products);
  return (
    <div className="kb pb-16">
      <Crumbs items={[["Home", `/${locale}`], [d.title, `/${locale}/${dept}`], [brand, base], ["All models"]]} />
      <div className="px-4 pt-3 md:px-14">
        <h1 className="kb-serif text-[36px] md:text-[56px]">All {brand} models</h1>
      </div>
      <div className="mt-6 grid grid-cols-1 gap-0 px-4 md:grid-cols-3 md:gap-x-10 md:px-14">
        {models.map((m) => (
          <a key={m.key} href={`${base}/${m.key}`} className="flex items-center gap-4 border-b border-[var(--kb-line)] py-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={m.cover.coverImage} alt="" className="kb-cut h-16 w-16 object-contain" />
            <span className="kb-serif flex-1 text-[18px]">{m.label}</span>
            <span className="font-mono text-[12px] text-[var(--kb-muted)]">{m.count}</span>
            <span className="text-[var(--kb-muted)]">›</span>
          </a>
        ))}
      </div>
    </div>
  );
}

export { ACC_CATS };
