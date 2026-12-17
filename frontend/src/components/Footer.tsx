"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mail, MapPin, Phone, FileDown, ShieldCheck } from "lucide-react";
import type { Category, SiteContentBlock, SurfaceApplication } from "@/lib/types";

interface FooterProps {
  categories?: Category[];
  surfaces?: SurfaceApplication[];
  contactBlock?: SiteContentBlock | null;
}

export function Footer({ categories = [], surfaces = [], contactBlock = null }: FooterProps) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  let contactInfo: {
    address?: string;
    phone?: string;
    email?: string;
  } = {};
  if (contactBlock?.contentJson) {
    try {
      contactInfo = JSON.parse(contactBlock.contentJson);
    } catch {
      contactInfo = {};
    }
  }

  return (
    <footer className="bg-navy-950 text-stone-300 border-t border-navy-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Summary */}
          <div className="lg:col-span-2 space-y-4">
            <div className="inline-flex bg-white px-4 py-2.5 rounded-lg shadow-sm">
              <img
                src="/images/divya-traders-logo.png"
                alt="Divya Traders"
                className="h-10 w-auto object-contain"
              />
            </div>
            <p className="text-sm leading-relaxed text-stone-300/90 max-w-md">
              Divya Traders curates precision-rectified porcelain slabs, timber-look planks, outdoor stone pavers, and sculptural 3D wall tiles backed by strict lot traceability and PACARD project advisory.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/resources/catalog"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gold-500 text-navy-950 font-semibold text-xs uppercase tracking-wider hover:bg-gold-400 transition-colors"
              >
                <FileDown className="w-4 h-4" />
                Download Catalog
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-stone-600 text-stone-100 font-medium text-xs uppercase tracking-wider hover:border-gold-400 hover:text-gold-400 transition-colors"
              >
                Request Consultation
              </Link>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-gold-400 mb-4">
              Quick Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/" className="hover:text-white transition-colors">Home</Link></li>
              <li><Link href="/features" className="hover:text-white transition-colors">Tile Features</Link></li>
              <li><Link href="/surfaces" className="hover:text-white transition-colors">Surface Applications</Link></li>
              <li><Link href="/collections" className="hover:text-white transition-colors">All Collections</Link></li>
              <li><Link href="/services" className="hover:text-white transition-colors">PACARD Services</Link></li>
              <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          {/* Collections & Surfaces */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-gold-400 mb-4">
              Collections &amp; Surfaces
            </h3>
            <ul className="space-y-2.5 text-sm">
              {(categories.length > 0
                ? categories.slice(0, 6)
                : [
                    { name: "Marble-Look Tiles", slug: "marble-look-tiles" },
                    { name: "Wood-Look Tiles", slug: "wood-look-tiles" },
                    { name: "Stone-Look Tiles", slug: "stone-look-tiles" },
                    { name: "Concrete-Look Tiles", slug: "concrete-look-tiles" },
                  ]
              ).map((c) => (
                <li key={c.slug}>
                  <Link href={`/collections/${c.slug}`} className="hover:text-white transition-colors">
                    {c.name}
                  </Link>
                </li>
              ))}
              <li className="pt-2 border-t border-navy-800">
                {(surfaces.length > 0
                  ? surfaces.map((s) => ({ name: s.name, slug: s.slug }))
                  : [
                      { name: "Floor", slug: "floor" },
                      { name: "Wall", slug: "wall" },
                      { name: "Garden", slug: "garden" },
                      { name: "Terrace", slug: "terrace" },
                    ]
                ).map((s, idx) => (
                  <React.Fragment key={s.slug}>
                    {idx > 0 && " · "}
                    <Link href={`/surfaces/${s.slug}`} className="text-stone-400 hover:text-gold-400 text-xs uppercase tracking-wider">
                      {s.name}
                    </Link>
                  </React.Fragment>
                ))}
              </li>
            </ul>
          </div>

          {/* Resources & Contact */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-gold-400 mb-4">
              Resources &amp; Showroom
            </h3>
            <ul className="space-y-2.5 text-sm mb-5">
              <li><Link href="/resources/warranty" className="hover:text-white transition-colors">Warranty Policy</Link></li>
              <li><Link href="/resources/installation-guide" className="hover:text-white transition-colors">Installation Guide</Link></li>
              <li><Link href="/resources/catalog" className="hover:text-white transition-colors">Product Catalogs</Link></li>
            </ul>
            <div className="space-y-2 text-xs text-stone-400">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
                <span>{contactInfo.address || "Plot 42, Ceramic & Design Ave, Phase II, Ahmedabad 380015"}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-gold-400 shrink-0" />
                <span>{contactInfo.phone || "+91 79 4800 2490"}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-gold-400 shrink-0" />
                <span>{contactInfo.email || "showroom@divyatraders.com"}</span>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-navy-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-400">
          <p>&copy; {new Date().getFullYear()} Divya Traders. All architectural designs &amp; specifications reserved.</p>
          <Link href="/admin" className="inline-flex items-center gap-1.5 text-stone-400 hover:text-gold-400 transition-colors">
            <ShieldCheck className="w-3.5 h-3.5" />
            Showroom CMS &amp; Admin Portal
          </Link>
        </div>
      </div>
    </footer>
  );
}
