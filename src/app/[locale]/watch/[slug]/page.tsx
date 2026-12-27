import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { commerce } from "@/lib/commerce";
import { ProductView } from "@/components/kb/ProductView";
import { deptByWorld, modelOf } from "@/lib/kb/taxonomy";
import { lite } from "@/lib/commerce/lite";
import { absUrl, productPath, productSeo } from "@/lib/kb/seo";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = await commerce.getProductBySlug(slug);
  if (!product) return { title: "Piece Not Found" };

  const seo = productSeo(product, locale);
  const path = (l: string) => productPath(l, product);
  const image = absUrl(product.coverImage);
  return {
    title: seo.title,
    description: seo.description,
    alternates: {
      canonical: path(locale),
      languages: { en: path("en"), ar: path("ar"), tr: path("tr"), "x-default": path("en") },
    },
    openGraph: {
      title: `${seo.title} | kbchrono`,
      description: seo.description,
      url: absUrl(path(locale)),
      type: "website",
      images: [{ url: image, alt: seo.name }],
    },
    twitter: { card: "summary_large_image", title: seo.title, description: seo.description, images: [image] },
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
  // an old or internal address: forward to the product's own readable address
  const own = product.legacySlug || product.slug;
  if (decodeURIComponent(slug).toLowerCase() !== own.toLowerCase()) permanentRedirect(`/${locale}/watch/${own}`);

  const related = all
    .filter((p) => p.id !== product.id && p.world === product.world && p.brand === product.brand)
    .slice(0, 8)
    .map(lite);
  const model = modelOf(product).toLowerCase();
  const parts =
    product.world === "collections"
      ? all.filter((p) => p.world === "personalization" && (p.rawName || "").toLowerCase().includes(model)).slice(0, 4).map(lite)
      : [];
  const seo = productSeo(product, locale);
  const url = absUrl(productPath(locale, product));
  const dept = deptByWorld(product.world);

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: seo.name,
    sku: product.reference,
    description: seo.description,
    image: [product.coverImage, ...product.galleryImages.slice(0, 4)].map(absUrl),
    url,
    brand: { "@type": "Brand", name: product.brand || "kbchrono" },
    offers: product.priceUsd && !product.limited?.hidePrice
      ? {
          "@type": "Offer",
          priceCurrency: "USD",
          price: product.priceUsd,
          availability: "https://schema.org/InStock",
          itemCondition: "https://schema.org/NewCondition",
          url,
          seller: { "@type": "Organization", name: "KBCHRONO" },
          shippingDetails: [
            ["AE", 0, 0],
            ["TR", 0, 0],
          ].map(([country, h, t]) => ({
            "@type": "OfferShippingDetails",
            shippingRate: { "@type": "MonetaryAmount", value: 0, currency: "USD" },
            shippingDestination: { "@type": "DefinedRegion", addressCountry: country },
            deliveryTime: {
              "@type": "ShippingDeliveryTime",
              handlingTime: { "@type": "QuantitativeValue", minValue: h, maxValue: 0, unitCode: "DAY" },
              transitTime: { "@type": "QuantitativeValue", minValue: t, maxValue: 1, unitCode: "DAY" },
            },
          })),
        }
      : undefined,
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "kbchrono", item: `https://www.kbchrono.com/${locale}` },
      { "@type": "ListItem", position: 2, name: dept?.title || product.worldLabel, item: `https://www.kbchrono.com/${locale}/${dept?.slug || product.world}` },
      { "@type": "ListItem", position: 3, name: seo.name, item: url },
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

// built on first visit, then served instantly from the cache (refreshed every minute)
export function generateStaticParams() {
  return [];
}
