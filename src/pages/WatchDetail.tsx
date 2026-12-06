import { useParams, Link } from "react-router-dom";
import { useState, useEffect, useMemo, useCallback } from "react";
import { watches } from "@/data/watches";
import { supabase } from "@/lib/supabase";
import LuxuryNav from "@/components/LuxuryNav";
import LuxuryFooter from "@/components/LuxuryFooter";
import WatchQuickView, { getProductDetailImages } from "@/components/WatchQuickView";
import { useReveal } from "@/hooks/useReveal";
import { useAutoTranslate } from "@/hooks/useAutoTranslate";
import { ArrowLeft, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";

const WatchDetail = () => {
  const { id } = useParams();
  const [watch, setWatch] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showQuickView, setShowQuickView] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true },
    [Autoplay({ delay: 4000, stopOnInteraction: true })]
  );
  const ref = useReveal([watch]);
  const { t, i18n } = useTranslation();

  // ── Load product from Supabase (or local fallback) ────────────────────────
  useEffect(() => {
    window.scrollTo(0, 0);
    setActiveIndex(0);

    async function getWatch() {
      setLoading(true);
      try {
        let { data } = await supabase
          .from("products")
          .select("*")
          .eq("slug", id)
          .maybeSingle();

        if (!data && id) {
          const fallbackRes = await supabase
            .from("products")
            .select("*")
            .eq("id", id)
            .maybeSingle();
          data = fallbackRes.data;
        }

        if (data) {
          setWatch({
            id: data.id,
            name: data.name,
            collection: data.collection,
            tagline: data.tagline,
            description: data.description,
            price: data.price,
            image: data.image,
            images: data.images,
            specs: {
              movement: data.movement,
              case_material: data.case_material,
              case_size: data.case_size,
              water_resistance: data.water_resistance,
              power_reserve: data.power_reserve,
              crystal: data.crystal,
            },
            story: data.story || data.description,
            is_from_db: true,
            views_count: data.views_count || 0,
          });

          supabase
            .rpc("increment_views", { product_id: data.id })
            .then(({ error: rpcError }) => {
              if (rpcError) {
                supabase
                  .from("products")
                  .update({ views_count: (data.views_count || 0) + 1 })
                  .eq("id", data.id);
              }
            });

          setLoading(false);
          return;
        }
      } catch {
        // fall through to local
      }

      const local = watches.find((w) => w.id === id);
      if (local) setWatch({ ...local, slug: local.id });
      setLoading(false);
    }
    getWatch();
  }, [id]);

  useEffect(() => {
    if (watch) {
      const dataLayer = (window as any).dataLayer || [];
      dataLayer.push({
        ecommerce: {
          detail: {
            products: [
              {
                id: watch.id || watch.slug || id,
                name: watch.name,
                category: watch.collection,
                price: watch.price
              }
            ]
          }
        }
      });
      (window as any).dataLayer = dataLayer;
    }
  }, [watch, id]);

  const galleryImages = useMemo(() => getProductDetailImages(watch), [watch]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.reInit();
    emblaApi.scrollTo(0, true);
    setActiveIndex(0);

    const onSelect = () => {
      setActiveIndex(emblaApi.selectedScrollSnap());
    };
    emblaApi.on("select", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi, galleryImages]);

  const handleSelectImage = useCallback(
    (idx: number) => {
      setActiveIndex(idx);
      if (emblaApi) {
        const autoplay = (emblaApi.plugins() as any)?.autoplay;
        autoplay?.stop?.();
        emblaApi.scrollTo(idx);
      }
    },
    [emblaApi]
  );

  // ── Auto-translate all text content ──────────────────────────────────────
  // Build translatable content object from watch data (always from Turkish source)
  const translatableContent = watch
    ? {
        name: watch.name || "",
        collection: watch.collection || "",
        description: watch.description || "",
        tagline: watch.tagline || "",
        // specs
        movement: watch.specs?.movement || "",
        case_material: watch.specs?.case_material || "",
        water_resistance: watch.specs?.water_resistance || "",
        power_reserve: watch.specs?.power_reserve || "",
        crystal: watch.specs?.crystal || "",
      }
    : {};

  const { translated, isTranslating } = useAutoTranslate(translatableContent);

  // ── Helper: get translated value, fallback to static i18n, then Turkish ──
  const getVal = (field: string, fallback: string): string => {
    const lang = i18n.language;
    if (lang === "tr") return fallback;

    // 1. Auto-translated value (from hook)
    const auto = (translated as any)[field];
    if (auto && auto !== fallback) return auto;

    // 2. Static i18n config (built-in products)
    const staticKey = `watches.${id}.${field}`;
    const staticVal = t(staticKey);
    if (staticVal !== staticKey) return staticVal;

    // 3. Turkish fallback
    return fallback;
  };

  // ─────────────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center space-y-4">
        <Loader2 className="h-8 w-8 animate-spin text-gold" />
        <p className="text-muted-foreground animate-pulse">Eser yükleniyor...</p>
      </div>
    );
  }

  if (!watch) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">{t("common.notFound")}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" ref={ref}>
      <LuxuryNav />

      {/* Translation indicator */}
      {isTranslating && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-background/90 backdrop-blur-md border border-gold/30 text-gold text-xs px-4 py-2 rounded-full shadow-lg">
          <Loader2 className="h-3 w-3 animate-spin" />
          {i18n.language === "ar" ? "جارٍ الترجمة..." : "Translating..."}
        </div>
      )}

      {/* Hero */}
      <section className="pt-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-8">
          <Link
            to="/collections"
            className="inline-flex items-center gap-2 text-muted-foreground text-xs tracking-[0.2em] uppercase hover:text-foreground transition-colors"
          >
            <ArrowLeft
              size={14}
              className={i18n.language === "ar" ? "rotate-180" : ""}
            />
            {t("common.back")}
          </Link>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start">
          {/* Image Showcase + Ordered Uploaded Gallery */}
          <div className="w-full max-w-[560px] mx-auto lg:sticky lg:top-24 z-10 flex flex-col gap-3.5">
            <div
              className="relative overflow-hidden bg-black aspect-[4/5] w-full rounded-xl border border-primary/20 shadow-2xl group cursor-pointer"
              onClick={() => setShowQuickView(true)}
            >
              {galleryImages.length > 0 ? (
                <div className="embla h-full w-full" ref={emblaRef} dir="ltr">
                  <div
                    className="embla__container h-full w-full flex"
                    style={{ direction: "ltr" }}
                  >
                    {galleryImages.map((img: string, idx: number) => (
                      <div
                        className="embla__slide flex-[0_0_100%] h-full min-w-0"
                        key={`${img}-${idx}`}
                      >
                        <img
                          src={img}
                          alt={`${watch.name} - ${idx + 1}`}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      </div>
                    ))}
                  </div>

                  {galleryImages.length > 1 && (
                    <>
                      <div className="absolute top-4 right-4 z-10 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-[11px] tracking-[0.2em] text-white/90 tabular-nums pointer-events-none">
                        {activeIndex + 1} / {galleryImages.length}
                      </div>

                      <div
                        className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-3 z-10 pointer-events-auto"
                        dir="ltr"
                      >
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            (emblaApi?.plugins() as any)?.autoplay?.stop?.();
                            emblaApi?.scrollPrev();
                          }}
                          className="h-10 w-10 flex items-center justify-center rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-white hover:bg-primary hover:text-black hover:border-primary transition-colors"
                          aria-label="Previous image"
                        >
                          <ChevronLeft size={20} />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            (emblaApi?.plugins() as any)?.autoplay?.stop?.();
                            emblaApi?.scrollNext();
                          }}
                          className="h-10 w-10 flex items-center justify-center rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-white hover:bg-primary hover:text-black hover:border-primary transition-colors"
                          aria-label="Next image"
                        >
                          <ChevronRight size={20} />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <img
                  src={watch.image}
                  alt={watch.name}
                  width={800}
                  height={1000}
                  className="w-full h-full object-cover animate-fade-in transition-transform duration-700 group-hover:scale-105"
                />
              )}

              {/* Center Hint */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100">
                <span className="text-white text-xs tracking-widest uppercase border border-white/30 bg-black/40 px-6 py-2 rounded-full backdrop-blur-sm">
                  {t("common.quickView")}
                </span>
              </div>
            </div>

            {/* Ordered Gallery Thumbnails Grid */}
            {galleryImages.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 sm:gap-2.5 w-full">
                {galleryImages.map((img: string, idx: number) => {
                  const isSelected = idx === activeIndex;
                  return (
                    <button
                      key={`thumb-${img}-${idx}`}
                      type="button"
                      onClick={() => handleSelectImage(idx)}
                      className={`relative aspect-square overflow-hidden rounded-lg bg-black transition-all duration-300 cursor-pointer ${
                        isSelected
                          ? "border-2 border-[#D4AF37] shadow-[0_0_16px_rgba(212,175,55,0.45)] opacity-100"
                          : "border border-white/10 opacity-60 hover:opacity-100 hover:border-primary/40"
                      }`}
                      aria-label={`${watch.name} - ${idx + 1}`}
                    >
                      <img
                        src={img}
                        alt={`${watch.name} - ${idx + 1}`}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="px-2 lg:px-4 py-6 lg:py-16 flex flex-col justify-center">
            <p className="text-primary text-xs tracking-[0.4em] uppercase mb-4 reveal">
              {getVal("collection", watch.collection)}
            </p>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-4 reveal reveal-delay-1">
              {getVal("name", watch.name)}
            </h1>
            <div className="luxury-line w-16 mb-8 reveal reveal-delay-2" />
            <p className="text-muted-foreground leading-relaxed mb-12 reveal reveal-delay-3">
              {getVal("description", watch.description)}
            </p>

            <p className="text-2xl font-bold text-gradient-gold mb-12 reveal reveal-delay-3">
              {watch.price ? (() => {
                const clean = watch.price.replace(/[₺$\s.]/g, '');
                const formatted = clean.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
                return `$ ${formatted}`; // "Quiet Luxury" için hafif boşluklu lüks format: $ 48.500
              })() : ''}
            </p>

            <div className="flex flex-col sm:flex-row gap-4 reveal reveal-delay-4">
              <a
                href="https://wa.me/905306044763"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-gradient-gold text-primary-foreground px-10 py-4 text-xs tracking-[0.3em] uppercase font-semibold hover:opacity-90 transition-opacity duration-300 text-center"
              >
                {t("common.requestInfo")}
              </a>
              <a
                href="https://wa.me/905306044763"
                target="_blank"
                rel="noopener noreferrer"
                className="border border-primary/30 text-foreground px-10 py-4 text-xs tracking-[0.3em] uppercase font-semibold hover:border-primary/60 transition-colors duration-300 text-center"
              >
                {t("common.bookViewing")}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Specs */}
      <section className="py-32 px-6 lg:px-12 bg-card/50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-primary text-xs tracking-[0.4em] uppercase mb-4 reveal">
              {t("common.specs")}
            </p>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight reveal reveal-delay-1">
              {t("common.engineering")}
            </h2>
            <div className="luxury-line w-24 mx-auto mt-8 reveal reveal-delay-2" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-border">
            {Object.entries(watch.specs).map(([key, value], i) => (
              <div
                key={key}
                className={`bg-background p-8 reveal reveal-delay-${Math.min(i + 1, 4)}`}
              >
                <p className="text-muted-foreground text-xs tracking-[0.2em] uppercase mb-3">
                  {t(`common.specLabels.${key}`, {
                    defaultValue: key.replace(/_/g, " "),
                  })}
                </p>
                <p className="text-foreground font-medium">
                  {getVal(key, value as string)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <LuxuryFooter />
      
      {showQuickView && (
        <WatchQuickView
          watch={watch}
          initialIndex={activeIndex}
          onClose={() => setShowQuickView(false)}
        />
      )}
    </div>
  );
};

export default WatchDetail;
