"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "next-intl";
import { Fragment, useEffect, useMemo, useState } from "react";
import { ChevronRight, Menu, Search, ShoppingBag, User as UserIcon, X } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useStage } from "@/components/providers/StageProvider";
import { brandsIn, deptByWorld, DEPTS, modelsIn, slugify } from "@/lib/kb/taxonomy";
import { formatPrice } from "@/lib/currency";
import { arBrand, arText, t } from "@/lib/kb/ar";

const SERVICES = [
  ["About us", "/about"],
  ["Request a piece", "https://wa.me/905306044763"],
  ["Sell / trade", "https://wa.me/905306044763"],
  ["Strap fitting", "/personalization"],
  ["Gift", "/gift"],
] as const;

/** Header: same look as the current site. Desktop: menu on one line, opens on hover. Phone: ☰ opens the full menu. */
export function Header() {
  const locale = useLocale();
  const pathname = usePathname();
  const { bagCount, setBagOpen, setSearchOpen, catalogPreview: catalog, currency } = useStage();
  const { user, openAuth } = useAuth();
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const [tab, setTab] = useState<"shop" | "brands" | "services">("shop");
  const isHome = pathname === `/${locale}` || pathname === `/${locale}/`;

  useEffect(() => {
    setOpen(false);
    setHover(null);
  }, [pathname]);

  const limitedHref = `/${locale}/limited-edition`;
  const nav = DEPTS.map((d) => ({ ...d, title: locale === "ar" ? d.ar : d.title, href: `/${locale}/${d.slug}` }));

  const menuData = useMemo(() => {
    const out: Record<string, { brands: string[]; models: Array<[string, string]> }> = {};
    for (const d of DEPTS) {
      const list = catalog.filter((p) => deptByWorld(p.world)?.slug === d.slug);
      out[d.slug] = {
        brands: brandsIn(list).slice(0, 7).map((b) => b.label),
        models: modelsIn(list)
          .slice(0, 7)
          .map((m) => [m.label, `/${locale}/${d.slug}/${slugify(m.cover.brand || "")}/${m.key}`] as [string, string]),
      };
    }
    return out;
  }, [catalog, locale]);

  const fresh = catalog.slice(0, 3);
  const account = () => (user ? (window.location.href = `/${locale}/account`) : openAuth("login"));

  const Icons = (
    <div className="flex items-center gap-5">
      <button type="button" aria-label="Search" onClick={() => setSearchOpen(true)}>
        <Search size={19} strokeWidth={1.4} />
      </button>
      <button type="button" aria-label="Account" onClick={account}>
        <UserIcon size={19} strokeWidth={1.4} />
      </button>
      <button type="button" aria-label="Bag" onClick={() => setBagOpen(true)} className="relative">
        <ShoppingBag size={19} strokeWidth={1.4} />
        {bagCount ? (
          <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--kb-ink)] px-1 font-mono text-[9px] text-white">
            {bagCount}
          </span>
        ) : null}
      </button>
    </div>
  );

  return (
    <div className="kb sticky top-0 z-50" onMouseLeave={() => setHover(null)}>
      <header className="relative flex h-[60px] items-center border-b border-[var(--kb-line)] px-4 md:h-20 md:px-14">
        <button type="button" aria-label="Menu" onClick={() => setOpen(true)} className="mr-3 lg:hidden">
          <Menu size={22} strokeWidth={1.3} />
        </button>
        <Link href={`/${locale}`} dir="ltr" className="font-mono text-[12px] font-semibold tracking-[.32em] md:text-[14px] rtl:ml-4">
          KBCHRONO
        </Link>
        <nav className="mx-6 hidden flex-1 justify-center gap-5 whitespace-nowrap font-mono text-[10.5px] uppercase tracking-[.18em] text-[#4A463F] lg:flex xl:gap-8 xl:text-[11.5px] xl:tracking-[.2em]">
          {nav.map((n) => (
            <Fragment key={n.slug}>
              <Link
                href={n.href}
                onMouseEnter={() => setHover(n.slug)}
                className={pathname.startsWith(n.href) ? "border-b border-[var(--kb-ink)] pb-1 text-[var(--kb-ink)]" : ""}
              >
                {n.title}
              </Link>
              {n.slug === "rare-bags" ? (
                <Link
                  href={limitedHref}
                  onMouseEnter={() => setHover(null)}
                  className={`text-[#A8884F] ${pathname.startsWith(limitedHref) ? "border-b border-[#A8884F] pb-1" : ""}`}
                >
                  ✦ {locale === "ar" ? "محدود" : "Limited"}
                </Link>
              ) : null}
            </Fragment>
          ))}
        </nav>
        <div className="ml-auto lg:ml-0">{Icons}</div>
      </header>

      {!isHome ? (
        <div className="hidden h-9 items-center overflow-hidden whitespace-nowrap border-b border-[#CFCAC0] bg-[#E6E2DA] font-mono text-[11.5px] uppercase tracking-[.16em] md:flex">
          <div className="kb-marquee flex">
            {Array.from({ length: 8 }).map((_, i) => (
              <span key={i} className="flex items-center">
                {locale === "ar" ? "توصيل نفس اليوم والدفع عند الاستلام · دبي · أبوظبي · إسطنبول" : "Same-day delivery & cash on delivery · Dubai · Abu Dhabi · Istanbul"}
                <span className="mx-10 inline-block h-1.5 w-1.5 rounded-full bg-[#C9A96E]" />
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {/* Desktop mega menu */}
      {hover && menuData[hover] ? (
        <div className="absolute left-0 right-0 top-20 hidden lg:flex border-b border-[var(--kb-line)] bg-[var(--kb-bg)] px-14 pb-10 pt-8 shadow-[0_30px_60px_-30px_rgba(0,0,0,.35)] lg:gap-14">
          <div className="w-60">
            <div className="kb-mono mb-2.5 text-[10.5px] text-[var(--kb-gold)]">{t(locale, "Shop")}</div>
            {nav.map((n) => (
              <Fragment key={n.slug}>
              <Link href={n.href} className="kb-serif flex justify-between border-b border-[var(--kb-line)] py-2 text-[17px]">
                {n.title} <ChevronRight size={14} className="text-[#8A8378]" />
              </Link>
              {n.slug === "rare-bags" ? (
                <Link href={limitedHref} className="kb-serif flex justify-between border-b border-[var(--kb-line)] py-2 text-[17px] text-[#A8884F]">
                  ✦ {t(locale, "Limited Edition")} <ChevronRight size={14} />
                </Link>
              ) : null}
              </Fragment>
            ))}
          </div>
          <div className="w-44">
            <div className="kb-mono mb-2.5 text-[10.5px] text-[var(--kb-gold)]">{t(locale, "Brands")}</div>
            {menuData[hover].brands.map((b) => (
              <Link key={b} href={`/${locale}/${hover}/${slugify(b)}`} className="block py-2 text-[15px]">
                {arBrand(b, locale)}
              </Link>
            ))}
          </div>
          <div className="w-44">
            <div className="kb-mono mb-2.5 text-[10.5px] text-[var(--kb-gold)]">{t(locale, "Models")}</div>
            {menuData[hover].models.map(([m, href]) => (
              <Link key={href} href={href} className="block py-2 text-[15px]">
                {arText(m, locale)}
              </Link>
            ))}
          </div>
          <div className="w-40">
            <div className="kb-mono mb-2.5 text-[10.5px] text-[var(--kb-gold)]">Services</div>
            {SERVICES.map(([l, h]) => (
              <Link key={l} href={h.startsWith("http") ? h : `/${locale}${h}`} className="block py-2 text-[15px]">
                {l}
              </Link>
            ))}
          </div>
          <div className="flex-1">
            <div className="kb-mono mb-2.5 text-[10.5px] text-[var(--kb-gold)]">New in · ready in Dubai</div>
            <div className="grid grid-cols-3 gap-2.5">
              {fresh.map((p) => (
                <Link key={p.id} href={`/${locale}/watch/${p.legacySlug || p.slug}`} className="border border-[var(--kb-line)] bg-[var(--kb-card)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.coverImage} alt="" className="kb-cut mx-auto h-32 w-[70%] object-contain py-3" />
                  <div className="border-t border-[var(--kb-line)] px-3 py-2.5">
                    <div className="kb-mono text-[9px] text-[var(--kb-gold)]">{arBrand(p.brand, locale)}</div>
                    <div className="kb-serif truncate text-[14px]">{arText(p.rawName, locale)}</div>
                    <div className="font-mono text-[11.5px]">{formatPrice(p.priceUsd, currency)}</div>
                  </div>
                </Link>
              ))}
            </div>
            <a href="https://wa.me/905306044763" className="mt-3 flex items-center gap-3.5 border border-[#B9D3C1] bg-[#E3EDE6] px-4 py-3.5">
              <span className="kb-mono text-[10px]">WhatsApp</span>
              <span className="flex-1 text-[14px]">Order or ask · we reply in minutes</span>→
            </a>
          </div>
        </div>
      ) : null}

      {/* Phone menu */}
      {open ? (
        <div className="kb fixed inset-0 z-[90] overflow-y-auto lg:hidden" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setOpen(false); }}>
          <div className="flex h-[60px] items-center border-b border-[var(--kb-line)] px-4">
            <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="mr-3">
              <X size={22} strokeWidth={1.3} />
            </button>
            <span className="font-mono text-[12px] font-semibold tracking-[.32em]">KBCHRONO</span>
            <div className="ml-auto">{Icons}</div>
          </div>
          <div className="kb-mono flex gap-6 border-b border-[var(--kb-line)] px-5 text-[10px]">
            {(["shop", "brands", "services"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`py-3.5 ${tab === t ? "border-b-[1.5px] border-[var(--kb-ink)]" : "text-[var(--kb-muted)]"}`}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="px-5">
            {tab === "shop"
              ? nav.map((n) => (
                  <Fragment key={n.slug}>
                    <Link href={n.href} className="flex items-center justify-between border-b border-[var(--kb-line)] py-4 text-[16px]">
                      {n.title} <ChevronRight size={16} className="text-[#8A8378]" />
                    </Link>
                    {n.slug === "rare-bags" ? (
                      <Link href={limitedHref} className="flex items-center justify-between border-b border-[var(--kb-line)] py-4 text-[16px] text-[#A8884F]">
                        <span className="flex items-center gap-2.5">
                          ✦ {t(locale, "Limited Edition")}
                          <span className="kb-mono bg-[#C9A96E] px-1.5 py-0.5 text-[8.5px] text-[#0E0D0B]">{t(locale, "NEW")}</span>
                        </span>
                        <ChevronRight size={16} />
                      </Link>
                    ) : null}
                  </Fragment>
                ))
              : tab === "brands"
                ? DEPTS.flatMap((d) =>
                    (menuData[d.slug]?.brands || []).map((b) => (
                      <Link key={d.slug + b} href={`/${locale}/${d.slug}/${slugify(b)}`} className="flex justify-between border-b border-[var(--kb-line)] py-4 text-[16px]">
                        {arBrand(b, locale)} <span className="kb-mono text-[9px] text-[var(--kb-muted)]">{locale === "ar" ? d.ar : d.title}</span>
                      </Link>
                    ))
                  )
                : SERVICES.map(([l, h]) => (
                    <Link key={l} href={h.startsWith("http") ? h : `/${locale}${h}`} className="flex justify-between border-b border-[var(--kb-line)] py-4 text-[16px]">
                      {l} <ChevronRight size={16} className="text-[#8A8378]" />
                    </Link>
                  ))}
          </div>
          <div className="kb-mono mt-6 px-5 text-[9.5px] text-[var(--kb-gold)]">New in · ready in Dubai</div>
          <div className="kb-noscroll mt-3 flex gap-2.5 overflow-x-auto px-5">
            {fresh.map((p) => (
              <Link key={p.id} href={`/${locale}/watch/${p.legacySlug || p.slug}`} className="w-[140px] flex-none border border-[var(--kb-line)] bg-[var(--kb-card)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.coverImage} alt="" className="kb-cut mx-auto h-28 w-[75%] object-contain py-3" />
                <div className="border-t border-[var(--kb-line)] px-2.5 py-2">
                  <div className="kb-serif truncate text-[13px]">{arText(p.rawName, locale)}</div>
                  <div className="font-mono text-[11px]">{formatPrice(p.priceUsd, currency)}</div>
                </div>
              </Link>
            ))}
          </div>
          <a href="https://wa.me/905306044763" className="mx-5 mt-6 flex items-center gap-3.5 rounded-[4px] border border-[#B9D3C1] bg-[#E3EDE6] px-4 py-3.5">
            <span className="kb-mono text-[10px]">WhatsApp</span>
            <span className="flex-1 text-[14px]">Order or ask · we reply in minutes</span>→
          </a>
          <Link href={`/${locale}/about`} className="mx-5 mb-6 mt-3 flex items-center gap-3.5 rounded-[4px] border border-[#D8CBB0] bg-[#F3EDE1] px-4 py-3.5">
            <span className="kb-mono text-[10px] text-[var(--kb-gold)]">About us</span>
            <span className="flex-1 text-[14px]">Our story · boutiques · FAQ</span>→
          </Link>
        </div>
      ) : null}
    </div>
  );
}
