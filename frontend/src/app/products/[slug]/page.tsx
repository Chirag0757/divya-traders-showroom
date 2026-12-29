import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ApiError } from "@/lib/api";
import { fetchCatalogs, fetchProductDetail } from "@/lib/server-api";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const data = await fetchProductDetail(slug);
    return {
      title: `${data.product.name} (${data.product.productCode})`,
      description: data.product.shortDescription,
    };
  } catch {
    return { title: "Tile Product" };
  }
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let data;
  let catalogs: Awaited<ReturnType<typeof fetchCatalogs>> = [];
  try {
    [data, catalogs] = await Promise.all([
      fetchProductDetail(slug),
      fetchCatalogs().catch(() => []),
    ]);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      notFound();
    }
    return (
      <div className="min-h-[65vh] bg-stone-50 flex items-center justify-center px-6 py-20">
        <div className="max-w-lg w-full bg-white rounded-2xl border border-stone-200 p-8 text-center shadow-sm space-y-4">
          <h1 className="font-display text-3xl font-semibold text-navy-950">
            Unable to Load Tile Details
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            {err instanceof Error
              ? err.message
              : "The showroom catalog API did not respond in time. Please try again."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href={`/products/${encodeURIComponent(slug)}`}
              className="btn-showroom btn-showroom-gold px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider"
            >
              Retry
            </Link>
            <Link
              href="/collections"
              className="btn-showroom btn-showroom-outline px-5 py-2.5 rounded-lg border border-stone-300 bg-white text-navy-900 text-xs font-bold uppercase tracking-wider"
            >
              Browse Collections
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const activeCatalog = catalogs.find((c) => c.isActive !== false) ?? catalogs[0];
  const catalogDownloadHref = activeCatalog
    ? `/api/catalogs/${activeCatalog.id}/download`
    : "/catalog";

  return (
    <ProductDetailClient
      initialProduct={data.product}
      categoryTileCount={data.categoryTileCount ?? data.categoryTiles.length}
      categoryTiles={data.categoryTiles}
      catalogDownloadHref={catalogDownloadHref}
      catalogIsDirectDownload={Boolean(activeCatalog)}
    />
  );
}
