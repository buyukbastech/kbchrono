"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

/** Clothing & Shoes: Shoes / Clothing switch (reads ?for= on the phone, so the page can be pre-built). */
export function ForTabs(props: { base: string; shoes: number }) {
  return (
    <Suspense fallback={<Tabs {...props} f="" />}>
      <Live {...props} />
    </Suspense>
  );
}
function Live(props: { base: string; shoes: number }) {
  return <Tabs {...props} f={useSearchParams()?.get("for") || ""} />;
}
function Tabs({ base, shoes, f }: { base: string; shoes: number; f: string }) {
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
