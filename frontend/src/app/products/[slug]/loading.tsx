import React from "react";

export default function ProductDetailLoading() {
  return (
    <div className="bg-stone-50 min-h-screen pb-20 animate-pulse">
      <div className="bg-white border-b border-stone-200 py-3.5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between">
          <div className="h-4 w-64 rounded bg-stone-200" />
          <div className="h-4 w-32 rounded bg-stone-200" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6 space-y-4">
            <div className="aspect-square rounded-2xl bg-stone-200 border border-stone-200" />
            <div className="flex gap-3">
              <div className="w-20 h-20 rounded-xl bg-stone-200" />
              <div className="w-20 h-20 rounded-xl bg-stone-200" />
            </div>
          </div>
          <div className="lg:col-span-6 space-y-5">
            <div className="h-4 w-32 rounded bg-stone-200" />
            <div className="h-10 w-3/4 rounded-lg bg-stone-200" />
            <div className="h-20 w-full rounded bg-stone-200" />
            <div className="grid grid-cols-2 gap-4">
              <div className="h-20 rounded-xl bg-white border border-stone-200" />
              <div className="h-20 rounded-xl bg-white border border-stone-200" />
            </div>
            <div className="flex gap-3 pt-2">
              <div className="h-12 w-44 rounded-xl bg-navy-900/20" />
              <div className="h-12 w-44 rounded-xl bg-gold-500/30" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
