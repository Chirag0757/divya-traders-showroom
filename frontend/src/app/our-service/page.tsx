import React from "react";
import type { Metadata } from "next";
import {
  BatteryCharging,
  Cable,
  ExternalLink,
  Gauge,
  Server,
  Wrench,
  Zap,
} from "lucide-react";
import { BackButton } from "@/components/BackButton";

export const metadata: Metadata = {
  title: "Our Service",
  description:
    "Explore Pacard Power services including EV Charging Solutions, Electrical Turnkey Solutions, UPS Systems, Voltage Stabilizers, Industrial Battery, and Cable Reel Management.",
};

interface ExternalServiceItem {
  title: string;
  description: string;
  url: string;
  code: string;
  category: string;
  Icon: React.ComponentType<{ className?: string }>;
}

const EXTERNAL_SERVICES_HOME = "https://pacardpower.in/our-services/";

const PACARD_POWER_SERVICES: ExternalServiceItem[] = [
  {
    code: "SVC-01",
    category: "Power Backup",
    title: "UPS Systems",
    description:
      "Reliable backup power for critical infrastructure—ensuring uninterrupted operations.",
    url: "https://pacardpower.in/services/ups/",
    Icon: Server,
  },
  {
    code: "SVC-02",
    category: "E-Mobility",
    title: "EV Charging Solutions",
    description:
      "Fast, scalable EV charging stations for residential, commercial, and public spaces.",
    url: "https://pacardpower.in/services/ev-charger/",
    Icon: Zap,
  },
  {
    code: "SVC-03",
    category: "Turnkey EPC",
    title: "Electrical Turnkey Solutions",
    description:
      "Comprehensive AMC services with expert support and rapid response across India.",
    url: "https://pacardpower.in/services/electrical-turnkey-solutions/",
    Icon: Wrench,
  },
  {
    code: "SVC-04",
    category: "Power Protection",
    title: "Voltage Stabilizers",
    description:
      "Protect your equipment from voltage fluctuations with durable, high-efficiency stabilizers.",
    url: "https://pacardpower.in/services/stabilizers/",
    Icon: Gauge,
  },
  {
    code: "SVC-05",
    category: "Energy Storage",
    title: "Industrial Battery",
    description: "Delivers consistent, high-quality power.",
    url: "https://pacardpower.in/services/industiral-battery/",
    Icon: BatteryCharging,
  },
  {
    code: "SVC-06",
    category: "Industrial Systems",
    title: "Cable Reel Management",
    description: "Converts frequency for specialized industrial needs.",
    url: "https://pacardpower.in/services/cable-reel-management/",
    Icon: Cable,
  },
];

export default function OurServicePage() {
  return (
    <div className="bg-stone-50 min-h-screen pb-20">
      {/* Header Band */}
      <section className="light-hero-band py-10 sm:py-16">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="mb-5">
            <BackButton fallbackHref="/" variant="light" />
          </div>
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
            <Zap className="w-4 h-4" />
            Pacard Power Solutions
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-navy-950 mt-3">
            Our Service
          </h1>
          <p className="mt-3 text-slate-600 max-w-2xl leading-relaxed">
            Explore smart power and electrical engineering services from Pacard Power. Select any
            service below to open its detailed page in a new tab.
          </p>
          <div className="mt-6">
            <a
              href={EXTERNAL_SERVICES_HOME}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-showroom btn-showroom-gold inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gold-500 text-navy-950 text-xs font-bold uppercase tracking-wider hover:bg-gold-400 transition-colors shadow-xs"
            >
              <span>View All Pacard Power Services</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* Services Listing Grid */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-8 sm:py-14">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-8">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-navy-950">
            Smart Power Systems &amp; Solutions
          </h2>
          <span className="text-xs font-mono text-slate-500">
            {PACARD_POWER_SERVICES.length} services · Opens in new tab
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
          {PACARD_POWER_SERVICES.map(({ code, category, title, description, url, Icon }) => (
            <a
              key={code}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-white rounded-xl sm:rounded-2xl border border-stone-200 p-3.5 sm:p-7 flex flex-col justify-between shadow-xs hover:shadow-lg hover:border-gold-400/70 transition-all duration-300"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3 sm:mb-5">
                  <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-gold-50 border border-gold-300/60 text-gold-600 flex items-center justify-center group-hover:bg-gold-100 group-hover:border-gold-500 group-hover:text-navy-900 transition-colors duration-300 shrink-0">
                    <Icon className="w-4 h-4 sm:w-6 sm:h-6" />
                  </div>
                  <span className="px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-md bg-navy-50 border border-navy-100 text-[8px] sm:text-[10px] font-mono text-navy-800 shrink-0">
                    {code}
                  </span>
                </div>

                <span className="text-[9px] sm:text-[11px] font-bold uppercase tracking-wider sm:tracking-widest text-gold-600 block truncate">
                  {category}
                </span>
                <h3 className="font-display text-[14px] sm:text-2xl font-semibold text-navy-950 mt-0.5 sm:mt-1 group-hover:text-navy-800 transition-colors leading-snug line-clamp-2 sm:line-clamp-none">
                  {title}
                </h3>
                <p className="mt-1 sm:mt-2.5 text-[11px] sm:text-sm text-slate-600 leading-snug sm:leading-relaxed line-clamp-2 sm:line-clamp-none">{description}</p>
              </div>

              <div className="mt-3 sm:mt-6 pt-2.5 sm:pt-4 border-t border-stone-100 flex items-center justify-between text-[10px] sm:text-xs font-bold uppercase tracking-wider text-navy-900 group-hover:text-gold-600 transition-colors">
                <span>Know More</span>
                <ExternalLink className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0" />
              </div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
