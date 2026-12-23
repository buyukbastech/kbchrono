"use client";
import { useEffect, useState } from "react";

/**
 * New features waiting for the owner's approval stay hidden on the live site.
 * Opening any page with ?preview=1 shows them in that browser tab (?preview=0 hides them again).
 */
export function usePreview() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    try {
      const q = new URLSearchParams(window.location.search).get("preview");
      if (q === "1") sessionStorage.setItem("kb-preview", "1");
      if (q === "0") sessionStorage.removeItem("kb-preview");
      setOn(sessionStorage.getItem("kb-preview") === "1");
    } catch {}
  }, []);
  return on;
}
