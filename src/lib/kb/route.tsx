import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { commerce } from "@/lib/commerce";
import { AccCategoryView, AllModelsView, BrandView, DeptView, ModelView } from "@/components/kb/DeptView";
import { arText } from "./ar";
import { ACC_CATS, accCatOf, brandOf, deptBySlug, modelOf, slugify, type DeptSlug } from "./taxonomy";

type P = { params: Promise<{ locale: string; path?: string[] }>; searchParams?: Promise<Record<string, string | undefined>> };

async function deptProducts(dept: DeptSlug) {
  const d = deptBySlug(dept)!;
  return commerce.getProductsByWorld(d.world);
}

export function deptPage(dept: DeptSlug) {
  return async function Page({ params }: P) {
    const { locale } = await params;
    setRequestLocale(locale);
    const products = await deptProducts(dept);
    // ?for= (men / women / gold / silver…) is applied on the phone, so this page is pre-built and opens instantly
    return <DeptView dept={dept} products={products} locale={locale} />;
  };
}

export function deptSubPage(dept: DeptSlug) {
  return async function Page({ params }: P) {
    const { locale } = await params;
    let { path = [] } = await params;
    setRequestLocale(locale);
    let all = await deptProducts(dept);
    // Accessories → Belts / Sunglasses…: own page; Accessories → Sunglasses → Gucci: only that brand's sunglasses
    if (dept === "accessories" && ACC_CATS.some((c) => c.slug === path[0])) {
      const cat = path[0];
      all = all.filter((p) => accCatOf(p) === cat);
      if (!all.length) notFound();
      if (path.length === 1) return <AccCategoryView cat={cat} products={all} locale={locale} />;
      path = path.slice(1);
    }
    const [brandSlug, modelSlug] = path;
    const brandItems = all.filter((p) => slugify(brandOf(p)) === brandSlug);
    if (!brandItems.length || path.length > 2) notFound();
    const brand = brandOf(brandItems[0]);
    if (!modelSlug) return <BrandView dept={dept} brand={brand} products={brandItems} locale={locale} />;
    if (modelSlug === "models") return <AllModelsView dept={dept} brand={brand} products={brandItems} locale={locale} />;
    const items = brandItems.filter((p) => slugify(modelOf(p)) === modelSlug);
    if (!items.length) notFound();
    return <ModelView dept={dept} brand={brand} model={modelOf(items[0])} products={items} locale={locale} />;
  };
}

export function deptMeta(dept: DeptSlug) {
  return async function generateMetadata({ params }: P) {
    const { locale, path = [] } = await params;
    const d = deptBySlug(dept)!;
    const extra = path.map((s) => s.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())).join(" ");
    return {
      title:
        locale === "ar"
          ? extra ? `${arText(extra, "ar")} — ${d.ar}` : `${d.ar} — دبي وأبوظبي وإسطنبول`
          : extra ? `${extra} — ${d.title}` : `${d.title} — Dubai, Abu Dhabi & Istanbul`,
      description:
        locale === "ar"
          ? `${d.ar} من KBCHRONO. جديدة وجاهزة في المخزون، توصيل في نفس اليوم في دبي.`
          : `${d.title} at KBCHRONO. Brand-new, in ready stock, same-day delivery in Dubai.`,
      alternates: { canonical: `/${locale}/${dept}${path.length ? "/" + path.join("/") : ""}` },
    };
  };
}
