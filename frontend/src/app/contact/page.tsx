import React from "react";
import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone, Users } from "lucide-react";
import { fetchContentBlock } from "@/lib/server-api";
import { ContactFormClient } from "@/components/ContactFormClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Connect with Divya Traders' architectural showroom, sample desk, and commercial trade division.",
};

export default async function ContactPage() {
  const block = await fetchContentBlock("contact-info").catch(() => null);
  let info: {
    showroomName?: string;
    address?: string;
    phone?: string;
    tradePhone?: string;
    email?: string;
    hours?: string;
    partners?: { name: string; phone?: string }[];
  } = {};

  if (block?.contentJson) {
    try {
      info = JSON.parse(block.contentJson);
    } catch {
      info = {};
    }
  }

  const partners = Array.isArray(info.partners)
    ? info.partners.filter((p) => p && (p.name?.trim() || p.phone?.trim()))
    : [];
  const toTelHref = (value: string) => `tel:${value.replace(/[^+\d]/g, "")}`;

  return (
    <div className="bg-stone-50 min-h-screen pb-20">
      <section className="bg-navy-950 text-white py-16 border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-400">
            {block?.subtitle || "SHOWROOM & TRADE DESK"}
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold mt-3">
            {block?.title || "Contact Divya Traders"}
          </h1>
          <p className="mt-3 text-stone-300 max-w-2xl">
            Schedule a showroom tour, request architectural BOQ advisory, or connect with our commercial supply desk.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-navy-900 text-white p-8 rounded-2xl shadow-lg space-y-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-gold-400">Flagship Showroom</p>
                <h2 className="font-display text-3xl font-semibold mt-1">
                  {info.showroomName || "Divya Traders Architectural Showroom"}
                </h2>
              </div>

              <div className="space-y-4 text-sm text-stone-200">
                {info.address && (
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-gold-400 shrink-0 mt-0.5" />
                    <span>{info.address}</span>
                  </div>
                )}
                {(info.phone || info.tradePhone) && (
                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-gold-400 shrink-0 mt-0.5" />
                    <div>
                      {info.phone && (
                        <p>
                          Showroom:{" "}
                          <a href={toTelHref(info.phone)} className="hover:text-gold-400 transition-colors">
                            {info.phone}
                          </a>
                        </p>
                      )}
                      {info.tradePhone && (
                        <p className="text-stone-400 text-xs mt-0.5">
                          Trade / PACARD:{" "}
                          <a href={toTelHref(info.tradePhone)} className="hover:text-gold-400 transition-colors">
                            {info.tradePhone}
                          </a>
                        </p>
                      )}
                    </div>
                  </div>
                )}
                {info.email && (
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-gold-400 shrink-0" />
                    <a href={`mailto:${info.email}`} className="hover:text-gold-400 transition-colors">
                      {info.email}
                    </a>
                  </div>
                )}
                {info.hours && (
                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-gold-400 shrink-0 mt-0.5" />
                    <span>{info.hours}</span>
                  </div>
                )}
              </div>

              {partners.length > 0 && (
                <div className="pt-5 border-t border-white/15 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gold-400">
                    <Users className="w-4 h-4" />
                    <span>Partners</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {partners.map((partner, idx) => (
                      <div
                        key={`${partner.name}-${idx}`}
                        className="rounded-xl bg-white/5 border border-white/10 px-4 py-3 space-y-1"
                      >
                        <p className="text-sm font-semibold text-white">{partner.name}</p>
                        {partner.phone && (
                          <a
                            href={toTelHref(partner.phone)}
                            className="inline-flex items-center gap-1.5 text-xs text-stone-300 hover:text-gold-400 transition-colors font-mono"
                          >
                            <Phone className="w-3.5 h-3.5 text-gold-400 shrink-0" />
                            <span>{partner.phone}</span>
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactFormClient />
          </div>
        </div>
      </section>
    </div>
  );
}
