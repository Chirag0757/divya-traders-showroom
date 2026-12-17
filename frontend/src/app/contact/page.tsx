import React from "react";
import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { fetchContentBlock } from "@/lib/api";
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
  } = {};

  if (block?.contentJson) {
    try {
      info = JSON.parse(block.contentJson);
    } catch {
      info = {};
    }
  }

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
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-gold-400 shrink-0 mt-0.5" />
                  <span>{info.address || "Plot 42, Ceramic & Design Avenue, Phase II, Ahmedabad 380015"}</span>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-gold-400 shrink-0 mt-0.5" />
                  <div>
                    <p>Showroom: {info.phone || "+91 79 4800 2490"}</p>
                    <p className="text-stone-400 text-xs mt-0.5">Trade / PACARD: {info.tradePhone || "+91 98250 11842"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-gold-400 shrink-0" />
                  <span>{info.email || "showroom@divyatraders.com"}</span>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-gold-400 shrink-0 mt-0.5" />
                  <span>{info.hours || "Monday – Saturday: 10:00 AM – 7:30 PM"}</span>
                </div>
              </div>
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
