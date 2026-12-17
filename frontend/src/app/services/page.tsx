import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Briefcase, CheckCircle2 } from "lucide-react";
import { fetchPacardServices } from "@/lib/api";
import { BackButton } from "@/components/BackButton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "PACARD Services",
  description: "Divya Traders PACARD Architectural Advisory, Sample Lab, Custom Waterjet Fabrication, and Work Order Traceability Services.",
};

export default async function PacardServicesPage() {
  const services = await fetchPacardServices().catch(() => []);

  return (
    <div className="bg-stone-50 min-h-screen pb-20">
      <section className="bg-navy-950 text-white py-16 border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-5">
            <BackButton fallbackHref="/" variant="light" />
          </div>
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gold-400">
            <Briefcase className="w-4 h-4" />
            Trade, Architectural &amp; Project Division
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold mt-3">
            PACARD Services
          </h1>
          <p className="mt-3 text-stone-300 max-w-2xl">
            End-to-end project support spanning architectural specification, express cut-sample kits, waterjet edge profiling, and strict single-lot commercial work-order fulfillment.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
        {services.map((svc) => (
          <article
            id={svc.slug}
            key={svc.id}
            className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs grid grid-cols-1 lg:grid-cols-12"
          >
            <div className="lg:col-span-4 aspect-[4/3] lg:aspect-auto relative bg-stone-100">
              <img src={svc.imageUrl} alt={svc.title} className="w-full h-full object-cover" />
              <span className="absolute top-4 left-4 px-3 py-1 rounded-md bg-navy-950/90 text-gold-400 font-mono text-xs">
                {svc.serviceCode}
              </span>
            </div>
            <div className="lg:col-span-8 p-7 sm:p-9 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-gold-600">
                  {svc.serviceType}
                </span>
                <h2 className="font-display text-3xl font-semibold text-navy-950 mt-1">
                  {svc.title}
                </h2>
                <p className="mt-3 text-slate-600 leading-relaxed">{svc.description}</p>
                {svc.deliverables.length > 0 && (
                  <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {svc.deliverables.map((d) => (
                      <div key={d} className="flex items-start gap-2 p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs font-medium text-navy-900">
                        <CheckCircle2 className="w-4 h-4 text-gold-600 shrink-0 mt-0.5" />
                        <span>{d}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="mt-6 pt-4 border-t border-stone-100 flex items-center justify-between">
                <span className="text-xs text-slate-500">Available for Residential &amp; Commercial Projects</span>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-navy-900 hover:text-gold-600"
                >
                  Request Service Consultation <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
