import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight, Briefcase, Layers, ShieldCheck, Zap } from "lucide-react";
import { fetchDivisionBySlug } from "@/lib/server-api";
import { BackButton } from "@/components/BackButton";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const division = await fetchDivisionBySlug(slug);
    return {
      title: division.name,
      description: division.description || division.tagline,
    };
  } catch {
    return { title: "Division" };
  }
}

function renderIcon(iconName?: string) {
  switch ((iconName || "").toLowerCase()) {
    case "zap":
      return <Zap className="w-4 h-4" />;
    case "briefcase":
      return <Briefcase className="w-4 h-4" />;
    default:
      return <Layers className="w-4 h-4" />;
  }
}

const POWER_HIGHLIGHTS = [
  { label: "Years Expertise", value: "30+" },
  { label: "Pan-India States", value: "20+" },
  { label: "On-Time Completion", value: "97%" },
  { label: "System Reliability", value: "98%" },
  { label: "Install Success Rate", value: "99%" },
];

const POWER_CLIENTS = [
  "Reliance", "Adani Group", "IOCL", "BPCL", "HPCL", "BSNL",
  "Zydus", "Asian Paints", "Yokohama", "Taj Hotels", "ITC Hotels",
  "Hyatt", "Torrent Power", "Indus Towers", "Indian Air Force", "Indian Navy",
];

export default async function DivisionLandingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let division;
  try {
    division = await fetchDivisionBySlug(slug);
  } catch {
    notFound();
  }

  const isPower = division.productTemplateType === "power-equipment";
  const isTile = division.productTemplateType === "tile";

  return (
    <div className="bg-stone-50 min-h-screen pb-20">
      {/* Division Hero Band */}
      <section className="relative light-hero-band py-10 sm:py-16 overflow-hidden">
        {division.imageUrl && (
          <img
            src={division.imageUrl}
            alt={division.name}
            className="absolute inset-0 w-full h-full object-cover opacity-15"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#fbf9f5]/95 via-[#f4eee5]/90 to-[#ece3d5]/75" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-3 mb-5">
            <BackButton fallbackHref="/collections" variant="light" />
            <Link
              href="/collections"
              className="text-xs font-semibold uppercase tracking-wider text-gold-600 hover:text-navy-950"
            >
              All Divisions &amp; Collections
            </Link>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl space-y-3">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
                {renderIcon(division.iconName)}
                Business Division
              </span>
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-navy-950">
                {division.name}
              </h1>
              {division.tagline && (
                <p className="text-base sm:text-lg font-medium text-navy-800">{division.tagline}</p>
              )}
              {division.description && (
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  {division.description}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <div className="px-4 py-2.5 rounded-xl bg-white/90 border border-stone-200 text-sm text-navy-900 shadow-xs">
                <strong className="font-semibold">{division.categoryCount}</strong> Categories ·{" "}
                <strong className="font-semibold">{division.productCount}</strong>{" "}
                {isTile ? "Designs" : "Products"}
              </div>
              <Link
                href="/contact"
                className="btn-showroom btn-showroom-gold inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gold-500 text-navy-950 text-xs font-bold uppercase tracking-wider hover:bg-gold-400"
              >
                Request Quote
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {isPower && (
            <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {POWER_HIGHLIGHTS.map((m) => (
                <div
                  key={m.label}
                  className="bg-white/90 backdrop-blur-xs rounded-xl border border-stone-200 px-4 py-3 shadow-2xs"
                >
                  <p className="font-display text-2xl sm:text-3xl font-semibold text-navy-950">
                    {m.value}
                  </p>
                  <p className="text-[11px] font-medium text-slate-600 mt-0.5">{m.label}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Authorized Partner & Sector Strip for Power & Energy */}
      {isPower && (
        <section className="bg-navy-950 text-stone-200 border-y border-gold-500/30 py-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
            <span className="inline-flex items-center gap-2 font-semibold text-gold-300">
              <ShieldCheck className="w-4 h-4" />
              Authorized Partner for ABB &amp; HBL · E-FUEL EV Ecosystem
            </span>
            <span className="text-stone-300">
              UPS · Battery · Stabilizer · EV Charger · Solar · BESS · Turnkey EPC
            </span>
          </div>
        </section>
      )}

      {/* Categories Grid */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-8">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-navy-950">
            {division.name} Categories
          </h2>
          <span className="text-xs font-mono text-slate-500">
            {division.categories.length} active categories
          </span>
        </div>

        {division.categories.length === 0 ? (
          <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center text-slate-600 text-sm">
            No active categories have been added to {division.name} yet.
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-8">
            {division.categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/collections/${cat.slug}`}
                className="group bg-white rounded-xl sm:rounded-2xl border border-stone-200 overflow-hidden shadow-xs hover:shadow-xl hover:border-gold-400/70 transition-all duration-300 flex flex-col"
              >
                <div className="relative aspect-square sm:aspect-[16/10] overflow-hidden bg-stone-100">
                  <img
                    src={cat.imageUrl}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <span className="absolute top-2 right-2 sm:top-3 sm:right-3 px-2 py-0.5 sm:px-3 sm:py-1 rounded-full bg-navy-950/90 text-gold-300 text-[9px] sm:text-xs font-semibold backdrop-blur-xs">
                    {cat.productCount} {isTile ? (cat.productCount === 1 ? "Tile" : "Tiles") : (cat.productCount === 1 ? "Product" : "Products")}
                  </span>
                </div>
                <div className="p-3 sm:p-6 flex-1 flex flex-col">
                  <h3 className="font-display text-[15px] sm:text-2xl font-semibold text-navy-950 group-hover:text-gold-600 transition-colors leading-snug line-clamp-2 sm:line-clamp-none">
                    {cat.name}
                  </h3>
                  <p className="mt-1 sm:mt-2 text-[11px] sm:text-sm text-slate-600 leading-snug sm:leading-relaxed flex-1 line-clamp-2 sm:line-clamp-none">
                    {cat.description}
                  </p>
                  <div className="mt-2.5 sm:mt-5 pt-2.5 sm:pt-4 border-t border-stone-100 flex items-center justify-between text-[10px] sm:text-xs font-bold uppercase tracking-wider text-navy-900 group-hover:text-gold-600">
                    <span>Explore {isTile ? "Designs" : "Products"}</span>
                    <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 group-hover:translate-x-1 transition-transform shrink-0" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Trusted Institutional Clients for Power & Energy */}
        {isPower && (
          <div className="mt-14 bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-xs space-y-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
                Trusted by Leading Institutions
              </span>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-navy-950 mt-1">
                Clients Across Government, Defence &amp; Industry
              </h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {POWER_CLIENTS.map((client) => (
                <span
                  key={client}
                  className="px-3.5 py-1.5 rounded-full bg-stone-50 border border-stone-200 text-xs font-semibold text-navy-900"
                >
                  {client}
                </span>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
