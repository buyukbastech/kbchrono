"use client";
import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { NEXT_DROP, notifyDropHref } from "@/lib/kb/limited";
import { t } from "@/lib/kb/ar";

/** Countdown to the next Limited Edition drop + "notify me on WhatsApp". Hidden once the date has passed. */
export function LimitedCountdown() {
  const locale = useLocale();
  const end = new Date(NEXT_DROP.at).getTime();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const left = now === null ? null : end - now;
  if (left !== null && left <= 0) return null;
  const s = Math.max(0, Math.floor((left ?? 0) / 1000));
  const parts: Array<[number, string]> = [
    [Math.floor(s / 86400), t(locale, "Days")],
    [Math.floor((s % 86400) / 3600), t(locale, "Hours")],
    [Math.floor((s % 3600) / 60), t(locale, "Min")],
    [s % 60, t(locale, "Sec")],
  ];
  return (
    <div className="mx-auto mt-7 max-w-[520px] border border-[#5A4A2C] px-4 py-5 md:mt-10 md:px-8 md:py-7">
      <div className="kb-mono text-[9.5px] tracking-[.28em] text-[#C9A96E] md:text-[11px]">
        {t(locale, "Next drop")} · {NEXT_DROP.title}
      </div>
      <div className="mt-3 flex justify-center gap-2 md:gap-3" dir="ltr">
        {parts.map(([n, l]) => (
          <div key={l} className="w-[62px] bg-[#1A1813] py-2.5 md:w-[84px] md:py-3.5">
            <div className="font-mono text-[26px] leading-none text-[#F3EFE7] md:text-[36px]">{left === null ? "––" : String(n).padStart(2, "0")}</div>
            <div className="kb-mono mt-1.5 text-[8px] text-[#9C9282] md:text-[9px]">{l}</div>
          </div>
        ))}
      </div>
      <a href={notifyDropHref()} className="kb-mono mt-4 flex h-11 items-center justify-center gap-2 bg-[#C9A96E] text-[10.5px] text-[#0E0D0B] md:h-12 md:text-[11px]">
        {t(locale, "Notify me on WhatsApp")}
      </a>
    </div>
  );
}
