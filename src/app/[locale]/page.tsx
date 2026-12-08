import { setRequestLocale } from "next-intl/server";
import { commerce } from "@/lib/commerce";
import { SceneHero } from "@/components/stage/SceneHero";
import { MacroZoom } from "@/components/stage/MacroZoom";
import { ColourStage } from "@/components/stage/ColourStage";
import { HangerRail } from "@/components/stage/HangerRail";
import { Tray } from "@/components/stage/Tray";
import { Lookbook } from "@/components/stage/Lookbook";
import {
  ManifestoSection,
  WorldsPanels,
  PersonalizationTeaser,
  TheSalon,
  ServicePromises,
  JournalGrid,
  PrivateList,
} from "@/components/stage/HomeSections";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [heroProducts, allProducts] = await Promise.all([
    commerce.getHeroProducts(),
    commerce.getAllProducts(),
  ]);

  const timepieces = allProducts.filter((p) => p.world === "collections");
  const rareBags = allProducts.filter((p) => p.world === "rare-bags");
  const jewellery = allProducts.filter((p) => p.world === "jewellery");
  const oldMoney = allProducts.filter((p) => p.world === "old-money");

  const signatureStagePiece = timepieces[0] || allProducts[0];
  const trayItems = [...jewellery.slice(0, 3), ...timepieces.slice(1, 4)];
  const lookbookItems = [...oldMoney.slice(0, 2), ...timepieces.slice(0, 1)];

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "kbchrono",
    url: "https://www.kbchrono.com",
    logo: "https://www.kbchrono.com/kb-logo.png",
    email: "info@kbchrono.com",
    telephone: "+905306044763",
    sameAs: ["https://www.instagram.com/chrono.kb/"],
    address: [
      {
        "@type": "PostalAddress",
        streetAddress: "Business Bay, Nobles Tower",
        addressLocality: "Dubai",
        addressCountry: "AE",
      },
      {
        "@type": "PostalAddress",
        streetAddress: "Bebek, Vezirköşkü Sokak",
        addressLocality: "Istanbul",
        addressCountry: "TR",
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />

      {/* 1. Scene Hero (100vh, 5 scenes) */}
      <SceneHero heroProducts={heroProducts} />

      {/* 2. Scrubbed Manifesto */}
      <ManifestoSection />

      {/* 3. Four Worlds expanding panels */}
      <WorldsPanels />

      {/* 4. Macro Zoom (pinned scroll clip-path) */}
      <MacroZoom
        imageSrc="/showcase/tryon-tourbillon.jpg"
        imageAlt="Close horological detail"
      />

      {/* 5. Colour Stage (Reference A) */}
      {signatureStagePiece && <ColourStage product={signatureStagePiece} />}

      {/* 6. The Rail (Rare Bags hanger rail) */}
      {rareBags.length > 0 && <HangerRail products={rareBags} />}

      {/* 7. Personalization live teaser */}
      <PersonalizationTeaser />

      {/* 8. The Velvet Tray (EMERALD) */}
      {trayItems.length > 0 && <Tray products={trayItems} />}

      {/* 9. Old Money Lookbook (Shop the look hotspots) */}
      {lookbookItems.length > 0 && <Lookbook products={lookbookItems} />}

      {/* 10. The Salon */}
      <TheSalon />

      {/* 11. Service Promises */}
      <ServicePromises />

      {/* 12. Journal & Instagram */}
      <JournalGrid />

      {/* 13. The Private List */}
      <PrivateList />
    </>
  );
}
