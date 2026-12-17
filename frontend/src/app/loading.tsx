import React from "react";

export default function Loading() {
  return (
    <div className="bg-stone-50 min-h-screen animate-pulse">
      <div className="bg-navy-950/90 h-56 sm:h-64 w-full border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex flex-col justify-center gap-4">
          <div className="h-3 w-32 rounded bg-white/15" />
          <div className="h-10 w-72 sm:w-96 rounded-lg bg-white/20" />
          <div className="h-4 w-full max-w-xl rounded bg-white/10" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs">
              <div className="aspect-[4/3] bg-stone-200" />
              <div className="p-5 space-y-3">
                <div className="h-3 w-24 rounded bg-stone-200" />
                <div className="h-6 w-48 rounded bg-stone-200" />
                <div className="h-4 w-full rounded bg-stone-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
