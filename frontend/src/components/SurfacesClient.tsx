"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { PagedResponse, SurfaceApplication } from "@/lib/types";
import { fetchSurfacesPage } from "@/lib/api";
import { PaginationBar } from "./PaginationBar";
import { CenterTileLoader } from "./CenterTileLoader";

const PAGE_SIZE = 10;

interface SurfacesClientProps {
  initialPage: PagedResponse<SurfaceApplication>;
  listHeading?: string;
}

export function SurfacesClient({ initialPage, listHeading }: SurfacesClientProps) {
  const topRef = useRef<HTMLDivElement>(null);
  const [paged, setPaged] = useState<PagedResponse<SurfaceApplication>>(initialPage);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPaged(initialPage);
  }, [initialPage]);

  const handlePageChange = useCallback(async (nextPage: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchSurfacesPage(nextPage, PAGE_SIZE);
      setPaged(res);
      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        if (res.pageNumber > 1) url.searchParams.set("page", String(res.pageNumber));
        else url.searchParams.delete("page");
        window.history.replaceState(null, "", url.pathname + url.search);
      }
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load surface applications.");
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <div ref={topRef} className="space-y-8 scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-3">
        {listHeading ? (
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-navy-950">
            {listHeading}
          </h2>
        ) : (
          <div />
        )}
        <span className="text-xs font-mono text-slate-500">
          {paged.totalRecords} {paged.totalRecords === 1 ? "surface" : "surfaces"} · Page{" "}
          {paged.pageNumber} / {Math.max(1, paged.totalPages)}
        </span>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      <div className="relative">
        {loading && (
          <div className="absolute inset-0 z-20 flex items-start justify-center pt-20 bg-stone-50/65 backdrop-blur-[1px] rounded-2xl pointer-events-none">
            <CenterTileLoader compact label="Loading Surfaces..." />
          </div>
        )}

        {paged.items.length === 0 ? (
          <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center text-slate-600 text-sm">
            No active surface applications found.
          </div>
        ) : (
          <div
            className={`grid grid-cols-2 lg:grid-cols-2 gap-3 sm:gap-6 lg:gap-8 transition-opacity duration-200 ${
              loading ? "opacity-55" : ""
            }`}
          >
            {paged.items.map((surface) => (
              <Link
                key={surface.id}
                href={`/surfaces/${surface.slug}`}
                className="group bg-white rounded-xl sm:rounded-2xl border border-stone-200 overflow-hidden shadow-xs hover:shadow-xl hover:border-gold-400/70 transition-all duration-300 grid grid-cols-1 lg:grid-cols-12"
              >
                <div className="lg:col-span-5 relative aspect-square lg:aspect-auto overflow-hidden">
                  <img
                    src={surface.imageUrl}
                    alt={surface.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <div className="lg:col-span-7 p-3 sm:p-6 flex flex-col justify-between">
                  <div>
                    <span className="text-[9px] sm:text-[11px] font-bold uppercase tracking-wider sm:tracking-widest text-gold-600">
                      360° Room
                      <span className="hidden sm:inline"> Available</span>
                    </span>
                    <h3 className="font-display text-lg sm:text-3xl font-semibold text-navy-950 mt-0.5 sm:mt-1 group-hover:text-gold-600 transition-colors leading-snug">
                      {surface.name}
                    </h3>
                    <p className="mt-1 sm:mt-2 text-[11px] sm:text-sm text-slate-600 leading-snug sm:leading-relaxed line-clamp-2 sm:line-clamp-none">
                      {surface.description}
                    </p>
                    <div className="mt-2 sm:mt-4 hidden sm:flex flex-wrap gap-1.5">
                      {surface.recommendedSpecs.slice(0, 3).map((spec) => (
                        <span
                          key={spec}
                          className="px-2.5 py-1 rounded-md bg-navy-50 text-[11px] font-medium text-navy-900"
                        >
                          {spec}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="mt-2.5 sm:mt-5 pt-2 sm:pt-4 border-t border-stone-100 inline-flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-navy-900 group-hover:text-gold-600">
                    <span className="sm:hidden">Explore</span>
                    <span className="hidden sm:inline">Explore {surface.name} Designs</span>
                    <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 group-hover:translate-x-1 transition-transform shrink-0" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {paged.totalRecords > 0 && (
        <PaginationBar
          pageNumber={paged.pageNumber}
          pageSize={PAGE_SIZE}
          totalRecords={paged.totalRecords}
          totalPages={paged.totalPages}
          hasPreviousPage={paged.hasPreviousPage}
          hasNextPage={paged.hasNextPage}
          loading={loading}
          onPageChange={handlePageChange}
          itemLabel="surfaces"
        />
      )}
    </div>
  );
}
