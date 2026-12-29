import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Briefcase, Layers, Search } from "lucide-react";
import { searchShowroom } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Search Showroom",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const data = q.trim() ? await searchShowroom(q.trim()).catch(() => ({ query: q, total: 0, results: [] })) : { query: "", total: 0, results: [] };

  return (
    <div className="bg-stone-50 min-h-screen pb-20">
      <section className="light-hero-band py-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
            <Search className="w-4 h-4" />
            Unified Showroom Search
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-navy-950 mt-2">
            {q ? `Results for "${q}"` : "Search Products & PACARD Services"}
          </h1>
          <form action="/search" method="GET" className="mt-6 flex gap-2 max-w-xl">
            <input
              name="q"
              defaultValue={q}
              placeholder="Search tile names, SKUs, collections, or PACARD services..."
              className="flex-1 px-4 py-3 rounded-lg bg-white border border-stone-300 text-navy-950 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500/30 focus:border-gold-500 shadow-xs"
            />
            <button
              type="submit"
              className="btn-showroom btn-showroom-gold px-6 py-3 rounded-lg font-bold text-xs uppercase tracking-wider shadow-xs"
            >
              <span>Search</span>
            </button>
          </form>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <p className="text-sm text-slate-600 mb-6">
          Showing <span className="font-semibold text-navy-950">{data.total}</span> active matching item(s) across Products and PACARD Services.
        </p>

        {data.results.length === 0 ? (
          <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center space-y-3">
            <p className="font-display text-2xl text-navy-950">No matching active items found</p>
            <p className="text-sm text-slate-600">
              Try searching for terms like &ldquo;Calacatta&rdquo;, &ldquo;Oak&rdquo;, &ldquo;Basalt&rdquo;, &ldquo;Terrazzo&rdquo;, or &ldquo;PACARD&rdquo;.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {data.results.map((item) => (
              <Link
                key={`${item.itemType}-${item.id}`}
                href={item.targetUrl}
                className="flex flex-col sm:flex-row items-start sm:items-center gap-5 bg-white p-5 rounded-2xl border border-stone-200 hover:border-gold-500 shadow-xs transition-all group"
              >
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-24 h-24 rounded-xl object-cover border border-stone-200 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                        item.itemType === "Product"
                          ? "bg-navy-900 text-white"
                          : "bg-gold-500 text-navy-950"
                      }`}
                    >
                      {item.itemType === "Product" ? <Layers className="w-3 h-3" /> : <Briefcase className="w-3 h-3" />}
                      {item.itemType}
                    </span>
                    <span className="text-xs font-mono text-slate-500">{item.code}</span>
                    <span className="text-xs text-gold-600 font-semibold">{item.categoryOrType}</span>
                  </div>
                  <h2 className="font-display text-2xl font-semibold text-navy-950 group-hover:text-gold-600 transition-colors">
                    {item.title}
                  </h2>
                  <p className="text-sm text-slate-600 mt-1 line-clamp-2">{item.subtitle}</p>
                </div>
                <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-gold-600 shrink-0" />
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
