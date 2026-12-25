import React from "react";
import type { Metadata } from "next";
import { Briefcase } from "lucide-react";
import { fetchContentBlock, fetchPacardServicesPage } from "@/lib/server-api";
import { BackButton } from "@/components/BackButton";
import { ServicesClient } from "@/components/ServicesClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "PACARD Services",
  description: "Divya Traders PACARD Architectural Advisory, Sample Lab, Custom Waterjet Fabrication, and Work Order Traceability Services.",
};

export default async function PacardServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await searchParams;
  const initialPageNum = Math.max(1, Number.parseInt(page || "1", 10) || 1);
  const [headerBlock, initialPage] = await Promise.all([
    fetchContentBlock("services-page").catch(() => null),
    fetchPacardServicesPage(initialPageNum, 15).catch(() => ({
      items: [],
      pageNumber: 1,
      pageSize: 15,
      totalRecords: 0,
      totalPages: 1,
      hasPreviousPage: false,
      hasNextPage: false,
    })),
  ]);

  let headerMeta: { description?: string } = {};
  if (headerBlock?.contentJson) {
    try {
      headerMeta = JSON.parse(headerBlock.contentJson);
    } catch {
      headerMeta = {};
    }
  }

  return (
    <div className="bg-stone-50 min-h-screen pb-20">
      <section className="bg-navy-950 text-white py-16 border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-5">
            <BackButton fallbackHref="/" variant="light" />
          </div>
          {headerBlock?.subtitle && (
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gold-400">
              <Briefcase className="w-4 h-4" />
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

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <ServicesClient initialPage={initialPage} />
      </section>
    </div>
  );
}
