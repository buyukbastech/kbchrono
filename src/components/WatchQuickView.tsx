import { ArrowLeft, X, ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useAutoTranslate } from "@/hooks/useAutoTranslate";
import { supabase } from "@/lib/supabase";
import useEmblaCarousel from "embla-carousel-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import '@google/model-viewer';

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': any;
    }
  }
}

export function getProductDetailImages(
  watch: any,
  fetchedImages?: string[]
): string[] {
  if (!watch) return [];
  const sourceImages =
    Array.isArray(fetchedImages) && fetchedImages.length > 0
      ? fetchedImages
      : Array.isArray(watch.images)
      ? watch.images
      : [];

  const unique = Array.from(
    new Set(
      sourceImages.filter(
        (img: unknown): img is string =>
          typeof img === "string" && img.trim().length > 0
      )
    )
  );

  if (unique.length > 1) {
    const withoutCover = watch.image
      ? unique.filter((img) => img !== watch.image)
      : unique.slice(1);
    return withoutCover.length > 0 ? withoutCover : unique.slice(1);
  }

  if (unique.length === 1) return unique;
  return watch.image ? [watch.image] : [];
}

export default function WatchQuickView({
  watch,
  onClose,
  initialIndex = 0,
}: {
  watch: any;
  onClose: () => void;
  initialIndex?: number;
}) {
  const { t, i18n } = useTranslation();
  const [fetchedImages, setFetchedImages] = useState<string[] | undefined>(
    undefined
  );
  const [activeSlide, setActiveSlide] = useState(initialIndex);

  // If opened from CollectionGrid where `images` wasn't selected for speed, fetch full gallery on demand
  useEffect(() => {
    let active = true;
    if (
      watch?.is_from_db &&
      (!Array.isArray(watch.images) || watch.images.length === 0)
    ) {
      (async () => {
        try {
          const { data: bySlug } = await supabase
            .from("products")
            .select("images")
            .eq("slug", watch.id)
            .maybeSingle();

          if (active && Array.isArray(bySlug?.images) && bySlug.images.length > 0) {
            setFetchedImages(bySlug.images);
            return;
          }

          const { data: byId } = await supabase
            .from("products")
            .select("images")
            .eq("id", watch.id)
            .maybeSingle();

          if (active && Array.isArray(byId?.images) && byId.images.length > 0) {
            setFetchedImages(byId.images);
          }
        } catch {
          // Keep fallback cover image
        }
      })();
    }
    return () => {
      active = false;
    };
  }, [watch]);

  const { translated } = useAutoTranslate({
    name: watch.name || "", 
    collection: watch.collection || "", 
    tagline: watch.tagline || ""
  });
  const name = i18n.language === "tr" ? watch.name : (watch.is_from_db ? translated.name || watch.name : t(`watches.${watch.id}.name`, { defaultValue: watch.name }));
  const col  = i18n.language === "tr" ? watch.collection : (watch.is_from_db ? translated.collection || watch.collection : t(`watches.${watch.id}.collection`, { defaultValue: watch.collection }));

  const formattedPrice = watch.price ? (() => {
    const clean = String(watch.price).replace(/[₺$\s.]/g, '');
    const formatted = clean.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return `$ ${formatted}`;
  })() : '';

  const slides = useMemo(() => {
    const items: { type: '3d' | 'image'; src: string }[] = [];

    if (watch.model3d) {
      items.push({ type: '3d', src: watch.model3d });
    }

    const detailImages = getProductDetailImages(watch, fetchedImages);
    detailImages.forEach((img) => {
      if (!items.some((s) => s.src === img)) {
        items.push({ type: 'image', src: img });
      }
    });

    return items;
  }, [watch, fetchedImages]);

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: slides.length > 1,
    startIndex: Math.max(0, Math.min(initialIndex, Math.max(slides.length - 1, 0))),
  });

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.reInit();
    const target = Math.max(0, Math.min(initialIndex, Math.max(slides.length - 1, 0)));
    emblaApi.scrollTo(target, true);
    setActiveSlide(target);

    const onSelect = () => {
      setActiveSlide(emblaApi.selectedScrollSnap());
    };
    emblaApi.on("select", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi, slides.length, initialIndex]);
  
  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") scrollPrev();
      if (e.key === "ArrowRight") scrollNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, scrollPrev, scrollNext]);

  return (
    <div className="fixed inset-0 z-[200] flex flex-col bg-black animate-in fade-in zoom-in-95 duration-300">
      
      {/* Close / Back button */}
      <div className="absolute top-0 left-0 right-0 p-4 sm:p-6 flex justify-between items-center z-20 bg-gradient-to-b from-black/80 to-transparent pointer-events-none">
         <button onClick={onClose} className="flex items-center gap-2 text-white/70 hover:text-white text-[10px] sm:text-xs tracking-[0.2em] uppercase transition-colors pointer-events-auto">
           <ArrowLeft size={16} /> {t("common.back", "BACK TO COLLECTION")}
         </button>
         <div className="flex items-center gap-3 pointer-events-auto">
           {slides.length > 1 && (
             <span className="px-3 py-1 rounded-full bg-black/70 border border-white/15 text-[11px] tracking-[0.2em] text-white/80 tabular-nums">
               {activeSlide + 1} / {slides.length}
             </span>
           )}
           <button onClick={onClose} className="text-white/70 hover:text-white p-2">
             <X size={24} />
           </button>
         </div>
      </div>

      {/* Slider */}
      <div className="flex-1 w-full relative overflow-hidden" ref={emblaRef}>
        <div className="flex h-full w-full">
          {slides.map((slide, index) => (
            <div key={index} className="flex-[0_0_100%] min-w-0 h-full relative flex items-center justify-center p-4 sm:p-20">
              {slide.type === '3d' ? (
                <model-viewer
                  src={slide.src}
                  alt={name}
                  auto-rotate
                  camera-controls
                  interaction-prompt="none"
                  style={{ width: '100%', height: '100%', backgroundColor: 'transparent' }}
                  disable-zoom
                />
              ) : (
                <img src={slide.src} alt={`${name} - view ${index}`} className="w-full h-full object-contain pointer-events-none" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Arrows (Desktop) */}
      {slides.length > 1 && (
        <>
          <button 
            onClick={scrollPrev} 
            className="hidden sm:flex absolute left-8 top-1/2 -translate-y-1/2 w-12 h-12 bg-black/50 hover:bg-black/80 border border-white/10 rounded-full items-center justify-center text-white/70 hover:text-white transition-all z-20 pointer-events-auto"
          >
            <ChevronLeft size={24} />
          </button>
          <button 
            onClick={scrollNext} 
            className="hidden sm:flex absolute right-8 top-1/2 -translate-y-1/2 w-12 h-12 bg-black/50 hover:bg-black/80 border border-white/10 rounded-full items-center justify-center text-white/70 hover:text-white transition-all z-20 pointer-events-auto"
          >
            <ChevronRight size={24} />
          </button>
        </>
      )}

      {/* Top Info Box */}
      <div className="absolute top-16 left-4 sm:left-8 bg-black/90 backdrop-blur-xl p-4 sm:p-6 rounded-xl border border-white/10 max-w-[85vw] sm:max-w-md z-10 shadow-2xl animate-fade-in pointer-events-none" style={{ animationDelay: '0.1s' }}>
        <p className="text-[9px] tracking-[0.3em] uppercase text-gradient-gold mb-2">{col}</p>
        <h2 className="text-lg sm:text-xl font-semibold text-white leading-tight">{name}</h2>
      </div>

      {/* Bottom Action Box */}
      <div className="absolute bottom-6 right-4 sm:right-8 bg-black/90 backdrop-blur-xl p-4 sm:p-6 rounded-xl border border-white/10 w-[calc(100%-2rem)] sm:w-80 z-10 shadow-2xl animate-fade-up pointer-events-auto" style={{ animationDelay: '0.2s' }}>
        {formattedPrice && (
          <div className="text-lg font-bold text-gradient-gold mb-4">
            {formattedPrice}
          </div>
        )}
        <div className="flex flex-col gap-3">
          <a
            href={`https://wa.me/905306044763?text=${encodeURIComponent(`I want to request information about ${name}.`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full bg-gradient-gold text-primary-foreground py-3.5 text-[10px] tracking-[0.2em] uppercase font-bold text-center rounded-sm hover:opacity-90 transition-opacity"
          >
            {t("common.requestInfo", "REQUEST INFORMATION")}
          </a>
          
          {/* Book Viewing & Slider Navigation */}
          <div className="flex items-center justify-between border border-white/20 rounded-sm px-4 py-3 bg-black/50 hover:bg-white/5 transition-colors">
            {slides.length > 1 ? (
              <button onClick={scrollPrev} className="text-white/70 hover:text-white transition-colors p-1" aria-label="Previous image">
                <ChevronLeft size={16} />
              </button>
            ) : <div className="w-6" />}
            
            <a
              href={`https://wa.me/905306044763?text=${encodeURIComponent(`I want to book a viewing for ${name}.`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground text-[10px] tracking-[0.2em] uppercase font-semibold text-center"
            >
              {t("common.bookViewing", "BOOK VIEWING")}
            </a>
            
            {slides.length > 1 ? (
              <button onClick={scrollNext} className="text-white/70 hover:text-white transition-colors p-1" aria-label="Next image">
                <ChevronRight size={16} />
              </button>
            ) : <div className="w-6" />}
          </div>
        </div>
      </div>

    </div>
  );
}
