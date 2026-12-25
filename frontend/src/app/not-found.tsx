import React from "react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[65vh] bg-stone-50 flex items-center justify-center px-6 py-20">
      <div className="max-w-lg w-full bg-white rounded-2xl border border-stone-200 p-8 text-center shadow-sm space-y-4">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">404</p>
        <h1 className="font-display text-3xl font-semibold text-navy-950">
          Page Not Found
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          The page or tile design you requested could not be found in the Divya Traders showroom.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="px-5 py-2.5 rounded-lg bg-navy-900 text-white text-xs font-bold uppercase tracking-wider hover:bg-navy-800"
          >
            Return Home
          </Link>
          <Link
            href="/collections"
            className="px-5 py-2.5 rounded-lg border border-stone-300 text-navy-900 text-xs font-bold uppercase tracking-wider hover:border-gold-500"
          >
            Browse Collections
          </Link>
        </div>
      </div>
    </div>
  );
}
