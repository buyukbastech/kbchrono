import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import {
  Bodoni_Moda,
  Inter_Tight,
  IBM_Plex_Mono,
  Amiri,
  IBM_Plex_Sans_Arabic,
} from "next/font/google";
import { routing } from "@/i18n/routing";
import { commerce } from "@/lib/commerce";
import { StageProvider } from "@/components/providers/StageProvider";
import { StageWebGLCanvas } from "@/components/webgl/StageWebGLCanvas";
import { SmoothScroll } from "@/components/shell/SmoothScroll";
import { Preloader } from "@/components/shell/Preloader";
import { PageCurtain } from "@/components/shell/PageCurtain";
import { Header } from "@/components/shell/Header";
import { Footer } from "@/components/shell/Footer";
import { BagDrawer } from "@/components/shell/BagDrawer";
import { SearchOverlay } from "@/components/shell/SearchOverlay";
import { QuickViewModal } from "@/components/shell/QuickViewModal";
import { Concierge } from "@/components/shell/Concierge";
import { BezelProgress } from "@/components/shell/BezelProgress";
import { LoupeCursor } from "@/components/shell/LoupeCursor";
import { YandexMetrika } from "@/components/analytics/YandexMetrika";

const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-bodoni",
  display: "swap",
});

const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-inter-tight",
  display: "swap",
});

const ibmMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-ibm-mono",
  display: "swap",
});

const amiri = Amiri({
  subsets: ["arabic"],
  weight: ["400", "700"],
  variable: "--font-amiri",
  display: "swap",
});

const ibmArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["300", "400", "500"],
  variable: "--font-ibm-arabic",
  display: "swap",
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const titles: Record<string, string> = {
    en: "kbchrono — Time, kept beautifully.",
    ar: "kbchrono — الوقت، محفوظ بجمال.",
    tr: "kbchrono — Zaman, zarafetle saklanır.",
  };
  const descriptions: Record<string, string> = {
    en: "Private luxury house in Dubai and Istanbul. Timepieces, rare bags, fine jewellery, tailored wardrobe, and bespoke personalization.",
    ar: "دار فاخرة خاصة في دبي وإسطنبول. ساعات، حقائب نادرة، مجوهرات راقية، خزانة كلاسيكية وتخصيص حسب الطلب.",
    tr: "Dubai ve İstanbul merkezli özel lüks evi. Saatler, nadir çantalar, ince mücevher, zamansız gardırop ve kişiselleştirme.",
  };

  return {
    metadataBase: new URL("https://www.kbchrono.com"),
    title: {
      default: titles[locale] || titles.en,
      template: "%s | kbchrono",
    },
    description: descriptions[locale] || descriptions.en,
    alternates: {
      canonical: `/${locale}`,
      languages: {
        en: "/en",
        ar: "/ar",
        tr: "/tr",
      },
    },
    openGraph: {
      type: "website",
      siteName: "kbchrono",
      title: titles[locale] || titles.en,
      description: descriptions[locale] || descriptions.en,
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "kbchrono" }],
    },
    icons: { icon: "/kb-logo.png" },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!routing.locales.includes(locale as "en" | "ar" | "tr")) {
    notFound();
  }
  setRequestLocale(locale);

  const [messages, allProducts] = await Promise.all([
    getMessages(),
    commerce.getAllProducts(),
  ]);

  const dir = locale === "ar" ? "rtl" : "ltr";
  const fontVars = `${bodoni.variable} ${interTight.variable} ${ibmMono.variable} ${amiri.variable} ${ibmArabic.variable}`;

  return (
    <html lang={locale} dir={dir} className={fontVars} data-scene="MIDNIGHT">
      <body className="min-h-screen antialiased">
        <NextIntlClientProvider messages={messages}>
          <StageProvider initialCatalog={allProducts.slice(0, 60)}>
            <StageWebGLCanvas />
            <div className="film-grain-overlay" aria-hidden="true" />
            <SmoothScroll />
            <Preloader />
            <PageCurtain />
            <Header />
            <main className="relative z-10">{children}</main>
            <Footer />
            <BagDrawer />
            <SearchOverlay />
            <QuickViewModal />
            <Concierge />
            <BezelProgress />
            <LoupeCursor />
            <YandexMetrika />
          </StageProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
