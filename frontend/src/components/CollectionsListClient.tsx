"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Category, PagedResponse } from "@/lib/types";
import { fetchCategoriesPage } from "@/lib/api";
import { PaginationBar } from "./PaginationBar";
import { CenterTileLoader } from "./CenterTileLoader";

const PAGE_SIZE = 15;

interface CollectionsListClientProps {
  initialPage: PagedResponse<Category>;
}

export function CollectionsListClient({ initialPage }: CollectionsListClientProps) {
  const topRef = useRef<HTMLDivElement>(null);
  const [paged, setPaged] = useState<PagedResponse<Category>>(initialPage);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPaged(initialPage);
  }, [initialPage]);

  const handlePageChange = useCallback(async (nextPage: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchCategoriesPage(nextPage, PAGE_SIZE);
      setPaged(res);
      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        if (res.pageNumber > 1) url.searchParams.set("page", String(res.pageNumber));
        else url.searchParams.delete("page");
        window.history.replaceState(null, "", url.pathname + url.search);
      }
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load collections.");
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <div ref={topRef} className="space-y-8 scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-navy-950">
          Curated Tile Categories
        </h2>
        <span className="text-xs font-mono text-slate-500">
          {paged.totalRecords} {paged.totalRecords === 1 ? "collection" : "collections"} · Page{" "}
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
            <CenterTileLoader compact label="Loading Collections..." />
          </div>
        )}

        {paged.items.length === 0 ? (
          <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center text-slate-600 text-sm">
            No active tile collections found.
          </div>
        ) : (
          <div
            className={`grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-8 transition-opacity duration-200 ${
              loading ? "opacity-55" : ""
            }`}
          >
            {paged.items.map((cat) => (
              <Link
                key={cat.id}
                href={`/collections/${cat.slug}`}
                className="group bg-white rounded-xl sm:rounded-2xl border border-stone-200 overflow-hidden shadow-xs hover:shadow-xl hover:border-gold-400/70 transition-all duration-300 flex flex-col"
              >
                <div className="relative aspect-square sm:aspect-[16/10] overflow-hidden bg-stone-100">
                  <img
                    src={cat.imageUrl}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <span className="absolute top-2 right-2 sm:top-3 sm:right-3 px-2 py-0.5 sm:px-3 sm:py-1 rounded-full bg-navy-950/88 text-gold-300 text-[9px] sm:text-xs font-semibold backdrop-blur-xs">
                    {cat.productCount} {cat.productCount === 1 ? "Tile" : "Tiles"}
                  </span>
                </div>
                <div className="p-3 sm:p-6 flex-1 flex flex-col">
                  <h3 className="font-display text-[15px] sm:text-2xl font-semibold text-navy-950 group-hover:text-gold-600 transition-colors leading-snug line-clamp-2 sm:line-clamp-none">
                    {cat.name}
                  </h3>
                  <p className="mt-1 sm:mt-2 text-[11px] sm:text-sm text-slate-600 leading-snug sm:leading-relaxed flex-1 line-clamp-2 sm:line-clamp-none">
                    {cat.description}
                  </p>
                  <div className="mt-2.5 sm:mt-5 pt-2.5 sm:pt-4 border-t border-stone-100 flex items-center justify-between text-[10px] sm:text-xs font-bold uppercase tracking-wider text-navy-900 group-hover:text-gold-600">
                    <span className="sm:hidden">Explore</span>
                    <span className="hidden sm:inline">View Category Designs</span>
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
          itemLabel="collections"
        />
      )}
    </div>
  );
}
