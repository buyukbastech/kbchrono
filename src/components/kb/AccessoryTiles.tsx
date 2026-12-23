import Link from "next/link";
import type { Product } from "@/lib/commerce/types";
import { ACC_CATS, accCatOf } from "@/lib/kb/taxonomy";
import { cutout } from "@/lib/commerce/coverFix";

/** Category tiles. A tile shows its first product's photo once something is uploaded; otherwise "SOON". */
export function AccessoryTiles({ products, base }: { products: Product[]; base: string }) {
  const by = (slug: string) => products.filter((p) => accCatOf(p) === slug);
  const big = ACC_CATS.slice(0, 2);
  // only categories that have pieces: empty "Soon" boxes made the page look unfinished
  const small = ACC_CATS.slice(2).filter((c) => by(c.slug).length);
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
                <img src={cutout(items[0].coverImage, true)} alt="" className="absolute left-1/2 top-[14%] h-[42%] w-[82%] -translate-x-1/2 object-contain drop-shadow-[0_14px_16px_rgba(0,0,0,.14)] md:top-[12%] md:h-[50%] md:w-[70%]" />
              ) : null}
              <div className="absolute bottom-4 left-4 md:bottom-8 md:left-9">
                <div className="kb-serif text-[24px] md:text-[44px]">{c.title}</div>
                <div className="kb-mono mt-1.5 text-[9px] md:text-[11px]">{items.length ? `${items.length} pieces →` : "Soon"}</div>
              </div>
            </Link>
          );
        })}
      </div>
      {small.length ? <div className="mt-2.5 grid grid-cols-3 gap-1.5 md:mt-3.5 md:grid-cols-6 md:gap-3">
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
                <img src={cutout(items[0].coverImage, true)} alt="" className="h-16 w-[80%] object-contain md:h-24" />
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
      </div> : null}
    </div>
  );
}
