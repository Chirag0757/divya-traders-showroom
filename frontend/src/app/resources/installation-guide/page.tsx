import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { CheckCircle2, Wrench } from "lucide-react";
import { fetchContentBlock } from "@/lib/api";
import { BackButton } from "@/components/BackButton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Installation Guide",
  description: "Professional tile installation instructions, adhesive recommendations, and daily care practices.",
};

export default async function InstallationGuidePage() {
  const block = await fetchContentBlock("installation-guide").catch(() => null);
  let parsed: {
    intro?: string;
    steps?: { step: string; title: string; detail: string }[];
    careTips?: string[];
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
            <Wrench className="w-4 h-4" />
            {block?.subtitle || "TECHNICAL FIELD MANUAL"}
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold mt-3">
            {block?.title || "Tile Installation & Surface Care Guide"}
          </h1>
          <p className="mt-4 text-stone-300 leading-relaxed max-w-3xl">
            {parsed.intro}
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
        <div className="space-y-4">
          {(parsed.steps || []).map((item) => (
            <div
              key={item.step}
              className="bg-white p-6 sm:p-7 rounded-2xl border border-stone-200 shadow-xs flex flex-col sm:flex-row gap-5 items-start"
            >
              <div className="w-12 h-12 rounded-xl bg-navy-900 text-gold-400 font-display text-2xl font-bold flex items-center justify-center shrink-0">
                {item.step}
              </div>
              <div>
                <h2 className="font-display text-2xl font-semibold text-navy-950">{item.title}</h2>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{item.detail}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-navy-900 text-white p-8 rounded-2xl space-y-4">
          <h2 className="font-display text-3xl font-semibold text-gold-400">
            Ongoing Surface Maintenance &amp; Care
          </h2>
          <ul className="space-y-3">
            {(parsed.careTips || []).map((tip) => (
              <li key={tip} className="flex items-start gap-3 text-sm text-stone-200">
                <CheckCircle2 className="w-5 h-5 text-gold-400 shrink-0 mt-0.5" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
          <div className="pt-3">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-400 hover:text-gold-300"
            >
              Schedule a PACARD On-Site Substrate &amp; Installation Audit →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
