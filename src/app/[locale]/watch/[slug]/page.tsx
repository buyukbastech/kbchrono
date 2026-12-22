import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { commerce } from "@/lib/commerce";
import { ProductView } from "@/components/kb/ProductView";
import { modelOf } from "@/lib/kb/taxonomy";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = await commerce.getProductBySlug(slug);
  if (!product) return { title: "Piece Not Found" };

  return {
    title: `${product.name} (${product.reference})`,
    description: `${product.subtitle}. ${product.description}`.slice(0, 160),
    alternates: {
      canonical: `/${locale}/watch/${product.slug}`,
      languages: {
        en: `/en/watch/${product.slug}`,
        ar: `/ar/watch/${product.slug}`,
        tr: `/tr/watch/${product.slug}`,
      },
    },
    openGraph: {
      title: `${product.name} | kbchrono`,
      description: product.subtitle,
      images: [{ url: product.coverImage.startsWith("/") ? `https://www.kbchrono.com${product.coverImage}` : product.coverImage, alt: product.name }],
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const [product, all] = await Promise.all([
    commerce.getProductBySlug(slug),
    commerce.getAllProducts(),
  ]);

  if (!product) notFound();

  const related = all
    .filter((p) => p.id !== product.id && p.world === product.world && p.brand === product.brand)
    .slice(0, 8);
  const model = modelOf(product).toLowerCase();
  const parts =
    product.world === "collections"
      ? all.filter((p) => p.world === "personalization" && (p.rawName || "").toLowerCase().includes(model)).slice(0, 4)
      : [];

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.reference,
    description: product.description,
    image: [product.coverImage, ...product.galleryImages.slice(0, 3)],
    brand: { "@type": "Brand", name: product.brand || "kbchrono" },
    offers: product.priceUsd
      ? {
          "@type": "Offer",
          priceCurrency: "USD",
          price: product.priceUsd,
          availability: "https://schema.org/InStock",
          url: `https://www.kbchrono.com/${locale}/watch/${product.slug}`,
        }
      : undefined,
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "kbchrono", item: `https://www.kbchrono.com/${locale}` },
      { "@type": "ListItem", position: 2, name: product.worldLabel, item: `https://www.kbchrono.com/${locale}/${product.world}` },
      { "@type": "ListItem", position: 3, name: product.name, item: `https://www.kbchrono.com/${locale}/watch/${product.slug}` },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <ProductView product={product} related={related} parts={parts} />
    </>
  );
}
