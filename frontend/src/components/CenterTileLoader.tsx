"use client";

import React from "react";

interface CenterTileLoaderProps {
  label?: string;
  compact?: boolean;
  lightText?: boolean;
}

export function CenterTileLoader({
  label = "Loading...",
  compact = false,
  lightText = false,
}: CenterTileLoaderProps) {
  if (compact) {
    return (
      <div className="flex items-center justify-center bg-transparent pointer-events-none select-none">
        <div className="relative w-9 h-9 flex items-center justify-center">
          <span className="absolute inset-0 rounded-full border-2 border-gold-500/30 border-t-gold-500 animate-spin" />
          <div className="grid grid-cols-2 gap-0.5 w-4 h-4 animate-pulse">
            <span className="rounded-[2px] bg-navy-900" />
            <span className="rounded-[2px] bg-gold-500" />
            <span className="rounded-[2px] bg-gold-500" />
            <span className="rounded-[2px] bg-navy-900" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-3 bg-transparent pointer-events-none select-none"
    >
      <div className="relative w-16 h-16 flex items-center justify-center">
        {/* Outer rotating gold ring */}
        <span className="dt-loader-ring-outer" />
        {/* Inner counter-rotating navy ring */}
        <span className="dt-loader-ring-inner" />
        {/* Interlocking 2x2 architectural tile diamond */}
        <div className="dt-loader-tiles">
          <span className="bg-navy-900" />
          <span className="bg-gold-500" />
          <span className="bg-gold-500" />
          <span className="bg-navy-900" />
        </div>
      </div>
      {label && (
        <span
          className={`text-[11px] font-bold uppercase tracking-[0.22em] px-3.5 py-1 rounded-full backdrop-blur-sm ${
            lightText
              ? "text-gold-400 bg-navy-950/75 border border-gold-400/25 shadow-md"
              : "text-navy-950 bg-white/90 border border-stone-200/80 shadow-md"
          }`}
        >
          {label}
        </span>
      )}
    </div>
  );
}
