import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { fetchAchievements, fetchContentBlock } from "@/lib/server-api";
import { AchievementCounters } from "@/components/AchievementCounters";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn about Divya Traders' architectural heritage, vision, mission, and quality traceability standards.",
};

export default async function AboutPage() {
  const [aboutBlock, achievements] = await Promise.all([
    fetchContentBlock("about").catch(() => null),
    fetchAchievements().catch(() => []),
  ]);

  let parsed: {
    story?: string;
    visionLabel?: string;
    visionTitle?: string;
    vision?: string;
    missionLabel?: string;
    missionTitle?: string;
    mission?: string;
    pillarsHeading?: string;
    pillars?: { title: string; desc: string }[];
    cta?: {
      title?: string;
      description?: string;
      primaryText?: string;
      primaryLink?: string;
      secondaryText?: string;
      secondaryLink?: string;
    };
  } = {};

  if (aboutBlock?.contentJson) {
    try {
      parsed = JSON.parse(aboutBlock.contentJson);
    } catch {
      parsed = {};
    }
  }

  const hasVision = Boolean(parsed.visionLabel || parsed.visionTitle || parsed.vision);
  const hasMission = Boolean(parsed.missionLabel || parsed.missionTitle || parsed.mission);
  const hasPillars = Array.isArray(parsed.pillars) && parsed.pillars.length > 0;
  const hasCta = Boolean(
    parsed.cta?.title ||
      parsed.cta?.description ||
      (parsed.cta?.primaryText && parsed.cta?.primaryLink) ||
      (parsed.cta?.secondaryText && parsed.cta?.secondaryLink)
  );

  return (
    <div className="bg-stone-50 min-h-screen">
      {(aboutBlock?.subtitle || aboutBlock?.title || parsed.story) && (
        <section className="light-hero-band py-10 sm:py-20">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
            {aboutBlock?.subtitle && (
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
                {aboutBlock.subtitle}
              </span>
            )}
            {aboutBlock?.title && (
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-navy-950 mt-3">
                {aboutBlock.title}
              </h1>
            )}
            {parsed.story && (
              <p className="mt-4 text-lg text-slate-600 max-w-3xl leading-relaxed">
                {parsed.story}
              </p>
            )}
          </div>
        </section>
      )}

      {achievements.length > 0 && <AchievementCounters stats={achievements} />}

      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-10 sm:space-y-14">
        {(hasVision || hasMission) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {hasVision && (
              <div className="bg-white p-8 rounded-2xl border border-stone-200 shadow-xs">
                {parsed.visionLabel && (
                  <span className="text-xs font-bold uppercase tracking-widest text-gold-600">
                    {parsed.visionLabel}
                  </span>
                )}
                {parsed.visionTitle && (
                  <h2 className="font-display text-3xl font-semibold text-navy-950 mt-2">
                    {parsed.visionTitle}
                  </h2>
                )}
                {parsed.vision && (
                  <p className="mt-3 text-slate-600 leading-relaxed">{parsed.vision}</p>
                )}
              </div>
            )}
            {hasMission && (
              <div className="bg-white p-8 rounded-2xl border border-stone-200 shadow-xs">
                {parsed.missionLabel && (
                  <span className="text-xs font-bold uppercase tracking-widest text-gold-600">
                    {parsed.missionLabel}
                  </span>
                )}
                {parsed.missionTitle && (
                  <h2 className="font-display text-3xl font-semibold text-navy-950 mt-2">
                    {parsed.missionTitle}
                  </h2>
                )}
                {parsed.mission && (
                  <p className="mt-3 text-slate-600 leading-relaxed">{parsed.mission}</p>
                )}
              </div>
            )}
          </div>
        )}

        {hasPillars && (
          <div>
            {parsed.pillarsHeading && (
              <h2 className="font-display text-3xl font-semibold text-navy-950 mb-6">
                {parsed.pillarsHeading}
              </h2>
            )}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {parsed.pillars!.map((pillar) => (
                <div key={pillar.title} className="bg-white p-7 rounded-2xl border border-stone-200 shadow-xs">
                  <CheckCircle2 className="w-6 h-6 text-gold-600 mb-4" />
                  <h3 className="font-display text-2xl font-semibold text-navy-950">{pillar.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{pillar.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {hasCta && parsed.cta && (
          <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-8 rounded-2xl border border-stone-200">
            <div>
              {parsed.cta.title && (
                <h3 className="font-display text-2xl font-semibold text-navy-950">
                  {parsed.cta.title}
                </h3>
              )}
              {parsed.cta.description && (
                <p className="text-sm text-slate-600 mt-1">{parsed.cta.description}</p>
              )}
            </div>
            {(parsed.cta.primaryText && parsed.cta.primaryLink) ||
            (parsed.cta.secondaryText && parsed.cta.secondaryLink) ? (
              <div className="flex flex-wrap gap-3">
                {parsed.cta.primaryText && parsed.cta.primaryLink && (
                  <Link
                    href={parsed.cta.primaryLink}
                    className="group btn-showroom btn-showroom-gold inline-flex items-center gap-2 px-6 py-3 rounded-lg text-xs font-bold uppercase tracking-wider shadow-xs"
                  >
                    <span>{parsed.cta.primaryText}</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                )}
                {parsed.cta.secondaryText && parsed.cta.secondaryLink && (
                  <Link
                    href={parsed.cta.secondaryLink}
                    className="btn-showroom btn-showroom-outline inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-stone-300 bg-white text-navy-950 text-xs font-bold uppercase tracking-wider shadow-2xs"
                  >
                    <span>{parsed.cta.secondaryText}</span>
                  </Link>
                )}
              </div>
            ) : null}
          </div>
        )}
      </section>
    </div>
  );
}
