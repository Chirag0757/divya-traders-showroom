"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Box, Search, SlidersHorizontal, X } from "lucide-react";
import type { PagedResponse, Product } from "@/lib/types";
import { fetchProductsPage } from "@/lib/api";
import { ProductCard } from "./ProductCard";
import { PaginationBar } from "./PaginationBar";
import { CenterTileLoader } from "./CenterTileLoader";
import { CustomSelect } from "./CustomSelect";

const PAGE_SIZE = 15;

interface CollectionProductsClientProps {
  categorySlug: string;
  categoryName: string;
  initialPage: PagedResponse<Product>;
  availableFinishes: string[];
  availableApplications: string[];
}

export function CollectionProductsClient({
  categorySlug,
  categoryName,
  initialPage,
  availableFinishes,
  availableApplications,
}: CollectionProductsClientProps) {
  const topRef = useRef<HTMLDivElement>(null);
  const isFirstRenderRef = useRef(true);

  const [paged, setPaged] = useState<PagedResponse<Product>>(initialPage);
  const [page, setPage] = useState<number>(initialPage.pageNumber || 1);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedFinish, setSelectedFinish] = useState<string>("all");
  const [selectedApplication, setSelectedApplication] = useState<string>("all");
  const [only360, setOnly360] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPaged(initialPage);
    setPage(initialPage.pageNumber || 1);
    setSearchQuery("");
    setDebouncedSearch("");
    setSelectedFinish("all");
    setSelectedApplication("all");
    setOnly360(false);
    isFirstRenderRef.current = true;
  }, [categorySlug, initialPage]);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 280);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const loadPage = useCallback(
    async (
      targetPage: number,
      filters: {
        q: string;
        finish: string;
        surface: string;
        show360: boolean;
      },
      scrollToTop = false
    ) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetchProductsPage({
          pageNumber: targetPage,
          pageSize: PAGE_SIZE,
          categorySlug,
          q: filters.q || undefined,
          finish: filters.finish !== "all" ? filters.finish : undefined,
          surface: filters.surface !== "all" ? filters.surface : undefined,
          show360View: filters.show360 ? true : undefined,
          sortBy: "Id",
          sortDirection: "ASC",
        });
        setPaged(res);
        setPage(res.pageNumber);

        if (typeof window !== "undefined") {
          const url = new URL(window.location.href);
          if (res.pageNumber > 1) url.searchParams.set("page", String(res.pageNumber));
          else url.searchParams.delete("page");
          window.history.replaceState(null, "", url.pathname + url.search);
        }

        if (scrollToTop && topRef.current) {
          topRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load tile products.");
      } finally {
        setLoading(false);
      }
    },
    [categorySlug]
  );

  // Trigger server-side API call whenever filters change (skipping initial SSR load)
  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }
    loadPage(1, {
      q: debouncedSearch,
      finish: selectedFinish,
      surface: selectedApplication,
      show360: only360,
    });
  }, [debouncedSearch, selectedFinish, selectedApplication, only360, loadPage]);

  const handlePageChange = (nextPage: number) => {
    loadPage(
      nextPage,
      {
        q: debouncedSearch,
        finish: selectedFinish,
        surface: selectedApplication,
        show360: only360,
      },
      true
    );
  };

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedFinish !== "all" ||
    selectedApplication !== "all" ||
    only360;

  const resetFilters = () => {
    setSearchQuery("");
    setDebouncedSearch("");
    setSelectedFinish("all");
    setSelectedApplication("all");
    setOnly360(false);
  };

  if (initialPage.totalRecords === 0 && !hasActiveFilters && !loading) {
    return (
      <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center">
        <p className="text-slate-600">
          No active tile designs are currently listed in this collection.
        </p>
      </div>
    );
  }

  return (
    <div ref={topRef} className="space-y-8 scroll-mt-24">
      {/* Search & Filter Toolbar (All filters execute server-side) */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
          <div className="relative flex-1 max-w-xl">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${categoryName} by name, SKU (e.g. DT-MB-101), size...`}
              aria-label={`Search ${categoryName} products`}
              className="w-full pl-10 pr-10 py-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl text-navy-950 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-gold-500/50 focus:border-gold-500 focus:bg-white transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-navy-950 hover:bg-stone-200/70 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {availableFinishes.length > 0 && (
              <div className="flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-gold-600 hidden sm:block" />
                <CustomSelect
                  size="sm"
                  ariaLabel="Filter by finish"
                  value={selectedFinish}
                  onChange={setSelectedFinish}
                  options={[
                    { value: "all", label: "All Finishes" },
                    ...availableFinishes.map((finish) => ({ value: finish, label: finish })),
                  ]}
                  className="min-w-[148px]"
                />
              </div>
            )}

            {availableApplications.length > 0 && (
              <CustomSelect
                size="sm"
                ariaLabel="Filter by surface application"
                value={selectedApplication}
                onChange={setSelectedApplication}
                options={[
                  { value: "all", label: "All Applications" },
                  ...availableApplications.map((app) => ({ value: app, label: app })),
                ]}
                className="min-w-[152px]"
              />
            )}

            <button
              type="button"
              onClick={() => setOnly360((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all ${
                only360
                  ? "bg-navy-900 text-gold-400 border-navy-900 shadow-sm"
                  : "bg-stone-50 text-navy-900 border-stone-200 hover:bg-stone-100"
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              <span>360° Ready</span>
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-gold-600 hover:bg-gold-100/60 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-100 text-xs text-slate-500">
          <p>
            <span className="font-semibold text-navy-950">{paged.totalRecords}</span> matching active designs in{" "}
            <span className="font-medium text-navy-900">{categoryName}</span> · Page{" "}
            <span className="font-semibold text-navy-950">{page}</span> of{" "}
            <span className="font-semibold text-navy-950">{Math.max(1, paged.totalPages)}</span>
          </p>
          {loading ? (
            <span className="text-[11px] font-semibold text-gold-600">Loading page…</span>
          ) : (
            hasActiveFilters && (
              <span className="text-[11px] font-medium text-gold-600">Filtered view active</span>
            )
          )}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Paginated Product Grid (15 records per API call) */}
      <div className="relative">
        {loading && (
          <div className="absolute inset-0 z-20 flex items-start justify-center pt-20 bg-stone-50/65 backdrop-blur-[1px] rounded-2xl pointer-events-none">
            <CenterTileLoader compact label="Loading Tiles..." />
          </div>
        )}

        {paged.items.length === 0 ? (
          <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center space-y-3">
            <p className="font-display text-2xl font-semibold text-navy-950">
              No matching tile designs found
            </p>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Try adjusting your search term or clearing the finish and application filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-navy-900 text-white text-xs font-bold uppercase tracking-wider hover:bg-navy-800 transition-colors"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 transition-opacity duration-200 ${loading ? "opacity-55" : ""}`}>
            {paged.items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>

      {/* <<  <    1  2  3  4  >  >> */}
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
          itemLabel="designs"
        />
      )}
    </div>
  );
}
