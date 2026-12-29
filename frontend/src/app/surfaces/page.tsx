import React from "react";
import type { Metadata } from "next";
import { Compass } from "lucide-react";
import { fetchContentBlock, fetchSurfacesPage } from "@/lib/server-api";
import { BackButton } from "@/components/BackButton";
import { SurfacesClient } from "@/components/SurfacesClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Surface Applications",
  description: "Explore tile solutions tailored for Floor, Wall, Garden, and Terrace environments.",
};

export default async function SurfacesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await searchParams;
  const initialPageNum = Math.max(1, Number.parseInt(page || "1", 10) || 1);
  const [headerBlock, initialPage] = await Promise.all([
    fetchContentBlock("surfaces-page").catch(() => null),
    fetchSurfacesPage(initialPageNum, 10).catch(() => ({
      items: [],
      pageNumber: 1,
      pageSize: 10,
      totalRecords: 0,
      totalPages: 1,
      hasPreviousPage: false,
      hasNextPage: false,
    })),
  ]);

  let headerMeta: { description?: string; listHeading?: string } = {};
  if (headerBlock?.contentJson) {
    try {
      headerMeta = JSON.parse(headerBlock.contentJson);
    } catch {
      headerMeta = {};
    }
  }

  return (
    <div className="bg-stone-50 min-h-screen">
      <section className="light-hero-band py-10 sm:py-16">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="mb-4 sm:mb-5">
            <BackButton fallbackHref="/" variant="light" />
          </div>
          {headerBlock?.subtitle && (
            <span className="inline-flex items-center gap-2 text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
              <Compass className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              {headerBlock.subtitle}
            </span>
          )}
          {headerBlock?.title && (
            <h1 className="font-display text-3xl sm:text-5xl font-semibold text-navy-950 mt-2 sm:mt-3">
              {headerBlock.title}
            </h1>
          )}
          {headerMeta.description && (
            <p className="mt-2 sm:mt-3 text-sm sm:text-base text-slate-600 max-w-2xl">
              {headerMeta.description}
            </p>
          )}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-8 sm:py-14 space-y-8 sm:space-y-10">
        <SurfacesClient initialPage={initialPage} listHeading={headerMeta.listHeading} />
      </section>
    </div>
  );
}
