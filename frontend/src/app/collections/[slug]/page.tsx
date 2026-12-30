import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, BookOpen, Layers } from "lucide-react";
import { fetchCategoryDetail } from "@/lib/server-api";
import { BackButton } from "@/components/BackButton";
import { CollectionProductsClient } from "@/components/CollectionProductsClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const data = await fetchCategoryDetail(slug, 1, 15);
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
    data = await fetchCategoryDetail(slug, initialPageNum, 15);
  } catch {
    notFound();
  }

  return (
    <div className="bg-stone-50 min-h-screen">
      <section className="relative light-hero-band py-10 sm:py-16 overflow-hidden">
        <img
          src={data.category.imageUrl}
          alt={data.category.name}
          className="absolute inset-0 w-full h-full object-cover opacity-15"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#fbf9f5]/95 via-[#f4eee5]/88 to-[#ece3d5]/70" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-3 mb-5">
            <BackButton
              fallbackHref={
                data.category.businessDivisionSlug
                  ? `/divisions/${data.category.businessDivisionSlug}`
                  : "/collections"
              }
              variant="light"
            />
            {data.category.businessDivisionName && data.category.businessDivisionSlug && (
              <Link
                href={`/divisions/${data.category.businessDivisionSlug}`}
                className="group btn-showroom btn-showroom-outline inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-stone-300 bg-white/85 text-xs font-semibold uppercase tracking-wider text-navy-900"
              >
                <ArrowLeft className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-1" />
                <span>{data.category.businessDivisionName}</span>
              </Link>
            )}
            <Link
              href="/collections"
              className="group btn-showroom btn-showroom-outline inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-stone-300 bg-white/85 text-xs font-semibold uppercase tracking-wider text-gold-600"
            >
              <span>All Collections</span>
            </Link>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              {data.category.businessDivisionName && (
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-600 block mb-1">
                  {data.category.businessDivisionName}
                </span>
              )}
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-navy-950">
                {data.category.name}
              </h1>
              <p className="mt-3 text-slate-600 leading-relaxed">
                {data.category.description}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/90 border border-stone-200 text-sm text-navy-900 shadow-xs">
                <Layers className="w-4 h-4 text-gold-600" />
                <span>
                  {data.products.totalRecords} Active{" "}
                  {data.category.productTemplateType === "tile" ? "Designs" : "Products"}
                </span>
              </div>
              {data.category.productTemplateType === "tile" && (
                <Link
                  href={`/catalog?category=${data.category.slug}`}
                  className="btn-showroom btn-showroom-gold inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gold-500 text-navy-950 text-xs font-bold uppercase tracking-wider hover:bg-gold-400"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Open Notebook Catalog</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-8 sm:py-14">
        <CollectionProductsClient
          categorySlug={data.category.slug}
          categoryName={data.category.name}
          productTemplateType={data.category.productTemplateType || "tile"}
          initialPage={data.products}
          availableFinishes={data.availableFinishes}
          availableApplications={data.availableApplications}
          availableBrands={data.availableBrands || []}
        />
      </section>
    </div>
  );
}
