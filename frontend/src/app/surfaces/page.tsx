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
      <section className="bg-navy-950 text-white py-16 border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-5">
            <BackButton fallbackHref="/" variant="light" />
          </div>
          {headerBlock?.subtitle && (
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gold-400">
              <Compass className="w-4 h-4" />
              {headerBlock.subtitle}
            </span>
          )}
          {headerBlock?.title && (
            <h1 className="font-display text-4xl sm:text-5xl font-semibold mt-3">
              {headerBlock.title}
            </h1>
          )}
          {headerMeta.description && (
            <p className="mt-3 text-stone-300 max-w-2xl">
              {headerMeta.description}
            </p>
          )}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
        <SurfacesClient initialPage={initialPage} listHeading={headerMeta.listHeading} />
      </section>
    </div>
  );
}
