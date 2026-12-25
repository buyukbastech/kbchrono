"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { getTimeBasedScene, type SceneId } from "@/lib/scenes";
import { CURRENCIES, type CurrencyCode, currencyForCountry, applyLiveRates } from "@/lib/currency";
import type { Product } from "@/lib/commerce/types";

export type CursorMode = "default" | "loupe" | "drag" | "view";

export interface BagItem {
  key: string;
  product: Product;
  variantLabel: string;
  size?: string;
  quantity: number;
}

interface StageContextValue {
  scene: SceneId;
  setScene: (scene: SceneId, playTick?: boolean) => void;
  toggleDayNight: () => void;
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  bag: BagItem[];
  bagCount: number;
  subtotalUsd: number;
  bagOpen: boolean;
  setBagOpen: (open: boolean) => void;
  addToBag: (product: Product, variantLabel?: string, size?: string, qty?: number) => void;
  removeFromBag: (key: string) => void;
  updateBagQty: (key: string, delta: number) => void;
  giftWrap: boolean;
  setGiftWrap: (v: boolean) => void;
  giftNote: string;
  setGiftNote: (v: string) => void;
  wishlist: string[];
  toggleWishlist: (id: string) => void;
  quickViewProduct: Product | null;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  cursorMode: CursorMode;
  loupeSrc: string | null;
  setCursorState: (mode: CursorMode, loupeSrc?: string | null) => void;
  soundOn: boolean;
  toggleSound: () => void;
  announcement: string;
  announce: (msg: string) => void;
  catalogPreview: Product[];
  ratesVersion: number;
}

const StageContext = createContext<StageContextValue | null>(null);

function playMechanicalTick() {
  try {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(1420, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(340, ctx.currentTime + 0.025);
    gain.gain.setValueAtTime(0.055, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.032);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.035);
  } catch {
    // Ignore audio context restrictions
  }
}

