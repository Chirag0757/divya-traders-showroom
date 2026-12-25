import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { CheckCircle2, Wrench } from "lucide-react";
import { fetchContentBlock } from "@/lib/server-api";
import { BackButton } from "@/components/BackButton";
import { InstallationStepsClient, type InstallationStep } from "@/components/InstallationStepsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Installation Guide",
  description: "Professional tile installation instructions, adhesive recommendations, and daily care practices.",
};

export default async function InstallationGuidePage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await searchParams;
  const initialPageNum = Math.max(1, Number.parseInt(page || "1", 10) || 1);
  const block = await fetchContentBlock("installation-guide").catch(() => null);
  let parsed: {
    intro?: string;
    steps?: InstallationStep[];
    careHeading?: string;
    careTips?: string[];
    ctaText?: string;
    ctaLink?: string;
  } = {};

  if (block?.contentJson) {
    try {
      parsed = JSON.parse(block.contentJson);
    } catch {
      parsed = {};
    }
  }

  const hasSteps = Array.isArray(parsed.steps) && parsed.steps.length > 0;
  const hasCare =
    Boolean(parsed.careHeading) ||
    (Array.isArray(parsed.careTips) && parsed.careTips.length > 0) ||
    Boolean(parsed.ctaText && parsed.ctaLink);

  return (
    <div className="bg-stone-50 min-h-screen pb-20">
      <section className="bg-navy-950 text-white py-16 border-b border-navy-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-5">
            <BackButton fallbackHref="/" variant="light" />
          </div>
          {block?.subtitle && (
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gold-400">
              <Wrench className="w-4 h-4" />
              {block.subtitle}
            </span>
          )}
          {block?.title && (
            <h1 className="font-display text-4xl sm:text-5xl font-semibold mt-3">
              {block.title}
            </h1>
          )}
          {parsed.intro && (
            <p className="mt-4 text-stone-300 leading-relaxed max-w-3xl">
              {parsed.intro}
            </p>
          )}
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
        {hasSteps && (
          <InstallationStepsClient steps={parsed.steps!} initialPage={initialPageNum} />
        )}

        {hasCare && (
          <div className="bg-navy-900 text-white p-8 rounded-2xl space-y-4">
            {parsed.careHeading && (
              <h2 className="font-display text-3xl font-semibold text-gold-400">
                {parsed.careHeading}
              </h2>
            )}
            {Array.isArray(parsed.careTips) && parsed.careTips.length > 0 && (
              <ul className="space-y-3">
                {parsed.careTips.map((tip) => (
                  <li key={tip} className="flex items-start gap-3 text-sm text-stone-200">
                    <CheckCircle2 className="w-5 h-5 text-gold-400 shrink-0 mt-0.5" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            )}
            {parsed.ctaText && parsed.ctaLink && (
              <div className="pt-3">
                <Link
                  href={parsed.ctaLink}
                  className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-400 hover:text-gold-300"
                >
                  {parsed.ctaText}
                </Link>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
