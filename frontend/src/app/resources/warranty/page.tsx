import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { fetchContentBlock } from "@/lib/api";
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
    claimsProcess?: string[];
  } = {};

  if (block?.contentJson) {
    try {
      parsed = JSON.parse(block.contentJson);
    } catch {
      parsed = {};
    }
  }

  return (
    <div className="bg-stone-50 min-h-screen pb-20">
      <section className="bg-navy-950 text-white py-16 border-b border-navy-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-5">
            <BackButton fallbackHref="/" variant="light" />
          </div>
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gold-400">
            <ShieldCheck className="w-4 h-4" />
            {block?.subtitle || "STRUCTURAL INTEGRITY GUARANTEE"}
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold mt-3">
            {block?.title || "Product Warranty & Quality Assurance"}
          </h1>
          <p className="mt-4 text-stone-300 leading-relaxed max-w-3xl">
            {parsed.summary}
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {(parsed.periods || []).map((p) => (
            <div key={p.category} className="bg-white p-7 rounded-2xl border border-stone-200 shadow-xs">
              <span className="inline-block px-3 py-1 rounded-full bg-gold-100 text-gold-600 text-xs font-bold uppercase tracking-wider">
                {p.duration}
              </span>
              <h2 className="font-display text-2xl font-semibold text-navy-950 mt-4">{p.category}</h2>
              <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">{p.coverage}</p>
            </div>
          ))}
        </div>

        <div className="bg-white p-8 rounded-2xl border border-stone-200 shadow-xs space-y-5">
          <h2 className="font-display text-3xl font-semibold text-navy-950">
            Verification &amp; Claims Procedure
          </h2>
          <ul className="space-y-3.5">
            {(parsed.claimsProcess || []).map((step) => (
              <li key={step} className="flex items-start gap-3 text-sm text-slate-700 leading-relaxed">
                <CheckCircle2 className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" />
                <span>{step}</span>
              </li>
            ))}
          </ul>
          <div className="pt-4 border-t border-stone-100 flex flex-wrap gap-3">
            <Link
              href="/resources/installation-guide"
              className="px-5 py-2.5 rounded-lg bg-navy-900 text-white text-xs font-semibold uppercase tracking-wider hover:bg-navy-800"
            >
              Read Installation Guide
            </Link>
            <Link
              href="/contact"
              className="px-5 py-2.5 rounded-lg border border-stone-300 text-navy-900 text-xs font-semibold uppercase tracking-wider hover:border-gold-500"
            >
              Contact Quality Desk
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
