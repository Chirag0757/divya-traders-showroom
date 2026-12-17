import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Compass } from "lucide-react";
import { fetchSurfaces } from "@/lib/api";
import { BackButton } from "@/components/BackButton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Surface Applications",
  description: "Explore tile solutions tailored for Floor, Wall, Garden, and Terrace environments.",
};

export default async function SurfacesPage() {
  const surfaces = await fetchSurfaces().catch(() => []);

  return (
    <div className="bg-stone-50 min-h-screen">
      <section className="bg-navy-950 text-white py-16 border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-5">
            <BackButton fallbackHref="/" variant="light" />
          </div>
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gold-400">
            <Compass className="w-4 h-4" />
            Architectural Environments
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold mt-3">
            Surface Applications
          </h1>
          <p className="mt-3 text-stone-300 max-w-2xl">
            Every surface carries distinct structural, slip-resistance, and aesthetic requirements. Choose an application below to explore engineered tiles and 360° previews.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {surfaces.map((surface) => (
            <Link
              key={surface.id}
              href={`/surfaces/${surface.slug}`}
              className="group bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs hover:shadow-xl hover:border-gold-400/60 transition-all duration-300 grid grid-cols-1 sm:grid-cols-12"
            >
              <div className="sm:col-span-5 relative aspect-[4/3] sm:aspect-auto overflow-hidden">
                <img
                  src={surface.imageUrl}
                  alt={surface.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </div>
              <div className="sm:col-span-7 p-6 flex flex-col justify-between">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-gold-600">
                    360° Room Available
                  </span>
                  <h2 className="font-display text-3xl font-semibold text-navy-950 mt-1 group-hover:text-gold-600 transition-colors">
                    {surface.name}
                  </h2>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {surface.description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {surface.recommendedSpecs.slice(0, 3).map((spec) => (
                      <span
                        key={spec}
                        className="px-2.5 py-1 rounded-md bg-stone-100 text-[11px] font-medium text-navy-900"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="mt-5 pt-4 border-t border-stone-100 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-navy-900 group-hover:text-gold-600">
                  <span>Explore {surface.name} Designs</span>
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