export function StageProvider({
  children,
  initialCatalog = [],
}: {
  children: React.ReactNode;
  initialCatalog?: Product[];
}) {
  const [scene, setSceneState] = useState<SceneId>("MIDNIGHT");
  const [currency, setCurrencyState] = useState<CurrencyCode>("USD");
  const [ratesVersion, setRatesVersion] = useState(0);
  // Today's exchange rates (TRY, EUR, GBP, CHF, KWD float; Gulf currencies are pegged)
  useEffect(() => {
    let alive = true;
    fetch("/api/rates")
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (alive && j && applyLiveRates(j.rates)) setRatesVersion((v) => v + 1);
      })
      .catch(() => {});
    return () => { alive = false; };
  }, []);
  const [bag, setBag] = useState<BagItem[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [giftWrap, setGiftWrap] = useState(false);
  const [giftNote, setGiftNote] = useState("");
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  // menu + search catalogue: fetched in the background once the page is up (keeps every page small)
  const [catalog, setCatalog] = useState<Product[]>(initialCatalog);
  useEffect(() => {
    if (catalog.length) return;
    let off = false;
    const load = () =>
      fetch("/api/catalog")
        .then((r) => (r.ok ? r.json() : []))
        .then((j: Product[]) => !off && Array.isArray(j) && setCatalog(j))
        .catch(() => {});
    const t = window.setTimeout(load, 1200);
    return () => {
      off = true;
      window.clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [cursorMode, setCursorMode] = useState<CursorMode>("default");
  const [loupeSrc, setLoupeSrc] = useState<string | null>(null);
  const [soundOn, setSoundOn] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const soundRef = useRef(false);
  soundRef.current = soundOn;

  // Hydrate theme (time-of-day default), currency, bag, wishlist
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("kb_scene_override") as SceneId | null;
      const initialScene = savedTheme || getTimeBasedScene(new Date().getHours());
      setSceneState(initialScene);
      document.documentElement.dataset.scene = initialScene;

      // Currency follows the visitor's country (cookie set by middleware); ?cc=IT lets us preview.
      const qs = new URLSearchParams(window.location.search).get("cc");
      const cookieCc = document.cookie.match(/(?:^|; )kb_cc=([A-Z]{2})/)?.[1];
      const cc = (qs || cookieCc || "").toUpperCase();
      if (qs) document.cookie = `kb_cc=${cc}; path=/; max-age=604800; samesite=lax`;
      setCurrencyState(currencyForCountry(cc));

      const savedBag = localStorage.getItem("kb_bag");
      if (savedBag) setBag(JSON.parse(savedBag));

      const savedWish = localStorage.getItem("kb_wishlist");
      if (savedWish) setWishlist(JSON.parse(savedWish));
    } catch {
      document.documentElement.dataset.scene = "MIDNIGHT";
    }
  }, []);

  useEffect(() => {
    document.documentElement.dataset.scene = scene;
  }, [scene]);

  useEffect(() => {
    try {
      localStorage.setItem("kb_bag", JSON.stringify(bag));
    } catch {
      // Ignore quota errors
    }
  }, [bag]);

  useEffect(() => {
    try {
      localStorage.setItem("kb_wishlist", JSON.stringify(wishlist));
    } catch {
      // Ignore quota errors
    }
  }, [wishlist]);

  const announce = useCallback((msg: string) => {
    setAnnouncement("");
    requestAnimationFrame(() => setAnnouncement(msg));
  }, []);

  const setScene = useCallback(
    (next: SceneId, shouldTick = false) => {
      setSceneState((prev) => {
        if (prev !== next && shouldTick && soundRef.current) {
          playMechanicalTick();
        }
        return next;
      });
    },
    []
  );

  const toggleDayNight = useCallback(() => {
    setSceneState((prev) => {
      const next: SceneId = prev === "PEARL" ? "MIDNIGHT" : "PEARL";
      try {
        localStorage.setItem("kb_scene_override", next);
      } catch {
        // ignore
      }
      if (soundRef.current) playMechanicalTick();
      announce(`Theme switched to ${next}`);
      return next;
    });
  }, [announce]);

  const setCurrency = useCallback((c: CurrencyCode) => {
    setCurrencyState(c);
    try {
      localStorage.setItem("kb_currency", c);
    } catch {
      // ignore
    }
  }, []);

  // Adding to the bag is open to everyone; only placing an order requires an account.
  const addToBag = useCallback(
    (product: Product, variantLabel?: string, size?: string, qty = 1) => {
      const vLabel = variantLabel || product.variants[0]?.label || product.scene;
      const key = `${product.id}__${vLabel}__${size || "std"}`;
      setBag((prev) => {
        const idx = prev.findIndex((i) => i.key === key);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + qty };
          return copy;
        }
        return [...prev, { key, product, variantLabel: vLabel, size, quantity: qty }];
      });
      setBagOpen(true);
      announce(`${product.name} added to bag`);
    },
    [announce]
  );

  const removeFromBag = useCallback((key: string) => {
    setBag((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const updateBagQty = useCallback((key: string, delta: number) => {
    setBag((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  }, []);

  const toggleWishlist = useCallback((id: string) => {
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }, []);

  const openQuickView = useCallback((p: Product) => setQuickViewProduct(p), []);
  const closeQuickView = useCallback(() => setQuickViewProduct(null), []);

  const setCursorState = useCallback((mode: CursorMode, src: string | null = null) => {
    setCursorMode(mode);
    setLoupeSrc(src);
  }, []);

  const toggleSound = useCallback(() => setSoundOn((s) => !s), []);

  const bagCount = useMemo(
    () => bag.reduce((sum, item) => sum + item.quantity, 0),
    [bag]
  );

  const subtotalUsd = useMemo(
    () =>
      bag.reduce(
        (sum, item) => sum + (item.product.priceUsd || 0) * item.quantity,
        0
      ),
    [bag]
  );

  const value = useMemo<StageContextValue>(
    () => ({
      scene,
      setScene,
      toggleDayNight,
      currency,
      setCurrency,
      bag,
      bagCount,
      subtotalUsd,
      bagOpen,
      setBagOpen,
      addToBag,
      removeFromBag,
      updateBagQty,
      giftWrap,
      setGiftWrap,
      giftNote,
      setGiftNote,
      wishlist,
      toggleWishlist,
      quickViewProduct,
      openQuickView,
      closeQuickView,
      searchOpen,
      setSearchOpen,
      cursorMode,
      loupeSrc,
      setCursorState,
      soundOn,
      toggleSound,
      announcement,
      announce,
      catalogPreview: catalog,
      ratesVersion,
    }),
    [
      ratesVersion,
      scene,
      setScene,
      toggleDayNight,
      currency,
      setCurrency,
      bag,
      bagCount,
      subtotalUsd,
      bagOpen,
      addToBag,
      removeFromBag,
      updateBagQty,
      giftWrap,
      giftNote,
      wishlist,
      toggleWishlist,
      quickViewProduct,
      openQuickView,
      closeQuickView,
      searchOpen,
      cursorMode,
      loupeSrc,
      setCursorState,
      soundOn,
      toggleSound,
      announcement,
      announce,
      catalog,
    ]
  );

  return (
    <StageContext.Provider value={value}>
      {children}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </StageContext.Provider>
  );
}

export function useStage() {
  const ctx = useContext(StageContext);
  if (!ctx) throw new Error("useStage must be used inside StageProvider");
  return ctx;
}
