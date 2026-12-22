import Link from "next/link";
import type { Product } from "@/lib/commerce/types";
import { ACC_CATS, accCatOf } from "@/lib/kb/taxonomy";

/** Category tiles. A tile shows its first product's photo once something is uploaded; otherwise "SOON". */
export function AccessoryTiles({ products, base }: { products: Product[]; base: string }) {
  const by = (slug: string) => products.filter((p) => accCatOf(p) === slug);
  const big = ACC_CATS.slice(0, 2);
  const small = ACC_CATS.slice(2);
  return (
    <div className="px-3 md:px-14">
      <div className="flex gap-2.5 md:gap-3.5">
        {big.map((c, i) => {
          const items = by(c.slug);
          return (
            <Link
              key={c.slug}
              href={`${base}?for=${c.slug}#shop`}
              className="relative h-[230px] flex-1 overflow-hidden rounded-[4px] md:h-[380px]"
              style={{ background: i ? "#E6E8EC" : "#EDE6DA" }}
            >
              {items[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={items[0].coverImage} alt="" className="kb-cut absolute left-1/2 top-8 h-[90px] w-[84%] -translate-x-1/2 object-contain md:top-16 md:h-[160px]" />
              ) : null}
              <div className="absolute bottom-4 left-4 md:bottom-8 md:left-9">
                <div className="kb-serif text-[24px] md:text-[44px]">{c.title}</div>
                <div className="kb-mono mt-1.5 text-[9px] md:text-[11px]">{items.length ? `${items.length} pieces →` : "Soon"}</div>
              </div>
            </Link>
          );
        })}
      </div>
      <div className="mt-2.5 grid grid-cols-3 gap-1.5 md:mt-3.5 md:grid-cols-6 md:gap-3">
        {small.map((c) => {
          const items = by(c.slug);
          return (
            <Link
              key={c.slug}
              href={`${base}?for=${c.slug}#shop`}
              className="flex h-[150px] flex-col items-center justify-center gap-2 rounded-[4px] border border-[var(--kb-line)] bg-white/50 px-2 text-center md:h-[200px]"
            >
              {items[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={items[0].coverImage} alt="" className="kb-cut h-14 w-20 object-contain md:h-20 md:w-28" />
              ) : (
                <span className="kb-serif text-[28px] text-[var(--kb-gold)]">✦</span>
              )}
              <div className="kb-serif text-[14px] leading-tight md:text-[19px]">{c.title}</div>
              <div className="kb-mono text-[8.5px] text-[#8A8378] md:text-[10px]">{items.length ? `${items.length} pieces` : "Soon"}</div>
            </Link>
          );
        })}
        <Link
          href={base}
          className="flex h-[150px] flex-col items-center justify-center gap-2 rounded-[4px] bg-[#1E3B30] text-center text-[#F3EFE7] md:h-[200px]"
        >
          <div className="kb-serif text-[14px] md:text-[19px]">All Accessories</div>
          <div className="kb-mono text-[8.5px] text-[#C9CFC9] md:text-[10px]">{products.length} pieces</div>
        </Link>
      </div>
    </div>
  );
}
