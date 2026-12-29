import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { fetchContentBlock } from "@/lib/server-api";
import { BackButton } from "@/components/BackButton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Warranty & Quality Assurance",
  description: "Divya Traders warranty terms, lot traceability, and structural performance assurance.",
};

export default async function WarrantyPage() {
  const block = await fetchContentBlock("warranty").catch(() => null);
  let parsed: {
    summary?: string;
    periods?: { category: string; duration: string; coverage: string }[];
    claimsHeading?: string;
    claimsProcess?: string[];
    primaryText?: string;
    primaryLink?: string;
    secondaryText?: string;
    secondaryLink?: string;
  } = {};

  if (block?.contentJson) {
    try {
      parsed = JSON.parse(block.contentJson);
    } catch {
      parsed = {};
    }
  }

  const hasPeriods = Array.isArray(parsed.periods) && parsed.periods.length > 0;
  const hasClaims =
    Boolean(parsed.claimsHeading) ||
    (Array.isArray(parsed.claimsProcess) && parsed.claimsProcess.length > 0) ||
    Boolean(parsed.primaryText && parsed.primaryLink) ||
    Boolean(parsed.secondaryText && parsed.secondaryLink);

  return (
    <div className="bg-stone-50 min-h-screen pb-20">
      <section className="light-hero-band py-10 sm:py-16">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="mb-5">
            <BackButton fallbackHref="/" variant="light" />
          </div>
          {block?.subtitle && (
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
              <ShieldCheck className="w-4 h-4" />
              {block.subtitle}
            </span>
          )}
          {block?.title && (
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-navy-950 mt-3">
              {block.title}
            </h1>
          )}
          {parsed.summary && (
            <p className="mt-4 text-slate-600 leading-relaxed max-w-3xl">
              {parsed.summary}
            </p>
          )}
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 py-8 sm:py-14 space-y-8 sm:space-y-10">
        {hasPeriods && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {parsed.periods!.map((p) => (
              <div key={p.category} className="bg-white p-7 rounded-2xl border border-stone-200 shadow-xs">
                <span className="inline-block px-3 py-1 rounded-full bg-gold-100 text-gold-600 text-xs font-bold uppercase tracking-wider">
                  {p.duration}
                </span>
                <h2 className="font-display text-2xl font-semibold text-navy-950 mt-4">{p.category}</h2>
                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">{p.coverage}</p>
              </div>
            ))}
          </div>
        )}

        {hasClaims && (
          <div className="bg-white p-8 rounded-2xl border border-stone-200 shadow-xs space-y-5">
            {parsed.claimsHeading && (
              <h2 className="font-display text-3xl font-semibold text-navy-950">
                {parsed.claimsHeading}
              </h2>
            )}
            {Array.isArray(parsed.claimsProcess) && parsed.claimsProcess.length > 0 && (
              <ul className="space-y-3.5">
                {parsed.claimsProcess.map((step) => (
                  <li key={step} className="flex items-start gap-3 text-sm text-slate-700 leading-relaxed">
                    <CheckCircle2 className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            )}
            {((parsed.primaryText && parsed.primaryLink) ||
              (parsed.secondaryText && parsed.secondaryLink)) && (
              <div className="pt-4 border-t border-stone-100 flex flex-wrap gap-3">
                {parsed.primaryText && parsed.primaryLink && (
                  <Link
                    href={parsed.primaryLink}
                    className="btn-showroom btn-showroom-gold px-5 py-2.5 rounded-lg bg-gold-500 text-navy-950 text-xs font-bold uppercase tracking-wider hover:bg-gold-400"
                  >
                    {parsed.primaryText}
                  </Link>
                )}
                {parsed.secondaryText && parsed.secondaryLink && (
                  <Link
                    href={parsed.secondaryLink}
                    className="btn-showroom btn-showroom-outline px-5 py-2.5 rounded-lg border border-stone-300 bg-white text-navy-900 text-xs font-semibold uppercase tracking-wider shadow-2xs"
                  >
                    <span>{parsed.secondaryText}</span>
                  </Link>
                )}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
