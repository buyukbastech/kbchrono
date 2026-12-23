"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Expand, Heart, Play, X } from "lucide-react";
import { ProductVideo, videoEmbed } from "./ProductVideo";
import { cardSize, sized } from "@/lib/commerce/coverFix";

/**
 * Product photos: one gallery (cover first, then our own detail photos, no duplicates).
 * Phone: swipe, counter, thumbnails; tap opens full screen. Desktop: thumbnails on the left, arrows, click for full screen.
 */
export function ProductGallery({
  cover,
  photos,
  name,
  video,
  saved,
  onSave,
}: {
  cover: string;
  photos: string[];
  name: string;
  video?: string;
  saved: boolean;
  onSave: () => void;
}) {
  const shots = [cover, ...photos].filter(Boolean);
  const hasVideo = !!(video && videoEmbed(video));
  const count = shots.length + (hasVideo ? 1 : 0);
  const [idx, setIdx] = useState(0);
  const [full, setFull] = useState(false);
  // the small copy from the list page shows at once; the sharp one replaces it as soon as it has loaded (never both: they would darken)
  const [coverReady, setCoverReady] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const thumbs = useRef<HTMLDivElement>(null);
  const fullTrack = useRef<HTMLDivElement>(null);

  const go = useCallback(
    (i: number, el: HTMLDivElement | null = track.current, smooth = true) => {
      const n = Math.max(0, Math.min(count - 1, i));
      setIdx(n);
      if (el) el.scrollTo({ left: n * el.clientWidth, behavior: smooth ? "smooth" : "auto" });
    },
    [count]
  );
  const onScroll = (el: HTMLDivElement) => {
    const n = Math.round(el.scrollLeft / el.clientWidth);
    if (n !== idx) setIdx(n);
  };
  // keep the active thumbnail in view
  useEffect(() => {
    const t = thumbs.current?.children[idx] as HTMLElement | undefined;
    t?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  }, [idx]);
  // full screen: open on the same photo, lock page scroll, arrow keys / Esc
  useEffect(() => {
    if (!full) return;
    requestAnimationFrame(() => go(idx, fullTrack.current, false));
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFull(false);
      if (e.key === "ArrowRight") go(idx + 1, fullTrack.current);
      if (e.key === "ArrowLeft") go(idx - 1, fullTrack.current);
    };
    window.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", key);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [full]);
  const close = () => {
    setFull(false);
    requestAnimationFrame(() => go(idx, track.current, false));
  };

  const slide = (s: string, i: number) =>
    i === 0 ? (
      // studio cover: cut out on the soft background, like the catalogue
      // eslint-disable-next-line @next/next/no-img-element
      // the card-size copy is already on the phone from the list page: shows at once, the sharp one paints over it
      <>
        {!coverReady ? <img src={cardSize(s)} alt="" aria-hidden draggable={false} className="kb-cut absolute left-[9%] top-[7%] h-[86%] w-[82%] object-contain" /> : null}
        <img
          src={s}
          alt={name}
          loading="eager"
          fetchPriority="high"
          draggable={false}
          ref={(el) => { if (el?.complete && el.naturalWidth && !coverReady) setCoverReady(true); }}
          onLoad={() => setCoverReady(true)}
          className={`kb-cut absolute left-[9%] top-[7%] h-[86%] w-[82%] object-contain ${coverReady ? "" : "opacity-0"}`}
        />
      </>
    ) : (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={sized(s, 1080)} alt={`${name} – photo ${i + 1}`} loading={i < 3 ? "eager" : "lazy"} decoding="async" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
    );

  const counter = (
    <span className="kb-mono pointer-events-none absolute bottom-3 left-3 bg-[#0B0B0C]/70 px-2.5 py-1 text-[9.5px] tracking-[.14em] text-white md:bottom-4 md:left-4">
      {idx + 1} / {count}
    </span>
  );

  return (
    // photos always run left-to-right (also on the Arabic site), so swiping and the counter work the same everywhere
    <div dir="ltr" className="md:flex md:gap-4">
      {/* Desktop: thumbnails on the left */}
      <div className="kb-noscroll hidden max-h-[640px] w-[76px] flex-none flex-col gap-2 overflow-y-auto md:flex">
        {shots.map((s, i) => (
          <button key={s + i} type="button" onClick={() => go(i)} aria-label={`Photo ${i + 1}`} className={`relative h-[92px] w-[76px] flex-none overflow-hidden border ${i === idx ? "border-[var(--kb-ink)]" : "border-[var(--kb-line)] opacity-70 hover:opacity-100"}`} style={i === 0 ? { background: "radial-gradient(60% 60% at 50% 50%,#FFFFFF,#E9E6E0)" } : undefined}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={i === 0 ? cardSize(s) : sized(s, 200)} alt="" loading="lazy" className={`h-full w-full ${i === 0 ? "kb-cut object-contain p-1.5" : "object-cover"}`} />
          </button>
        ))}
        {hasVideo ? (
          <button type="button" onClick={() => go(shots.length)} aria-label="Video" className={`relative flex h-[92px] w-[76px] flex-none items-center justify-center border bg-[#111] text-white ${idx === shots.length ? "border-[var(--kb-ink)]" : "border-[var(--kb-line)]"}`}>
            <Play size={18} fill="currentColor" />
          </button>
        ) : null}
      </div>

      <div className="min-w-0 flex-1">
        <div className="relative">
        {/* Main photo: swipe on phone, arrows on desktop, tap for full screen */}
        <div
          ref={track}
          onScroll={(e) => onScroll(e.currentTarget)}
          className="kb-noscroll flex h-[420px] snap-x snap-mandatory overflow-x-auto md:h-[640px] md:border md:border-[var(--kb-line)]"
        >
          {shots.map((s, i) => (
            <button
              key={s + i}
              type="button"
              onClick={() => setFull(true)}
              aria-label="Open full screen"
              className="relative h-full w-full flex-none cursor-zoom-in snap-center overflow-hidden"
              style={{ background: i === 0 ? "radial-gradient(60% 60% at 50% 50%,#FFFFFF,#E9E6E0)" : "#E9E6E0" }}
            >
              {slide(s, i)}
            </button>
          ))}
          {hasVideo && video ? (
            <div className="relative flex h-full w-full flex-none snap-center items-center justify-center bg-[#111]">
              <div className={videoEmbed(video)?.tall ? "aspect-[9/16] h-full max-w-full" : "aspect-video w-full"}>
                {idx === shots.length ? <ProductVideo url={video} title={name} /> : null}
              </div>
            </div>
          ) : null}
        </div>
        {counter}
        <button type="button" aria-label="Save" onClick={onSave} className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 md:right-4 md:top-4">
          <Heart size={17} strokeWidth={1.4} fill={saved ? "#0B0B0C" : "none"} />
        </button>
        <button type="button" aria-label="Full screen" onClick={() => setFull(true)} className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 md:bottom-4 md:right-4">
          <Expand size={15} strokeWidth={1.6} />
        </button>
        {idx > 0 ? (
          <button type="button" aria-label="Previous" onClick={() => go(idx - 1)} className="absolute left-4 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow-sm md:flex">
            <ChevronLeft size={20} strokeWidth={1.4} />
          </button>
        ) : null}
        {idx < count - 1 ? (
          <button type="button" aria-label="Next" onClick={() => go(idx + 1)} className="absolute right-4 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow-sm md:flex">
            <ChevronRight size={20} strokeWidth={1.4} />
          </button>
        ) : null}
        </div>

        {/* Phone: thumbnails under the photo */}
        <div ref={thumbs} className="kb-noscroll mt-2.5 flex gap-1.5 overflow-x-auto px-3 md:hidden">
          {shots.map((s, i) => (
            <button key={s + i} type="button" onClick={() => go(i)} aria-label={`Photo ${i + 1}`} className={`relative h-[62px] w-[52px] flex-none overflow-hidden border ${i === idx ? "border-[var(--kb-ink)]" : "border-[var(--kb-line)] opacity-75"}`} style={i === 0 ? { background: "radial-gradient(60% 60% at 50% 50%,#FFFFFF,#E9E6E0)" } : undefined}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={i === 0 ? cardSize(s) : sized(s, 200)} alt="" loading="lazy" className={`h-full w-full ${i === 0 ? "kb-cut object-contain p-1" : "object-cover"}`} />
            </button>
          ))}
          {hasVideo ? (
            <button type="button" onClick={() => go(shots.length)} aria-label="Video" className={`flex h-[62px] w-[52px] flex-none items-center justify-center border bg-[#111] text-white ${idx === shots.length ? "border-[var(--kb-ink)]" : "border-[var(--kb-line)]"}`}>
              <Play size={15} fill="currentColor" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Full screen viewer */}
      {full && typeof document !== "undefined" ? createPortal(
        <div dir="ltr" className="fixed inset-0 flex flex-col bg-[#0B0B0C]" style={{ zIndex: 2147483000 }} role="dialog" aria-label={name}>
          <div className="flex items-center justify-between px-4 py-3 text-white">
            <span className="kb-mono text-[10px] tracking-[.16em]">
              {idx + 1} / {count}
            </span>
            <button type="button" onClick={close} aria-label="Close" className="flex h-10 w-10 items-center justify-center">
              <X size={22} strokeWidth={1.4} />
            </button>
          </div>
          <div ref={fullTrack} onScroll={(e) => onScroll(e.currentTarget)} className="kb-noscroll flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto">
            {shots.map((s, i) => (
              <div key={s + i} className="relative h-full w-full flex-none snap-center" style={i === 0 ? { background: "radial-gradient(60% 60% at 50% 50%,#FFFFFF,#E9E6E0)" } : undefined}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={i === 0 ? s : sized(s, 1800)} alt="" draggable={false} className={`absolute inset-0 m-auto max-h-full max-w-full object-contain ${i === 0 ? "kb-cut p-[8%]" : ""}`} style={{ touchAction: "pan-x pinch-zoom" }} />
              </div>
            ))}
            {hasVideo && video ? (
              <div className="flex h-full w-full flex-none snap-center items-center justify-center">
                <div className={videoEmbed(video)?.tall ? "aspect-[9/16] h-full max-w-full" : "aspect-video w-full"}>
                  {idx === shots.length ? <ProductVideo url={video} title={name} /> : null}
                </div>
              </div>
            ) : null}
          </div>
          <button type="button" aria-label="Previous" onClick={() => go(idx - 1, fullTrack.current)} className={`absolute left-4 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white md:flex ${idx === 0 ? "md:invisible" : ""}`}>
            <ChevronLeft size={24} strokeWidth={1.4} />
          </button>
          <button type="button" aria-label="Next" onClick={() => go(idx + 1, fullTrack.current)} className={`absolute right-4 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white md:flex ${idx === count - 1 ? "md:invisible" : ""}`}>
            <ChevronRight size={24} strokeWidth={1.4} />
          </button>
          <div className="kb-noscroll flex justify-start gap-1.5 overflow-x-auto px-4 py-3 md:justify-center">
            {shots.map((s, i) => (
              <button key={s + i} type="button" onClick={() => go(i, fullTrack.current)} aria-label={`Photo ${i + 1}`} className={`h-14 w-12 flex-none overflow-hidden border ${i === idx ? "border-white" : "border-transparent opacity-50"}`} style={i === 0 ? { background: "#EEE" } : undefined}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={i === 0 ? cardSize(s) : sized(s, 200)} alt="" loading="lazy" className={`h-full w-full ${i === 0 ? "kb-cut object-contain p-1" : "object-cover"}`} />
              </button>
            ))}
          </div>
        </div>,
        document.body
      ) : null}
    </div>
  );
}
