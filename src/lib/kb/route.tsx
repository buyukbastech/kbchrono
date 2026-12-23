import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { commerce } from "@/lib/commerce";
import { AllModelsView, BrandView, DeptView, ModelView } from "@/components/kb/DeptView";
import { brandOf, deptBySlug, modelOf, slugify, type DeptSlug } from "./taxonomy";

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
    const { locale, path = [] } = await params;
    setRequestLocale(locale);
    const all = await deptProducts(dept);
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
      title: extra ? `${extra} — ${d.title}` : `${d.title} — Dubai, Abu Dhabi & Istanbul`,
      description: `${d.title} at KBCHRONO. Brand-new, in ready stock, same-day delivery in Dubai.`,
      alternates: { canonical: `/${locale}/${dept}${path.length ? "/" + path.join("/") : ""}` },
    };
  };
}
