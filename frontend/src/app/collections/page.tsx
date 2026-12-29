import React from "react";
import type { Metadata } from "next";
import { Layers } from "lucide-react";
import { fetchCategoriesPage } from "@/lib/server-api";
import { BackButton } from "@/components/BackButton";
import { CollectionsListClient } from "@/components/CollectionsListClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tile Collections",
  description: "Explore all architectural tile categories curated by Divya Traders.",
};

export default async function CollectionsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await searchParams;
  const initialPageNum = Math.max(1, Number.parseInt(page || "1", 10) || 1);
  const initialPage = await fetchCategoriesPage(initialPageNum, 15).catch(() => ({
    items: [],
    pageNumber: 1,
    pageSize: 15,
    totalRecords: 0,
    totalPages: 1,
    hasPreviousPage: false,
    hasNextPage: false,
  }));

  return (
    <div className="bg-stone-50 min-h-screen">
      <section className="light-hero-band py-10 sm:py-16">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="mb-4 sm:mb-5">
            <BackButton fallbackHref="/" variant="light" />
          </div>
          <span className="inline-flex items-center gap-2 text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
            <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            Digital Showroom Directory
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-navy-950 mt-2 sm:mt-3">
            All Tile Collections
          </h1>
          <p className="mt-2 sm:mt-3 text-sm sm:text-base text-slate-600 max-w-2xl">
            Browse our complete portfolio of porcelain slabs, wood-look planks, architectural stone pavers, concrete surfaces, and 3D sculpted wall tiles.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-8 sm:py-14">
        <CollectionsListClient initialPage={initialPage} />
      </section>
    </div>
  );
}
