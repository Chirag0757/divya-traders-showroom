"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import type { PacardService, PagedResponse } from "@/lib/types";
import { fetchPacardServicesPage } from "@/lib/api";
import { PaginationBar } from "./PaginationBar";
import { CenterTileLoader } from "./CenterTileLoader";

const PAGE_SIZE = 15;

interface ServicesClientProps {
  initialPage: PagedResponse<PacardService>;
}

export function ServicesClient({ initialPage }: ServicesClientProps) {
  const topRef = useRef<HTMLDivElement>(null);
  const [paged, setPaged] = useState<PagedResponse<PacardService>>(initialPage);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPaged(initialPage);
  }, [initialPage]);

  const handlePageChange = useCallback(async (nextPage: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchPacardServicesPage(nextPage, PAGE_SIZE);
      setPaged(res);
      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        if (res.pageNumber > 1) url.searchParams.set("page", String(res.pageNumber));
        else url.searchParams.delete("page");
        window.history.replaceState(null, "", url.pathname + url.search);
      }
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load PACARD services.");
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <div ref={topRef} className="space-y-8 scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-navy-950">
          Architectural &amp; Trade Services
        </h2>
        <span className="text-xs font-mono text-slate-500">
          {paged.totalRecords} {paged.totalRecords === 1 ? "service" : "services"} · Page{" "}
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
            <CenterTileLoader compact label="Loading Services..." />
          </div>
        )}

        {paged.items.length === 0 ? (
          <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center text-slate-600 text-sm">
            No active PACARD services found.
          </div>
        ) : (
          <div className={`space-y-8 transition-opacity duration-200 ${loading ? "opacity-55" : ""}`}>
            {paged.items.map((svc) => (
              <article
                id={svc.slug}
                key={svc.id}
                className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs grid grid-cols-1 lg:grid-cols-12"
              >
                <div className="lg:col-span-4 aspect-[4/3] lg:aspect-auto relative bg-stone-100">
                  <img src={svc.imageUrl} alt={svc.title} className="w-full h-full object-cover" />
                  <span className="absolute top-4 left-4 px-3 py-1 rounded-md bg-navy-950/90 text-gold-400 font-mono text-xs">
                    {svc.serviceCode}
                  </span>
                </div>
                <div className="lg:col-span-8 p-7 sm:p-9 flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-gold-600">
                      {svc.serviceType}
                    </span>
                    <h3 className="font-display text-3xl font-semibold text-navy-950 mt-1">
                      {svc.title}
                    </h3>
                    <p className="mt-3 text-slate-600 leading-relaxed">{svc.description}</p>
                    {svc.deliverables.length > 0 && (
                      <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {svc.deliverables.map((d) => (
                          <div
                            key={d}
                            className="flex items-start gap-2 p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs font-medium text-navy-900"
                          >
                            <CheckCircle2 className="w-4 h-4 text-gold-600 shrink-0 mt-0.5" />
                            <span>{d}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="mt-6 pt-4 border-t border-stone-100 flex items-center justify-between">
                    <span className="text-xs text-slate-500">
                      Available for Residential &amp; Commercial Projects
                    </span>
                    <Link
                      href="/contact"
                      className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-navy-900 hover:text-gold-600"
                    >
                      Request Service Consultation <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </article>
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
          itemLabel="services"
        />
      )}
    </div>
  );
}
