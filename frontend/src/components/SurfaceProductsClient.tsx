"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import type { PagedResponse, Product } from "@/lib/types";
import { fetchProductsPage } from "@/lib/api";
import { ProductCard } from "./ProductCard";
import { PaginationBar } from "./PaginationBar";
import { CenterTileLoader } from "./CenterTileLoader";

const PAGE_SIZE = 10;

interface SurfaceProductsClientProps {
  surfaceName: string;
  initialPage: PagedResponse<Product>;
}

export function SurfaceProductsClient({
  surfaceName,
  initialPage,
}: SurfaceProductsClientProps) {
  const topRef = useRef<HTMLDivElement>(null);
  const [paged, setPaged] = useState<PagedResponse<Product>>(initialPage);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPaged(initialPage);
  }, [surfaceName, initialPage]);

  const handlePageChange = useCallback(
    async (nextPage: number) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetchProductsPage({
          pageNumber: nextPage,
          pageSize: PAGE_SIZE,
          surface: surfaceName,
          sortBy: "Id",
          sortDirection: "ASC",
        });
        setPaged(res);
        if (typeof window !== "undefined") {
          const url = new URL(window.location.href);
          if (res.pageNumber > 1) url.searchParams.set("page", String(res.pageNumber));
          else url.searchParams.delete("page");
          window.history.replaceState(null, "", url.pathname + url.search);
        }
        topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load surface tiles.");
      } finally {
        setLoading(false);
      }
    },
    [surfaceName]
  );

  return (
    <div ref={topRef} className="space-y-8 scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-display text-3xl font-semibold text-navy-950">
          Curated Tiles for {surfaceName} Applications
        </h2>
        <span className="text-xs font-mono text-slate-500">
          {paged.totalRecords} matching designs · Page {paged.pageNumber} / {Math.max(1, paged.totalPages)}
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
            <CenterTileLoader compact label="Loading Tiles..." />
          </div>
        )}

        <div className={`grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-7 transition-opacity duration-200 ${loading ? "opacity-55" : ""}`}>
          {paged.items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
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
          itemLabel="designs"
        />
      )}
    </div>
  );
}
