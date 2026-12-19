"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface AdminPaginationBarProps {
  pageNumber: number;
  pageSize: number;
  totalRecords: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
  loading?: boolean;
  pageSizeOptions?: number[];
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
}

export function AdminPaginationBar({
  pageNumber,
  pageSize,
  totalRecords,
  totalPages,
  hasPreviousPage,
  hasNextPage,
  loading = false,
  pageSizeOptions = [10, 25, 50],
  onPageChange,
  onPageSizeChange,
}: AdminPaginationBarProps) {
  const safeTotalPages = Math.max(1, totalPages);
  const start = totalRecords === 0 ? 0 : (pageNumber - 1) * pageSize + 1;
  const end = totalRecords === 0 ? 0 : Math.min(pageNumber * pageSize, totalRecords);

  return (
    <div className="px-5 py-3 border-t border-stone-200 flex flex-wrap items-center justify-between gap-3 text-xs bg-stone-50/90">
      <div className="flex flex-wrap items-center gap-3 text-slate-600">
        <span className="font-mono">
          {totalRecords === 0 ? "0 records" : `Showing ${start}–${end} of ${totalRecords}`}
        </span>
        {onPageSizeChange && (
          <label className="inline-flex items-center gap-1.5">
            <span className="text-slate-500">Rows:</span>
            <select
              value={pageSize}
              disabled={loading}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="px-2 py-1 rounded-md border border-stone-300 bg-white text-xs font-medium text-navy-900 focus:outline-none focus:ring-2 focus:ring-gold-500/30"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={!hasPreviousPage || loading}
          onClick={() => onPageChange(Math.max(1, pageNumber - 1))}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-stone-300 bg-white font-semibold text-navy-900 hover:bg-stone-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          Previous
        </button>
        <span className="px-2 font-mono text-slate-600">
          Page {pageNumber} / {safeTotalPages}
        </span>
        <button
          type="button"
          disabled={!hasNextPage || loading}
          onClick={() => onPageChange(Math.min(safeTotalPages, pageNumber + 1))}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-stone-300 bg-white font-semibold text-navy-900 hover:bg-stone-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Next
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
