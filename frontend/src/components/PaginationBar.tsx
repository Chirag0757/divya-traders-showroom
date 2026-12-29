"use client";

import React from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { CustomSelect } from "./CustomSelect";

export interface PaginationBarProps {
  pageNumber: number;
  pageSize: number;
  totalRecords: number;
  totalPages: number;
  hasPreviousPage?: boolean;
  hasNextPage?: boolean;
  loading?: boolean;
  pageSizeOptions?: number[];
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  itemLabel?: string;
  compact?: boolean;
}

function getPageNumbers(current: number, total: number): Array<number | "ellipsis"> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: Array<number | "ellipsis"> = [1];

  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (current <= 3) {
    for (let i = 2; i <= Math.min(4, total - 1); i++) pages.push(i);
    pages.push("ellipsis");
  } else if (current >= total - 2) {
    pages.push("ellipsis");
    for (let i = Math.max(2, total - 3); i <= total - 1; i++) pages.push(i);
  } else {
    pages.push("ellipsis");
    for (let i = start; i <= end; i++) pages.push(i);
    pages.push("ellipsis");
  }

  pages.push(total);
  return pages;
}

export function PaginationBar({
  pageNumber,
  pageSize,
  totalRecords,
  totalPages,
  hasPreviousPage,
  hasNextPage,
  loading = false,
  pageSizeOptions,
  onPageChange,
  onPageSizeChange,
  itemLabel = "records",
  compact = false,
}: PaginationBarProps) {
  const safeTotalPages = Math.max(1, totalPages);
  const safePage = Math.max(1, Math.min(pageNumber, safeTotalPages));
  const canPrev = hasPreviousPage ?? safePage > 1;
  const canNext = hasNextPage ?? safePage < safeTotalPages;
  const start = totalRecords === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const end = totalRecords === 0 ? 0 : Math.min(safePage * pageSize, totalRecords);

  const pageTokens = getPageNumbers(safePage, safeTotalPages);

  const go = (target: number) => {
    const clamped = Math.max(1, Math.min(safeTotalPages, target));
    if (clamped === safePage || loading) return;
    onPageChange(clamped);
  };

  const navBtnBase =
    "inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-lg border border-stone-200 bg-white text-navy-900 hover:border-gold-500 hover:text-gold-600 disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:border-stone-200 disabled:hover:text-navy-900 transition-colors";

  return (
    <div
      className={`${
        compact
          ? "px-3 py-2.5 sm:px-4 sm:py-3 border-t border-stone-200 bg-stone-50/90"
          : "px-3 py-3 sm:px-5 sm:py-4 rounded-xl sm:rounded-2xl border border-stone-200 bg-white shadow-xs"
      } flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-3 text-[11px] sm:text-xs`}
    >
      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-slate-600">
        <span className="font-mono">
          {totalRecords === 0 ? `0 ${itemLabel}` : `Showing ${start}–${end} of ${totalRecords} ${itemLabel}`}
        </span>
        {onPageSizeChange && pageSizeOptions && pageSizeOptions.length > 0 && (
          <div className="inline-flex items-center gap-1.5">
            <span className="text-slate-500">Rows:</span>
            <CustomSelect
              size="sm"
              ariaLabel="Rows per page"
              value={String(pageSize)}
              disabled={loading}
              onChange={(val) => onPageSizeChange(Number(val))}
              options={pageSizeOptions.map((opt) => ({ value: String(opt), label: String(opt) }))}
              className="w-[74px]"
            />
          </div>
        )}
      </div>

      {/* <<  <    1  2  3  4  >  >> */}
      <nav aria-label="Pagination" className="flex items-center gap-1 sm:gap-1.5">
        <button
          type="button"
          onClick={() => go(1)}
          disabled={!canPrev || loading}
          aria-label="First page"
          title="First page"
          className={navBtnBase}
        >
          <ChevronsLeft className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => go(safePage - 1)}
          disabled={!canPrev || loading}
          aria-label="Previous page"
          title="Previous page"
          className={navBtnBase}
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>

        <div className="flex items-center gap-1 px-1">
          {pageTokens.map((token, idx) =>
            token === "ellipsis" ? (
              <span
                key={`e-${idx}`}
                className="w-6 text-center text-slate-400 select-none font-mono"
              >
                …
              </span>
            ) : (
              <button
                key={token}
                type="button"
                disabled={loading}
                aria-current={token === safePage ? "page" : undefined}
                onClick={() => go(token)}
                className={`min-w-7 h-7 sm:min-w-8 sm:h-8 px-1.5 sm:px-2 rounded-lg border text-[11px] sm:text-xs font-semibold transition-all ${
                  token === safePage
                    ? "bg-navy-900 text-white border-navy-900 shadow-xs"
                    : "bg-white text-navy-900 border-stone-200 hover:border-gold-500 hover:text-gold-600"
                }`}
              >
                {token}
              </button>
            )
          )}
        </div>

        <button
          type="button"
          onClick={() => go(safePage + 1)}
          disabled={!canNext || loading}
          aria-label="Next page"
          title="Next page"
          className={navBtnBase}
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => go(safeTotalPages)}
          disabled={!canNext || loading}
          aria-label="Last page"
          title="Last page"
          className={navBtnBase}
        >
          <ChevronsRight className="w-3.5 h-3.5" />
        </button>
      </nav>
    </div>
  );
}
