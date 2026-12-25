"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Droplets, Footprints, Gem, Shield, Sparkles, Wrench } from "lucide-react";
import type { PagedResponse, TileFeature } from "@/lib/types";
import { fetchFeaturesPage } from "@/lib/api";
import { PaginationBar } from "./PaginationBar";
import { CenterTileLoader } from "./CenterTileLoader";

const PAGE_SIZE = 15;

function renderFeatureIcon(iconName: string) {
  const cls = "w-7 h-7 text-gold-600";
  switch (iconName) {
    case "droplets":
      return <Droplets className={cls} />;
    case "sparkles":
      return <Sparkles className={cls} />;
    case "footprints":
      return <Footprints className={cls} />;
    case "wrench":
      return <Wrench className={cls} />;
    case "gem":
      return <Gem className={cls} />;
    default:
      return <Shield className={cls} />;
  }
}

interface FeaturesClientProps {
  initialPage: PagedResponse<TileFeature>;
  listHeading?: string;
}

export function FeaturesClient({ initialPage, listHeading }: FeaturesClientProps) {
  const topRef = useRef<HTMLDivElement>(null);
  const [paged, setPaged] = useState<PagedResponse<TileFeature>>(initialPage);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPaged(initialPage);
  }, [initialPage]);

  const handlePageChange = useCallback(async (nextPage: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchFeaturesPage(nextPage, PAGE_SIZE);
      setPaged(res);
      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        if (res.pageNumber > 1) url.searchParams.set("page", String(res.pageNumber));
        else url.searchParams.delete("page");
        window.history.replaceState(null, "", url.pathname + url.search);
      }
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load tile features.");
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
          {paged.totalRecords} {paged.totalRecords === 1 ? "feature" : "features"} · Page{" "}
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
            <CenterTileLoader compact label="Loading Features..." />
          </div>
        )}

        {paged.items.length === 0 ? (
          <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center text-slate-600 text-sm">
            No active tile features found.
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 transition-opacity duration-200 ${
              loading ? "opacity-55" : ""
            }`}
          >
            {paged.items.map((f) => (
              <div
                key={f.id}
                className="bg-white rounded-2xl p-8 border border-stone-200 shadow-xs hover:shadow-lg transition-shadow"
              >
                <div className="w-14 h-14 rounded-2xl bg-gold-100 border border-gold-400/30 flex items-center justify-center mb-5">
                  {renderFeatureIcon(f.iconName)}
                </div>
                <h3 className="font-display text-2xl font-semibold text-navy-950">{f.title}</h3>
                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">{f.description}</p>
                {f.technicalNote && (
                  <div className="mt-5 pt-4 border-t border-stone-100 text-xs font-mono text-navy-800">
                    {f.technicalNote}
                  </div>
                )}
              </div>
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
          itemLabel="features"
        />
      )}
    </div>
  );
}
