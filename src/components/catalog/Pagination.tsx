"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

export const PAGE_SIZE = 12;

function getPageNumbers(current: number, total: number): Array<number | "ellipsis"> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: Array<number | "ellipsis"> = [1];
  if (current > 3) pages.push("ellipsis");
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i++) pages.push(i);
  if (current < total - 2) pages.push("ellipsis");
  pages.push(total);
  return pages;
}

export function Pagination({
  currentPage,
  totalItems,
  pageSize = PAGE_SIZE,
  onPageChange,
}: {
  currentPage: number;
  totalItems: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
}) {
  const totalPages = Math.ceil(totalItems / pageSize);
  if (totalPages <= 1) return null;

  const pages = getPageNumbers(currentPage, totalPages);

  const goTo = (p: number) => {
    const clamped = Math.max(1, Math.min(totalPages, p));
    if (clamped === currentPage) return;
    onPageChange(clamped);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <nav
      aria-label="Pagination"
      className="mt-14 sm:mt-16 flex items-center justify-center gap-1.5 sm:gap-2 flex-wrap"
    >
      <button
        type="button"
        onClick={() => goTo(currentPage - 1)}
        disabled={currentPage <= 1}
        aria-label="Previous page"
        className="flex h-10 w-10 items-center justify-center hairline-all transition-colors cursor-pointer disabled:opacity-25 disabled:cursor-not-allowed hover:border-[var(--scene-accent)]"
      >
        <ChevronLeft className="h-4 w-4 rtl:rotate-180" strokeWidth={1.35} />
      </button>

      {pages.map((p, idx) =>
        p === "ellipsis" ? (
          <span
            key={`e-${idx}`}
            className="flex h-10 w-8 items-center justify-center font-mono text-xs opacity-45 select-none"
          >
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => goTo(p)}
            aria-current={p === currentPage ? "page" : undefined}
            className={`flex h-10 min-w-[40px] px-3 items-center justify-center font-mono text-xs tabular-nums transition-colors cursor-pointer ${
              p === currentPage
                ? "border border-[var(--scene-fg)] font-medium"
                : "hairline-all opacity-65 hover:opacity-100 hover:border-[var(--scene-accent)]"
            }`}
            style={
              p === currentPage
                ? {
                    backgroundColor: "var(--scene-fg)",
                    color: "var(--scene-bg)",
                  }
                : undefined
            }
          >
            {p}
          </button>
        )
      )}

      <button
        type="button"
        onClick={() => goTo(currentPage + 1)}
        disabled={currentPage >= totalPages}
        aria-label="Next page"
        className="flex h-10 w-10 items-center justify-center hairline-all transition-colors cursor-pointer disabled:opacity-25 disabled:cursor-not-allowed hover:border-[var(--scene-accent)]"
      >
        <ChevronRight className="h-4 w-4 rtl:rotate-180" strokeWidth={1.35} />
      </button>
    </nav>
  );
}
