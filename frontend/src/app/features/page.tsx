import React from "react";
import type { Metadata } from "next";
import { fetchContentBlock, fetchFeaturesPage } from "@/lib/server-api";
import { BackButton } from "@/components/BackButton";
import { FeaturesClient } from "@/components/FeaturesClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tile Features & Engineering",
  description: "Explore the performance standards, ISO durability, anti-slip ratings, and premium finishes of Divya Traders tiles.",
};

export default async function FeaturesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await searchParams;
  const initialPageNum = Math.max(1, Number.parseInt(page || "1", 10) || 1);
  const [headerBlock, initialPage] = await Promise.all([
    fetchContentBlock("features-page").catch(() => null),
    fetchFeaturesPage(initialPageNum, 15).catch(() => ({
      items: [],
      pageNumber: 1,
      pageSize: 15,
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
    <div className="bg-stone-50 min-h-screen pb-20">
      <section className="light-hero-band py-10 sm:py-16">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="mb-4 sm:mb-5">
            <BackButton fallbackHref="/" variant="light" />
          </div>
          {headerBlock?.subtitle && (
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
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

      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-8 sm:py-14">
        <FeaturesClient initialPage={initialPage} listHeading={headerMeta.listHeading} />
      </section>
    </div>
  );
}
