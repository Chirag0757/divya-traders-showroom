import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, BookOpen, Layers } from "lucide-react";
import { fetchCategoryDetail } from "@/lib/server-api";
import { ProductCard } from "@/components/ProductCard";
import { BackButton } from "@/components/BackButton";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const data = await fetchCategoryDetail(slug);
    return {
      title: data.category.name,
      description: data.category.description,
    };
  } catch {
    return { title: "Collection" };
  }
}

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let data;
  try {
    data = await fetchCategoryDetail(slug);
  } catch {
    notFound();
  }

  return (
    <div className="bg-stone-50 min-h-screen">
      <section className="relative bg-navy-950 text-white py-16 overflow-hidden border-b border-navy-800">
        <img
          src={data.category.imageUrl}
          alt={data.category.name}
          className="absolute inset-0 w-full h-full object-cover opacity-20"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-3 mb-5">
            <BackButton fallbackHref="/collections" variant="light" />
            <Link
              href="/collections"
              className="group btn-showroom btn-showroom-outline inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-gold-400/40 bg-white/5 text-xs font-semibold uppercase tracking-wider text-gold-400"
            >
              <ArrowLeft className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-1" />
              <span>All Collections</span>
            </Link>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h1 className="font-display text-4xl sm:text-5xl font-semibold">
                {data.category.name}
              </h1>
              <p className="mt-3 text-stone-200 leading-relaxed">
                {data.category.description}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 border border-white/15 text-sm">
                <Layers className="w-4 h-4 text-gold-400" />
                <span>{data.products.length} Active Designs</span>
              </div>
              <Link
                href={`/catalog?category=${data.category.slug}`}
                className="btn-showroom btn-showroom-gold inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gold-500 text-navy-950 text-xs font-bold uppercase tracking-wider hover:bg-gold-400"
              >
                <BookOpen className="w-4 h-4" />
                <span>Open Notebook Catalog</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        {data.products.length === 0 ? (
          <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center">
            <p className="text-slate-600">No active tile designs are currently listed in this collection.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {data.products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
