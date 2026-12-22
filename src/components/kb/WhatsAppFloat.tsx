"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/** Small green WhatsApp button, bottom-right on every page (sits above the product page's buttons on phones). */
export function WhatsAppFloat() {
  const path = usePathname();
  const onProduct = /\/watch\//.test(path);
  const isHome = /^\/(en|ar|tr)\/?$/.test(path);
  // On the home first screen it would cover the slider arrows, so it appears once the visitor scrolls.
  const [show, setShow] = useState(!isHome);
  useEffect(() => {
    if (!isHome) return setShow(true);
    const on = () => setShow(window.scrollY > 400);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [isHome]);
  if (!show) return null;
  return (
    <a
      href="https://wa.me/905306044763?text=Hello%20KBCHRONO"
      aria-label="WhatsApp"
      className={`fixed right-4 z-[45] flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#25D366] shadow-[0_8px_24px_rgba(0,0,0,.25)] md:bottom-6 md:right-6 md:h-14 md:w-14 ${onProduct ? "bottom-[84px]" : "bottom-5"}`}
    >
      <svg width="28" height="28" viewBox="0 0 32 32" fill="#fff" aria-hidden="true">
        <path d="M16 3C8.8 3 3 8.7 3 15.8c0 2.5.7 4.9 2 7L3 29l6.4-2c2 1.1 4.3 1.7 6.6 1.7 7.2 0 13-5.7 13-12.8S23.2 3 16 3zm0 23.4c-2.1 0-4.1-.6-5.9-1.7l-.4-.3-3.8 1.2 1.2-3.7-.3-.4c-1.2-1.8-1.8-3.8-1.8-5.9C5 9.9 9.9 5.2 16 5.2s11 4.7 11 10.6-4.9 10.6-11 10.6zm6-7.9c-.3-.2-1.9-1-2.2-1.1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.4.3-.6.1-.2 0-.4 0-.6-.1-.2-.7-1.7-1-2.3-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.7s1.2 3.2 1.4 3.4c.2.2 2.4 3.6 5.8 5 .8.3 1.4.5 1.9.7.8.3 1.5.2 2.1.1.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z" />
      </svg>
    </a>
  );
}
