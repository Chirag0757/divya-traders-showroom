"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mail, MapPin, Phone, FileDown, ShieldCheck } from "lucide-react";
import type { Category, SiteContentBlock, SurfaceApplication } from "@/lib/types";
import { useBranding } from "./BrandingContext";

interface FooterProps {
  categories?: Category[];
  surfaces?: SurfaceApplication[];
  contactBlock?: SiteContentBlock | null;
}

export function Footer({ categories = [], surfaces = [], contactBlock = null }: FooterProps) {
  const pathname = usePathname();
  const { logoUrl, companyName } = useBranding();
  if (pathname?.startsWith("/admin")) return null;

  let contactInfo: {
    address?: string;
    phone?: string;
    email?: string;
    partners?: { name: string; phone?: string }[];
  } = {};
  if (contactBlock?.contentJson) {
    try {
      contactInfo = JSON.parse(contactBlock.contentJson);
    } catch {
      contactInfo = {};
    }
  }
  const partners = Array.isArray(contactInfo.partners)
    ? contactInfo.partners.filter((p) => p && (p.name?.trim() || p.phone?.trim()))
    : [];
  const toTelHref = (value: string) => `tel:${value.replace(/[^+\d]/g, "")}`;

  return (
    <footer className="bg-[#f2ece3] text-slate-600 border-t border-[#e2d8c9]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Summary */}
          <div className="lg:col-span-2 space-y-4">
            <div className="inline-flex bg-white px-4 py-2.5 rounded-xl border border-stone-200 shadow-xs">
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt={companyName}
                  className="h-10 w-auto object-contain"
                />
              ) : (
                <span className="font-display text-base font-bold text-navy-950">{companyName}</span>
              )}
            </div>
            <p className="text-sm leading-relaxed text-slate-600 max-w-md">
              Divya Traders curates precision-rectified porcelain slabs, timber-look planks, outdoor stone pavers, and sculptural 3D wall tiles backed by strict lot traceability and PACARD project advisory.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/catalog"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gold-500 text-navy-950 font-semibold text-xs uppercase tracking-wider hover:bg-gold-400 transition-colors"
              >
                <FileDown className="w-4 h-4" />
                View Tile Catalog
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-stone-300 bg-white/80 text-navy-950 font-medium text-xs uppercase tracking-wider hover:border-gold-500 hover:text-gold-600 transition-colors"
              >
                Request Consultation
              </Link>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-gold-600 mb-4">
              Quick Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/" className="hover:text-navy-950 transition-colors">Home</Link></li>
              <li><Link href="/features" className="hover:text-navy-950 transition-colors">Tile Features</Link></li>
              <li><Link href="/surfaces" className="hover:text-navy-950 transition-colors">Surface Applications</Link></li>
              <li><Link href="/collections" className="hover:text-navy-950 transition-colors">All Collections</Link></li>
              <li><Link href="/services" className="hover:text-navy-950 transition-colors">PACARD Services</Link></li>
              <li><Link href="/about" className="hover:text-navy-950 transition-colors">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-navy-950 transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          {/* Collections & Surfaces */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-gold-600 mb-4">
              Collections &amp; Surfaces
            </h3>
            <ul className="space-y-2.5 text-sm">
              {categories.slice(0, 6).map((c) => (
                <li key={c.slug}>
                  <Link href={`/collections/${c.slug}`} className="hover:text-navy-950 transition-colors">
                    {c.name}
                  </Link>
                </li>
              ))}
              {surfaces.length > 0 && (
                <li className="pt-2 border-t border-stone-300/70">
                  {surfaces.map((s, idx) => (
                    <React.Fragment key={s.slug}>
                      {idx > 0 && " · "}
                      <Link href={`/surfaces/${s.slug}`} className="text-slate-500 hover:text-gold-600 text-xs uppercase tracking-wider">
                        {s.name}
                      </Link>
                    </React.Fragment>
                  ))}
                </li>
              )}
            </ul>
          </div>

          {/* Resources & Contact */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-gold-600 mb-4">
              Resources &amp; Showroom
            </h3>
            <ul className="space-y-2.5 text-sm mb-5">
              <li><Link href="/resources/warranty" className="hover:text-navy-950 transition-colors">Warranty Policy</Link></li>
              <li><Link href="/resources/installation-guide" className="hover:text-navy-950 transition-colors">Installation Guide</Link></li>
              <li><Link href="/catalog" className="hover:text-navy-950 transition-colors">Interactive Catalog</Link></li>
            </ul>
            <div className="space-y-2 text-xs text-slate-600">
              {contactInfo.address && (
                <p className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-gold-600 shrink-0 mt-0.5" />
                  <span>{contactInfo.address}</span>
                </p>
              )}
              {contactInfo.phone && (
                <p className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-gold-600 shrink-0" />
                  <span>{contactInfo.phone}</span>
                </p>
              )}
              {contactInfo.email && (
                <p className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-gold-600 shrink-0" />
                  <a href={`mailto:${contactInfo.email}`} className="hover:text-gold-600 transition-colors">
                    {contactInfo.email}
                  </a>
                </p>
              )}
              {partners.length > 0 && (
                <div className="pt-2.5 mt-2.5 border-t border-stone-300/70 space-y-1.5">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-gold-600">
                    Partners
                  </p>
                  {partners.map((p, idx) => (
                    <p key={`${p.name}-${idx}`} className="text-xs text-slate-600 leading-snug">
                      <span className="font-semibold text-navy-950">{p.name}</span>
                      {p.phone && (
                        <>
                          <br />
                          <a
                            href={toTelHref(p.phone)}
                            className="text-slate-500 hover:text-gold-600 transition-colors font-mono"
                          >
                            {p.phone}
                          </a>
                        </>
                      )}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-[#e2d8c9] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>&copy; {new Date().getFullYear()} Divya Traders. All architectural designs &amp; specifications reserved.</p>
          <p className="text-slate-500">
            Architectural Porcelain &amp; Digital Tile Showroom
          </p>
        </div>
      </div>
    </footer>
  );
}
