import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { fetchContentBlock, fetchHomeShowroom } from "@/lib/api";
import { AchievementCounters } from "@/components/AchievementCounters";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn about Divya Traders' architectural heritage, vision, mission, and quality traceability standards.",
};

export default async function AboutPage() {
  const [aboutBlock, home] = await Promise.all([
    fetchContentBlock("about").catch(() => null),
    fetchHomeShowroom().catch(() => null),
  ]);

  let parsed: {
    story?: string;
    vision?: string;
    mission?: string;
    pillars?: { title: string; desc: string }[];
  } = {};

  if (aboutBlock?.contentJson) {
    try {
      parsed = JSON.parse(aboutBlock.contentJson);
    } catch {
      parsed = {};
    }
  }

  return (
    <div className="bg-stone-50 min-h-screen">
      <section className="bg-navy-950 text-white py-20 border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-400">
            {aboutBlock?.subtitle || "CRAFTING ENDURING INTERIORS & EXTERIORS"}
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold mt-3">
            {aboutBlock?.title || "About Divya Traders"}
          </h1>
          <p className="mt-4 text-lg text-stone-200 max-w-3xl leading-relaxed">
            {parsed.story}
          </p>
        </div>
      </section>

      {home?.achievements && <AchievementCounters stats={home.achievements} />}

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-14">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white p-8 rounded-2xl border border-stone-200 shadow-xs">
            <span className="text-xs font-bold uppercase tracking-widest text-gold-600">Our Vision</span>
            <h2 className="font-display text-3xl font-semibold text-navy-950 mt-2">
              Visualizing Surfaces With Clarity
            </h2>
            <p className="mt-3 text-slate-600 leading-relaxed">{parsed.vision}</p>
          </div>
          <div className="bg-white p-8 rounded-2xl border border-stone-200 shadow-xs">
            <span className="text-xs font-bold uppercase tracking-widest text-gold-600">Our Mission</span>
            <h2 className="font-display text-3xl font-semibold text-navy-950 mt-2">
              Precision Supply &amp; Lot Integrity
            </h2>
            <p className="mt-3 text-slate-600 leading-relaxed">{parsed.mission}</p>
          </div>
        </div>

        {Array.isArray(parsed.pillars) && (
          <div>
            <h2 className="font-display text-3xl font-semibold text-navy-950 mb-6">
              Why Architects &amp; Commercial Buyers Choose Divya Traders
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {parsed.pillars.map((pillar) => (
                <div key={pillar.title} className="bg-white p-7 rounded-2xl border border-stone-200 shadow-xs">
                  <CheckCircle2 className="w-6 h-6 text-gold-600 mb-4" />
                  <h3 className="font-display text-2xl font-semibold text-navy-950">{pillar.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{pillar.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-8 rounded-2xl border border-stone-200">
          <div>
            <h3 className="font-display text-2xl font-semibold text-navy-950">
              Ready to specify tiles for your upcoming space?
            </h3>
            <p className="text-sm text-slate-600 mt-1">
              Browse collections or request physical samples directly from any product page.
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/collections"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-navy-900 text-white text-xs font-semibold uppercase tracking-wider hover:bg-navy-800"
            >
              Explore Collections <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-gold-500 text-navy-950 text-xs font-bold uppercase tracking-wider hover:bg-gold-400"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
