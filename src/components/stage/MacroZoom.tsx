"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

/**
 * Reference C: Pinned Scroll Macro Zoom (Section 6.4)
 * Opens clip-path from a tight macro crop to the full image as you scroll,
 * with headline and button fading in at 70%.
 */
export function MacroZoom({
  imageSrc,
  imageAlt,
}: {
  imageSrc: string;
  imageAlt: string;
}) {
  const t = useTranslations("home.macro");
  const locale = useLocale();
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const section = sectionRef.current;
    const frame = frameRef.current;
    const img = imgRef.current;
    const text = textRef.current;
    if (!section || !frame || !img || !text) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=110%",
          scrub: 1,
          pin: true,
        },
      });

      tl.fromTo(
        frame,
        { clipPath: "inset(22% 28% 22% 28%)" },
        { clipPath: "inset(0% 0% 0% 0%)", ease: "none", duration: 1 },
        0
      )
        .fromTo(
          img,
          { scale: 1.28 },
          { scale: 1.0, ease: "none", duration: 1 },
          0
        )
        .fromTo(
          text,
          { opacity: 0, y: 28 },
          { opacity: 1, y: 0, ease: "none", duration: 0.3 },
          0.68
        );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative h-screen w-full overflow-hidden bg-[#0B0B0C] text-[#F3EFE7]"
    >
      <div ref={frameRef} className="absolute inset-0 overflow-hidden">
        <img
          ref={imgRef}
          src={imageSrc}
          alt={imageAlt}
          className="h-full w-full object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/40" />
      </div>

      <div
        ref={textRef}
        className="relative z-10 flex h-full flex-col items-center justify-end pb-20 px-6 text-center"
      >
        <p className="small-caps-label text-[#C9A96E] mb-3">{t("eyebrow")}</p>
        <h2 className="headline-display max-w-2xl mb-8">{t("headline")}</h2>
        <Link
          href={`/${locale}/collections`}
          className="inline-flex min-h-[48px] items-center px-8 bg-[#F3EFE7] text-[#0B0B0C] small-caps-label font-medium hover:opacity-90 transition-opacity"
        >
          {t("cta")}
        </Link>
      </div>
    </section>
  );
}
