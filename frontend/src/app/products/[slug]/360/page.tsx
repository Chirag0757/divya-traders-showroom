import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ApiError } from "@/lib/api";
import { fetchProductDetail } from "@/lib/server-api";
import { Product360PageClient } from "@/components/Product360PageClient";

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
      title: `360° Room View — ${data.product.name} (${data.product.productCode})`,
      description: `Preview ${data.product.name} inside an interactive 360° architectural room scene.`,
    };
  } catch {
    return { title: "360° Room Visualizer" };
  }
}

export default async function Product360Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let data;
  try {
    data = await fetchProductDetail(slug);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      notFound();
    }
    return (
      <div className="min-h-[65vh] bg-stone-50 flex items-center justify-center px-6 py-20">
        <div className="max-w-lg w-full bg-white rounded-2xl border border-stone-200 p-8 text-center shadow-sm space-y-4">
          <h1 className="font-display text-3xl font-semibold text-navy-950">
            Unable to Load 360° Room View
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            {err instanceof Error
              ? err.message
              : "The showroom catalog API did not respond in time. Please try again."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href={`/products/${encodeURIComponent(slug)}/360`}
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

  return (
    <Product360PageClient
      initialProduct={data.product}
      initialVisualizerTiles={data.visualizerTiles}
    />
  );
}
