import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "oghxgtjnibzfxnzhddye.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  async redirects() {
    return [
      { source: "/collections", destination: "/en/collections", permanent: true },
      { source: "/rare-bags", destination: "/en/rare-bags", permanent: true },
      { source: "/jewellery", destination: "/en/jewellery", permanent: true },
      { source: "/personalization", destination: "/en/personalization", permanent: true },
      { source: "/old-money", destination: "/en/old-money", permanent: true },
      { source: "/contact", destination: "/en/contact", permanent: true },
      { source: "/watch/:id", destination: "/en/watch/:id", permanent: true },
      { source: "/about", destination: "/en/about", permanent: true },
      { source: "/faq", destination: "/en/faq", permanent: true },
      { source: "/delivery-returns", destination: "/en/delivery-returns", permanent: true },
      { source: "/privacy", destination: "/en/privacy", permanent: true },
      { source: "/terms", destination: "/en/terms", permanent: true },
    ];
  },
};

export default withNextIntl(nextConfig);
