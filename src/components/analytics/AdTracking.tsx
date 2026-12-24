"use client";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { track, countForPanel } from "@/lib/track";

// Meta Pixel "KB Chrono Web Pixel" (kbchrono.ae business portfolio). GA stays off until an ID is set.
const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "1987345615578841";
const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "";

/** Meta Pixel + Google Analytics 4, page views on every route change, and WhatsApp taps anywhere on the site. */
export function AdTracking() {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const win = window as unknown as { fbq?: (...a: unknown[]) => void; gtag?: (...a: unknown[]) => void };
    win.fbq?.("track", "PageView");
    if (GA_ID) win.gtag?.("event", "page_view", { page_location: window.location.href, page_title: document.title });
  }, [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a[href*='wa.me']") as HTMLAnchorElement | null;
      if (!a) return;
      const pid = a.closest("[data-pid]")?.getAttribute("data-pid") || "";
      track("Contact", { content_name: a.getAttribute("data-wa") || "whatsapp", content_ids: pid ? [pid] : undefined });
      if (pid) countForPanel(pid, "wa");
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return (
    <>
      {META_PIXEL_ID ? (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${META_PIXEL_ID}');fbq('track','PageView');`}
        </Script>
      ) : null}
      {GA_ID ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA_ID}');`}
          </Script>
        </>
      ) : null}
    </>
  );
}
