import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Droplets, Footprints, Gem, Shield, Sparkles, Wrench } from "lucide-react";
import { fetchFeatures } from "@/lib/api";
import { BackButton } from "@/components/BackButton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tile Features & Engineering",
  description: "Explore the performance standards, ISO durability, anti-slip ratings, and premium finishes of Divya Traders tiles.",
};

function renderIcon(iconName: string) {
  const cls = "w-7 h-7 text-gold-600";
  switch (iconName) {
    case "droplets": return <Droplets className={cls} />;
    case "sparkles": return <Sparkles className={cls} />;
    case "footprints": return <Footprints className={cls} />;
    case "wrench": return <Wrench className={cls} />;
    case "gem": return <Gem className={cls} />;
    default: return <Shield className={cls} />;
  }
}

export default async function FeaturesPage() {
  const features = await fetchFeatures().catch(() => []);

  return (
    <div className="bg-stone-50 min-h-screen pb-20">
      <section className="bg-navy-950 text-white py-16 border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-5">
            <BackButton fallbackHref="/" variant="light" />
          </div>
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-400">
            Performance &amp; Quality Standards
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold mt-3">
            Tile Features &amp; Architectural Engineering
          </h1>
          <p className="mt-3 text-stone-300 max-w-2xl">
            Every porcelain slab and ceramic relief tile supplied by Divya Traders is tested to international ISO 10545 and DIN 51130 benchmarks for lasting structural performance.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {features.map((f) => (
            <div
              key={f.id}
              className="bg-white rounded-2xl p-8 border border-stone-200 shadow-xs hover:shadow-lg transition-shadow"
            >
              <div className="w-14 h-14 rounded-2xl bg-gold-100 border border-gold-400/30 flex items-center justify-center mb-5">
                {renderIcon(f.iconName)}
              </div>
              <h2 className="font-display text-2xl font-semibold text-navy-950">{f.title}</h2>
              <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">{f.description}</p>
              {f.technicalNote && (
                <div className="mt-5 pt-4 border-t border-stone-100 text-xs font-mono text-navy-800">
                  {f.technicalNote}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="bg-navy-900 rounded-3xl p-8 sm:p-12 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-3xl font-semibold">
              Need Slip-Rating or Abrasion Certification for Your Project?
            </h2>
            <p className="mt-2 text-stone-300 text-sm max-w-xl">
              Download our technical catalogs or consult with our PACARD specification desk for site-specific recommendations.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/collections"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-gold-500 text-navy-950 text-xs font-bold uppercase tracking-wider hover:bg-gold-400"
            >
              Explore Collections <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/resources/catalog"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-white/30 text-white text-xs font-semibold uppercase tracking-wider hover:bg-white/10"
            >
              Download Catalog
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
