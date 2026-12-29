import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, CheckCircle2, Compass } from "lucide-react";
import { fetchSurfaceDetail } from "@/lib/server-api";
import { SurfaceProductsClient } from "@/components/SurfaceProductsClient";
import { SurfaceVisualizerClient } from "@/components/SurfaceVisualizerClient";
import { BackButton } from "@/components/BackButton";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const data = await fetchSurfaceDetail(slug, 1, 10);
    return {
      title: `${data.surface.name} Tile Solutions`,
      description: data.surface.tagline,
    };
  } catch {
    return { title: "Surface Application" };
  }
}

export default async function SurfaceDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { slug } = await params;
  const { page } = await searchParams;
  const initialPageNum = Math.max(1, Number.parseInt(page || "1", 10) || 1);

  let data;
  try {
    data = await fetchSurfaceDetail(slug, initialPageNum, 10);
  } catch {
    notFound();
  }

  return (
    <div className="bg-stone-50 min-h-screen pb-20">
      <section className="relative light-hero-band py-10 sm:py-16 overflow-hidden">
        <img
          src={data.surface.imageUrl}
          alt={data.surface.name}
          className="absolute inset-0 w-full h-full object-cover opacity-15"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#fbf9f5]/95 via-[#f4eee5]/88 to-[#ece3d5]/70" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-3 mb-5">
            <BackButton fallbackHref="/surfaces" variant="light" />
            <Link
              href="/surfaces"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold-600 hover:text-navy-950"
            >
              <ArrowLeft className="w-4 h-4" />
              All Surface Applications
            </Link>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
                <Compass className="w-4 h-4" />
                Surface Specification
              </span>
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-navy-950 mt-2">
                {data.surface.name} Surfaces
              </h1>
              <p className="mt-3 text-slate-600 leading-relaxed max-w-2xl">
                {data.surface.description}
              </p>
            </div>
            <div className="lg:col-span-5 bg-white/85 backdrop-blur-md rounded-2xl p-5 border border-stone-200 shadow-xs space-y-2.5">
              <h2 className="text-xs font-bold uppercase tracking-widest text-gold-600">
                Recommended Technical Standards
              </h2>
              <ul className="space-y-2">
                {data.surface.recommendedSpecs.map((spec) => (
                  <li key={spec} className="flex items-center gap-2 text-sm text-navy-900">
                    <CheckCircle2 className="w-4 h-4 text-gold-600 shrink-0" />
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-8 sm:pt-12 space-y-10 sm:space-y-14">
        {/* Related Collections */}
        {data.relatedCategories.length > 0 && (
          <div>
            <h2 className="font-display text-2xl font-semibold text-navy-950 mb-4">
              Recommended Collections for {data.surface.name}
            </h2>
            <div className="flex flex-wrap gap-3">
              {data.relatedCategories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/collections/${cat.slug}`}
                  className="inline-flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white border border-stone-200 hover:border-gold-500 transition-colors shadow-xs"
                >
                  <img src={cat.imageUrl} alt={cat.name} className="w-9 h-9 rounded-lg object-cover" />
                  <div>
                    <p className="text-sm font-semibold text-navy-950">{cat.name}</p>
                    <p className="text-[11px] text-slate-500">{cat.productCount} matching tile(s)</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Interactive 360° Room Preview for this Surface (using current page tiles) */}
        {data.products.items.length > 0 && (
          <div className="space-y-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
                Interactive 360° Preview
              </span>
              <h2 className="font-display text-3xl font-semibold text-navy-950 mt-1">
                Experience {data.surface.name} Tiles in 360°
              </h2>
            </div>
            <SurfaceVisualizerClient
              products={data.products.items}
              scene360Id={data.surface.scene360Id}
              surfaceSlug={slug}
            />
          </div>
        )}

        {/* Server-Side Paginated Matching Tile Products (10 per page) */}
        <SurfaceProductsClient
          surfaceName={data.surface.name}
          initialPage={data.products}
        />
      </section>
    </div>
  );
}
