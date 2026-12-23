"use client";
import { useEffect, useState } from "react";

/** Clothing & Shoes: Shoes / Clothing switch (reads ?for= on the phone, so the page can be pre-built). */
export function ForTabs({ base, shoes }: { base: string; shoes: number }) {
  const [f, setF] = useState("");
  useEffect(() => setF(new URLSearchParams(window.location.search).get("for") || ""), []);
  return (
    <div className="flex justify-center px-3 pt-6 md:pt-9">
      <div className="kb-mono flex w-full border border-[var(--kb-ink)] text-[10.5px] md:w-auto">
        <a href={`${base}?for=shoes#shop`} className={`flex-1 px-6 py-3.5 text-center md:px-14 ${f !== "clothing" ? "bg-[var(--kb-ink)] text-[#F3EFE7]" : ""}`}>
          Shoes · {shoes}
        </a>
        <a href={`${base}?for=clothing#shop`} className={`flex-1 px-6 py-3.5 text-center md:px-14 ${f === "clothing" ? "bg-[var(--kb-ink)] text-[#F3EFE7]" : ""}`}>
          Clothing
        </a>
      </div>
    </div>
  );
}
