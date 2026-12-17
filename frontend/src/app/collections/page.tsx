import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Layers } from "lucide-react";
import { fetchCategories } from "@/lib/api";
import { BackButton } from "@/components/BackButton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tile Collections",
  description: "Explore all architectural tile categories curated by Divya Traders.",
};

export default async function CollectionsPage() {
  const categories = await fetchCategories().catch(() => []);

  return (
    <div className="bg-stone-50 min-h-screen">
      <section className="bg-navy-950 text-white py-16 border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-5">
            <BackButton fallbackHref="/" variant="light" />
          </div>
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gold-400">
            <Layers className="w-4 h-4" />
            Digital Showroom Directory
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold mt-3">
            All Tile Collections
          </h1>
          <p className="mt-3 text-stone-300 max-w-2xl">
            Browse our complete portfolio of porcelain slabs, wood-look planks, architectural stone pavers, concrete surfaces, and 3D sculpted wall tiles.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/collections/${cat.slug}`}
              className="group bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs hover:shadow-xl hover:border-gold-400/60 transition-all duration-300 flex flex-col"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-stone-100">
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-navy-950/85 text-gold-400 text-xs font-semibold backdrop-blur-xs">
                  {cat.productCount} {cat.productCount === 1 ? "Tile" : "Tiles"}
                </span>
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <h2 className="font-display text-2xl font-semibold text-navy-950 group-hover:text-gold-600 transition-colors">
                  {cat.name}
                </h2>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed flex-1">
                  {cat.description}
                </p>
                <div className="mt-5 pt-4 border-t border-stone-100 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-navy-900 group-hover:text-gold-600">
                  <span>View Category Designs</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
