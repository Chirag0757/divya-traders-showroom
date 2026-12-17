"use client";

import React, { useEffect, useState } from "react";
import { BookOpen, Eye, FileDown, X } from "lucide-react";
import type { CatalogDocument } from "@/lib/types";
import { fetchCatalogs } from "@/lib/api";
import { BackButton } from "@/components/BackButton";

export default function CatalogPage() {
  const [catalogs, setCatalogs] = useState<CatalogDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [previewDoc, setPreviewDoc] = useState<CatalogDocument | null>(null);

  useEffect(() => {
    fetchCatalogs()
      .then(setCatalogs)
      .catch(() => setCatalogs([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-stone-50 min-h-screen pb-20">
      <section className="bg-navy-950 text-white py-16 border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-5">
            <BackButton fallbackHref="/" variant="light" />
          </div>
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gold-400">
            <BookOpen className="w-4 h-4" />
            Digital Product Literature
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold mt-3">
            Product Catalogs &amp; Technical Dossiers
          </h1>
          <p className="mt-3 text-stone-300 max-w-2xl">
            View online or download up-to-date PDF catalogs generated directly from our live architectural tile inventory.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        {loading ? (
          <div className="text-center py-12 text-slate-500">Loading catalogs...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {catalogs.map((doc) => {
              const downloadUrl = `/api/catalogs/${doc.id}/download`;
              return (
                <div
                  key={doc.id}
                  className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs hover:shadow-xl transition-all flex flex-col"
                >
                  <div className="relative aspect-[16/10] bg-navy-900 overflow-hidden">
                    <img
                      src={doc.coverImageUrl || "/images/hero-marble-living.jpg"}
                      alt={doc.title}
                      className="w-full h-full object-cover opacity-85"
                    />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-navy-950/90 text-gold-400 text-[11px] font-bold uppercase tracking-wider">
                      {doc.edition}
                    </span>
                  </div>
                  <div className="p-6 flex-1 flex flex-col">
                    <span className="text-[11px] font-bold uppercase tracking-widest text-gold-600">
                      {doc.categoryTag}
                    </span>
                    <h2 className="font-display text-2xl font-semibold text-navy-950 mt-1">
                      {doc.title}
                    </h2>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed flex-1">
                      {doc.description}
                    </p>
                    <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-slate-500">
                      <span>{doc.pageCount} Pages</span>
                      <span>{doc.fileSizeLabel}</span>
                    </div>
                    <div className="mt-4 flex gap-2.5">
                      <button
                        type="button"
                        onClick={() => setPreviewDoc(doc)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-navy-900 text-navy-900 text-xs font-bold uppercase tracking-wider hover:bg-navy-900 hover:text-white transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                        View PDF
                      </button>
                      <a
                        href={downloadUrl}
                        download
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-gold-500 text-navy-950 text-xs font-bold uppercase tracking-wider hover:bg-gold-400 transition-colors"
                      >
                        <FileDown className="w-4 h-4" />
                        Download
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-navy-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl h-[86vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 bg-navy-900 text-white flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-widest text-gold-400">{previewDoc.edition}</p>
                <h3 className="font-display text-2xl font-semibold">{previewDoc.title}</h3>
              </div>
              <div className="flex items-center gap-3">
                <a
                  href={`/api/catalogs/${previewDoc.id}/download`}
                  download
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gold-500 text-navy-950 text-xs font-bold uppercase tracking-wider"
                >
                  <FileDown className="w-4 h-4" />
                  Download PDF
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  className="p-1.5 rounded-lg text-stone-300 hover:text-white hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <iframe
              src={`/api/catalogs/${previewDoc.id}/download`}
              title={previewDoc.title}
              className="flex-1 w-full bg-stone-100"
            />
          </div>
        </div>
      )}
    </div>
  );
}
