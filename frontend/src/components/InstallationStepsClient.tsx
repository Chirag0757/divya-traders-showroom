"use client";

import React, { useMemo, useRef, useState } from "react";
import { PaginationBar } from "./PaginationBar";

const PAGE_SIZE = 10;

export interface InstallationStep {
  step: string;
  title: string;
  detail: string;
}

interface InstallationStepsClientProps {
  steps: InstallationStep[];
  initialPage?: number;
}

export function InstallationStepsClient({
  steps,
  initialPage = 1,
}: InstallationStepsClientProps) {
  const topRef = useRef<HTMLDivElement>(null);
  const totalPages = Math.max(1, Math.ceil(steps.length / PAGE_SIZE));
  const [page, setPage] = useState(Math.max(1, Math.min(initialPage, totalPages)));

  const pageItems = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return steps.slice(start, start + PAGE_SIZE);
  }, [steps, page]);

  const handlePageChange = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(totalPages, nextPage));
    setPage(clamped);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (clamped > 1) url.searchParams.set("page", String(clamped));
      else url.searchParams.delete("page");
      window.history.replaceState(null, "", url.pathname + url.search);
    }
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (steps.length === 0) return null;

  return (
    <div ref={topRef} className="space-y-6 scroll-mt-24">
      <div className="space-y-4">
        {pageItems.map((item) => (
          <div
            key={`${item.step}-${item.title}`}
            className="bg-white p-6 sm:p-7 rounded-2xl border border-stone-200 shadow-xs flex flex-col sm:flex-row gap-5 items-start"
          >
            <div className="w-12 h-12 rounded-xl bg-navy-900 text-gold-400 font-display text-2xl font-bold flex items-center justify-center shrink-0">
              {item.step}
            </div>
            <div>
              <h2 className="font-display text-2xl font-semibold text-navy-950">{item.title}</h2>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{item.detail}</p>
            </div>
          </div>
        ))}
      </div>

      <PaginationBar
        pageNumber={page}
        pageSize={PAGE_SIZE}
        totalRecords={steps.length}
        totalPages={totalPages}
        hasPreviousPage={page > 1}
        hasNextPage={page < totalPages}
        onPageChange={handlePageChange}
        itemLabel="steps"
      />
    </div>
  );
}
