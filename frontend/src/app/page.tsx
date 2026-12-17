import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Droplets,
  Footprints,
  Gem,
  Shield,
  Sparkles,
  Wrench,
  Compass,
  Briefcase,
  FileDown,
} from "lucide-react";
import { fetchHomeShowroom, fetchPacardServices } from "@/lib/server-api";
import { HeroCarousel } from "@/components/HeroCarousel";
import { AchievementCounters } from "@/components/AchievementCounters";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

function renderFeatureIcon(iconName: string) {
  const cls = "w-6 h-6 text-gold-600";
  switch (iconName) {
    case "droplets": return <Droplets className={cls} />;
    case "sparkles": return <Sparkles className={cls} />;
    case "footprints": return <Footprints className={cls} />;
    case "wrench": return <Wrench className={cls} />;
    case "gem": return <Gem className={cls} />;
    default: return <Shield className={cls} />;
  }
}

export default async function HomePage() {
  let data;
  let services = [];
  try {
    [data, services] = await Promise.all([fetchHomeShowroom(), fetchPacardServices()]);
  } catch {
    return (
      <div className="max-w-4xl mx-auto px-6 py-24 text-center space-y-4">
        <h1 className="font-display text-4xl font-semibold text-navy-950">Divya Traders Digital Showroom</h1>
        <p className="text-slate-600">
          Connecting to showroom catalog API... Please ensure the .NET backend server is running on port 5150.
        </p>
      </div>
    );
  }

  let intro: {
    headline?: string;
    lead?: string;
    body?: string;
    highlights?: string[];
  } = {};
  if (data.companyIntro?.contentJson) {
    try {
      intro = JSON.parse(data.companyIntro.contentJson);
    } catch {
      intro = {};
    }
  }

  return (
    <div>
      {/* 4.1 Hero Image Carousel */}
      <HeroCarousel banners={data.banners} />

      {/* 4.2 Company Introduction */}
      <section className="py-20 bg-white border-b border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
                <span className="w-8 h-[2px] bg-gold-500" />
                {data.companyIntro?.subtitle || "ABOUT DIVYA TRADERS"}
              </div>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-navy-950 leading-tight">
                {intro.headline || data.companyIntro?.title}
              </h2>
              <p className="text-lg text-navy-800 font-medium leading-relaxed">
                {intro.lead}
              </p>
              <p className="text-slate-600 leading-relaxed">
                {intro.body}
              </p>
              {Array.isArray(intro.highlights) && (
                <ul className="space-y-2.5 pt-2">
                  {intro.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5 text-sm text-navy-900 font-medium">
                      <CheckCircle2 className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="pt-3 flex flex-wrap gap-3">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-navy-900 text-white text-xs font-semibold uppercase tracking-wider hover:bg-navy-800 transition-colors"
                >
                  Discover Our Heritage
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/resources/catalog"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-stone-300 text-navy-900 text-xs font-semibold uppercase tracking-wider hover:border-gold-500 hover:text-gold-600 transition-colors"
                >
                  <FileDown className="w-4 h-4" />
                  Download Catalog
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="rounded-2xl overflow-hidden shadow-lg border border-stone-200 aspect-[4/5]">
                  <img
                    src="/images/surface-floor-lobby.jpg"
                    alt="Divya Traders commercial lobby tiles"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <div className="space-y-4 pt-8">
                <div className="rounded-2xl overflow-hidden shadow-lg border border-stone-200 aspect-[4/5]">
                  <img
                    src="/images/surface-wall-bath.jpg"
                    alt="Divya Traders architectural spa bathroom tiles"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4.3 Company Achievements */}
      <AchievementCounters stats={data.achievements} />

      {/* 4.4 Tile Features & Benefits */}
      <section className="py-20 bg-stone-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
                Engineered Performance
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-navy-950 mt-2">
                Tile Features &amp; Architectural Benefits
              </h2>
            </div>
            <Link
              href="/features"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-gold-600 transition-colors"
            >
              Explore Technical Standards
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.features.map((feat) => (
              <div
                key={feat.id}
                className="bg-white rounded-2xl p-7 border border-stone-200 shadow-xs hover:shadow-lg hover:border-gold-400/60 transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-xl bg-gold-100 border border-gold-400/30 flex items-center justify-center mb-5">
                  {renderFeatureIcon(feat.iconName)}
                </div>
                <h3 className="font-display text-2xl font-semibold text-navy-950">{feat.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{feat.description}</p>
                {feat.technicalNote && (
                  <p className="mt-4 pt-3 border-t border-stone-100 text-[11px] font-mono uppercase tracking-wider text-navy-700">
                    {feat.technicalNote}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4.5 Surface Applications (Floor / Wall / Garden / Terrace) */}
      <section className="py-20 bg-white border-y border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
              Spaces &amp; Environments
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-navy-950 mt-2">
              Explore by Surface Application
            </h2>
            <p className="mt-3 text-slate-600 text-sm sm:text-base">
              Select a space to inspect dedicated tile recommendations and preview surfaces inside an interactive 360° room.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {data.surfaces.map((surface) => (
              <Link
                key={surface.id}
                href={`/surfaces/${surface.slug}`}
                className="group relative rounded-2xl overflow-hidden aspect-[3/4] shadow-md border border-stone-200"
              >
                <img
                  src={surface.imageUrl}
                  alt={`${surface.name} tile applications`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/95 via-navy-950/35 to-transparent" />
                <div className="absolute top-4 right-4 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-md text-white text-[11px] font-semibold flex items-center gap-1 border border-white/20">
                  <Compass className="w-3 h-3 text-gold-400" />
                  360° Scene
                </div>
                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <h3 className="font-display text-3xl font-semibold group-hover:text-gold-400 transition-colors">
                    {surface.name}
                  </h3>
                  <p className="mt-1.5 text-xs text-stone-200 leading-relaxed line-clamp-2">
                    {surface.tagline}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold-400">
                    Explore {surface.name}
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4.6 Featured Collections */}
      <section className="py-20 bg-stone-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
                Signature Categories
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-navy-950 mt-2">
                Featured Tile Collections
              </h2>
            </div>
            <Link
              href="/collections"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-navy-900 text-white text-xs font-semibold uppercase tracking-wider hover:bg-navy-800 transition-colors self-start md:self-auto"
            >
              View All Collections
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {data.featuredCategories.map((cat) => (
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
                  <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-navy-950/85 text-gold-400 text-[11px] font-semibold uppercase tracking-wider backdrop-blur-xs">
                    {cat.productCount} Designs
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <h3 className="font-display text-2xl font-semibold text-navy-950 group-hover:text-gold-600 transition-colors">
                    {cat.name}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed flex-1">
                    {cat.description}
                  </p>
                  <div className="mt-4 pt-4 border-t border-stone-100 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-navy-900 group-hover:text-gold-600">
                    <span>Explore Collection</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products Showcase */}
      {data.featuredProducts.length > 0 && (
        <section className="py-20 bg-white border-t border-stone-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
                  360° Ready Designs
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-navy-950 mt-2">
                  Architects&rsquo; Most Specified Tiles
                </h2>
              </div>
              <Link
                href="/collections"
                className="text-sm font-semibold text-navy-900 hover:text-gold-600 inline-flex items-center gap-1"
              >
                Browse Full Directory <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {data.featuredProducts.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* PACARD Architectural & Trade Services Banner */}
      <section className="py-20 bg-navy-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 border border-gold-500/30 p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 shadow-2xl">
            <div className="space-y-4 max-w-2xl">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-500/20 text-gold-400 text-xs font-bold uppercase tracking-widest">
                <Briefcase className="w-3.5 h-3.5" />
                PACARD Services
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold">
                Beyond Tiles: Specification, Sample Lab &amp; Work-Order Precision
              </h2>
              <p className="text-stone-300 text-sm sm:text-base leading-relaxed">
                Explore {services.length || 5} specialized PACARD services—from BOQ calculation and custom waterjet profiling to single-lot commercial traceability and pre-installation site audits.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/services"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-gold-500 text-navy-950 font-semibold text-xs uppercase tracking-wider hover:bg-gold-400 transition-colors"
              >
                Explore PACARD Services
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg border border-white/30 text-white font-semibold text-xs uppercase tracking-wider hover:bg-white/10 transition-colors"
              >
                Contact Trade Desk
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
