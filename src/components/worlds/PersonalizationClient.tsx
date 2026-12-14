"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { LayoutGrid, List } from "lucide-react";
import type { Product } from "@/lib/commerce/types";
import { useStage } from "@/components/providers/StageProvider";
import { formatPrice } from "@/lib/currency";
import { buildWhatsAppUrl } from "@/components/shell/Concierge";
import { HangerRail } from "@/components/stage/HangerRail";

type PieceType = "caseback" | "bagTag" | "band";
type ScriptType = "latin" | "arabic";
type FontStyle = "serif" | "mono" | "italic";
type Placement = "center" | "lower";

/**
 * /personalization: Live Atelier Configurator
 * Interactive SVG engrave/emboss preview with cursor light shift,
 * supporting Latin and Arabic (RTL) scripts.
 */
export function PersonalizationClient({ products }: { products: Product[] }) {
  const t = useTranslations("personalizationPage");
  const tRare = useTranslations("rareBagsPage");
  const tCat = useTranslations("catalog");
  const locale = useLocale();
  const { setScene, currency } = useStage();
  const [catalogView, setCatalogView] = useState<"grid" | "rail">("grid");

  const [piece, setPiece] = useState<PieceType>("caseback");
  const [script, setScript] = useState<ScriptType>(
    locale === "ar" ? "arabic" : "latin"
  );
  const [text, setText] = useState(locale === "ar" ? "ك · ب" : "K · B");
  const [font, setFont] = useState<FontStyle>("serif");
  const [placement, setPlacement] = useState<Placement>("center");
  const [giftBox, setGiftBox] = useState(true);
  const [cardMessage, setCardMessage] = useState("");
  const [light, setLight] = useState({ x: 35, y: 30 });

  useEffect(() => {
    setScene("MIDNIGHT");
  }, [setScene]);

  const maxChars = piece === "band" ? 18 : 12;
  const isArabic = script === "arabic" || /[\u0600-\u06FF]/.test(text);

  const fontFamily = isArabic
    ? "var(--font-amiri)"
    : font === "mono"
    ? "var(--font-mono)"
    : "var(--font-bodoni)";

  const waMsg = [
    t("waHeader"),
    `${t("waPiece")}: ${t(`pieces.${piece}`)}`,
    `${t("waScript")}: ${t(script)}`,
    `${t("waText")}: "${text}"`,
    `${t("waFont")}: ${t(`fonts.${font}`)} · ${t("waPlacement")}: ${t(placement)}`,
    `${t("waGiftBox")}: ${giftBox ? t("yes") : t("no")}`,
    cardMessage ? `${t("waCardMessage")}: "${cardMessage}"` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <div className="pt-28 pb-28 min-h-screen">
      <div className="mx-auto max-w-stage px-5 lg:px-12">
        <div className="pb-12 hairline-b space-y-3">
          <p className="small-caps-label" style={{ color: "var(--scene-accent)" }}>
            {t("subtitle")}
          </p>
          <h1 className="scene-word">{t("title")}</h1>
        </div>

        {/* Live Configurator Split */}
        <div className="py-14 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left: Live SVG Preview with cursor light shift */}
          <div
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setLight({
                x: Math.round(((e.clientX - rect.left) / rect.width) * 100),
                y: Math.round(((e.clientY - rect.top) / rect.height) * 100),
              });
            }}
            className="lg:col-span-6 lg:sticky lg:top-28 flex flex-col items-center justify-center p-10 sm:p-16 hairline-all bg-[var(--scene-surface)] min-h-[420px]"
          >
            <svg
              viewBox="0 0 360 360"
              className="w-full max-w-[340px]"
              aria-label="Live engraving preview"
            >
              <defs>
                <radialGradient
                  id="live-surface-light"
                  cx={`${light.x}%`}
                  cy={`${light.y}%`}
                  r="75%"
                >
                  <stop
                    offset="0%"
                    stopColor={piece === "bagTag" ? "#5A3A28" : "#44413B"}
                  />
                  <stop
                    offset="60%"
                    stopColor={piece === "bagTag" ? "#2E1C13" : "#1B1A19"}
                  />
                  <stop offset="100%" stopColor="#0B0B0C" />
                </radialGradient>
                <filter id="atelier-engrave">
                  <feDropShadow dx="0" dy="1.2" stdDeviation="0.6" floodColor="#000000" floodOpacity="0.9" />
                  <feDropShadow dx="0" dy="-0.5" stdDeviation="0.5" floodColor="#F3EFE7" floodOpacity="0.35" />
                </filter>
              </defs>

              {piece === "caseback" && (
                <>
                  <circle cx="180" cy="180" r="152" fill="url(#live-surface-light)" stroke="#C9A96E" strokeOpacity="0.55" strokeWidth="1.5" />
                  <circle cx="180" cy="180" r="134" fill="none" stroke="#F3EFE7" strokeOpacity="0.14" strokeWidth="1" />
                </>
              )}

              {piece === "bagTag" && (
                <>
                  <path
                    d="M110 56 L250 56 L268 96 L268 308 L92 308 L92 96 Z"
                    fill="url(#live-surface-light)"
                    stroke="#C9A96E"
                    strokeOpacity="0.5"
                    strokeWidth="1.5"
                  />
                  <circle cx="180" cy="84" r="10" fill="#0B0B0C" stroke="#C9A96E" strokeWidth="1.5" />
                </>
              )}

              {piece === "band" && (
                <rect
                  x="28"
                  y="112"
                  width="304"
                  height="136"
                  fill="url(#live-surface-light)"
                  stroke="#C9A96E"
                  strokeOpacity="0.5"
                  strokeWidth="1.5"
                />
              )}

              <text
                x="180"
                y={placement === "center" ? 190 : 244}
                textAnchor="middle"
                direction={isArabic ? "rtl" : "ltr"}
                fill="#E5D5B2"
                filter="url(#atelier-engrave)"
                fontFamily={fontFamily}
                fontStyle={font === "italic" && !isArabic ? "italic" : "normal"}
                fontSize={text.length > 10 ? 22 : 34}
                letterSpacing={isArabic ? 0 : 4}
              >
                {text || (isArabic ? "ك · ب" : "K · B")}
              </text>
            </svg>
            <p className="mt-6 font-mono text-[10px] tracking-[0.18em] uppercase opacity-55">
              {t("leadTime")}
            </p>
          </div>

          {/* Right: 3-step controls */}
          <div className="lg:col-span-6 space-y-10">
            {/* Step 1: Piece */}
            <div className="space-y-3">
              <p className="small-caps-label" style={{ color: "var(--scene-accent)" }}>
                {t("step1")}
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(["caseback", "bagTag", "band"] as PieceType[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPiece(p)}
                    className={`min-h-[48px] px-3 text-xs hairline-all transition-colors ${
                      piece === p
                        ? "border-[var(--scene-accent)] bg-[var(--scene-surface)]"
                        : "opacity-60 hover:opacity-100"
                    }`}
                  >
                    {t(`pieces.${p}`)}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Engraving */}
            <div className="space-y-5 pt-6 hairline-t">
              <p className="small-caps-label" style={{ color: "var(--scene-accent)" }}>
                {t("step2")}
              </p>

              {/* Script toggle */}
              <div className="flex gap-2">
                {(["latin", "arabic"] as ScriptType[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setScript(s);
                      setText(s === "arabic" ? "ك · ب" : "K · B");
                    }}
                    className={`min-h-[40px] px-5 small-caps-label hairline-all ${
                      script === s ? "border-[var(--scene-accent)] opacity-100" : "opacity-55"
                    }`}
                  >
                    {t(s)}
                  </button>
                ))}
              </div>

              {/* Text input */}
              <div className="space-y-1.5">
                <div className="flex justify-between font-mono text-[10px] uppercase opacity-60">
                  <span>{t("textLabel")}</span>
                  <span>
                    {text.length} / {maxChars}
                  </span>
                </div>
                <input
                  type="text"
                  maxLength={maxChars}
                  value={text}
                  dir={script === "arabic" ? "rtl" : "ltr"}
                  onChange={(e) => setText(e.target.value)}
                  className="w-full h-12 bg-transparent px-4 font-display text-xl hairline-all focus:border-[var(--scene-accent)] focus:outline-none"
                />
              </div>

              {/* Typeface & Placement */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <p className="font-mono text-[10px] uppercase opacity-60">{t("font")}</p>
                  <div className="flex gap-2">
                    {(["serif", "italic", "mono"] as FontStyle[]).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setFont(f)}
                        className={`flex-1 min-h-[40px] text-xs uppercase hairline-all ${
                          font === f ? "border-[var(--scene-accent)]" : "opacity-55"
                        }`}
                      >
                        {t(`fonts.${f}`)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="font-mono text-[10px] uppercase opacity-60">{t("placement")}</p>
                  <div className="flex gap-2">
                    {(["center", "lower"] as Placement[]).map((pl) => (
                      <button
                        key={pl}
                        type="button"
                        onClick={() => setPlacement(pl)}
                        className={`flex-1 min-h-[40px] text-xs hairline-all ${
                          placement === pl ? "border-[var(--scene-accent)]" : "opacity-55"
                        }`}
                      >
                        {t(pl)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Step 3: Packaging */}
            <div className="space-y-4 pt-6 hairline-t">
              <p className="small-caps-label" style={{ color: "var(--scene-accent)" }}>
                {t("step3")}
              </p>
              <label className="flex items-center gap-3 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={giftBox}
                  onChange={(e) => setGiftBox(e.target.checked)}
                  className="h-4 w-4 accent-[#C9A96E]"
                />
                <span>{t("giftBox")}</span>
              </label>
              <textarea
                rows={2}
                maxLength={140}
                value={cardMessage}
                onChange={(e) => setCardMessage(e.target.value)}
                placeholder={t("cardMessage")}
                className="w-full bg-transparent px-4 py-3 text-sm hairline-all focus:border-[var(--scene-accent)] focus:outline-none"
              />
            </div>

            <a
              href={buildWhatsAppUrl(waMsg)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full min-h-[52px] items-center justify-center small-caps-label font-medium transition-opacity hover:opacity-90"
              style={{
                backgroundColor: "var(--scene-fg)",
                color: "var(--scene-bg)",
              }}
            >
              {t("sendRequest")}
            </a>
          </div>
        </div>

        {/* Existing Bespoke Accessories from Catalog */}
        {products.length > 0 && (
          <section className="pt-16 hairline-t">
            <div className="mb-8 flex items-center justify-between gap-4">
              <p className="small-caps-label opacity-60">
                {t("atelierPieces")} ({products.length})
              </p>
              <div className="flex items-center gap-1 hairline-all p-0.5">
                <button
                  type="button"
                  onClick={() => setCatalogView("grid")}
                  aria-label={tCat("gridView")}
                  className={`flex h-8 w-8 items-center justify-center transition-opacity cursor-pointer ${
                    catalogView === "grid" ? "opacity-100 bg-[var(--scene-surface)]" : "opacity-45"
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" strokeWidth={1.25} />
                </button>
                <button
                  type="button"
                  onClick={() => setCatalogView("rail")}
                  aria-label={tRare("railView")}
                  title={tRare("railView")}
                  className={`flex h-8 w-8 items-center justify-center transition-opacity cursor-pointer ${
                    catalogView === "rail" ? "opacity-100 bg-[var(--scene-surface)]" : "opacity-45"
                  }`}
                >
                  <List className="h-3.5 w-3.5" strokeWidth={1.25} />
                </button>
              </div>
            </div>

            {catalogView === "rail" ? (
              <div className="-mx-5 lg:-mx-12">
                <HangerRail
                  products={products}
                  compact
                  eyebrow={t("subtitle")}
                  headline={t("atelierPieces")}
                  maxItems={48}
                />
              </div>
            ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {products.map((item) => (
                <Link
                  key={item.id}
                  href={`/${locale}/watch/${item.slug}`}
                  className="group p-4 hairline-all bg-[var(--scene-surface)] hover:border-[var(--scene-accent)] transition-colors"
                >
                  <div className="aspect-square flex items-center justify-center p-4 mb-3">
                    <img
                      src={item.coverImage}
                      alt={item.name}
                      loading="lazy"
                      className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <p className="font-mono text-[10px] opacity-55">{item.reference}</p>
                  <p className="font-display text-base truncate">{item.name}</p>
                  <p className="font-mono text-xs mt-1 tabular-nums" style={{ color: "var(--scene-accent)" }}>
                    {formatPrice(item.priceUsd, currency, locale)}
                  </p>
                </Link>
              ))}
            </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
