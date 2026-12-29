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
      <div
        role="status"
        aria-live="polite"
        className="inline-flex items-center gap-2.5 bg-white/95 border border-stone-200 rounded-xl px-3 py-2 shadow-sm pointer-events-none select-none"
      >
        <div className="dt-mosaic-grid w-8 h-8 !p-[3px] !gap-[2px] !rounded-md !shadow-none !border-stone-200/80">
          <span className="dt-mosaic-tile !rounded-[2px]" />
          <span className="dt-mosaic-tile !rounded-[2px]" />
          <span className="dt-mosaic-tile !rounded-[2px]" />
          <span className="dt-mosaic-tile !rounded-[2px]" />
        </div>
        {label && (
          <span className="text-[11px] font-semibold tracking-wide text-navy-900">
            {label}
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-3 px-6 py-5 rounded-2xl bg-white/95 backdrop-blur-sm border border-stone-200/90 shadow-[0_14px_36px_-12px_rgba(10,35,62,0.22)] pointer-events-none select-none"
    >
      {/* Compact 2×2 porcelain tile-laying mosaic */}
      <div className="dt-mosaic-grid w-11 h-11">
        <span className="dt-mosaic-tile" />
        <span className="dt-mosaic-tile" />
        <span className="dt-mosaic-tile" />
        <span className="dt-mosaic-tile" />
      </div>

      {/* Tasteful compact company logo */}
      <div className="h-7 overflow-hidden flex items-center justify-center">
        <img
          src="/images/divya-traders-logo.png"
          alt="Divya Traders"
          className="h-8 w-auto object-contain"
        />
      </div>

      {/* Subtle hairline progress bar */}
      <div className="w-24 h-[2px] rounded-full dt-loader-shimmer" />

      {label && (
        <span
          className={`text-[10px] font-semibold uppercase tracking-[0.18em] ${
            lightText ? "text-gold-600" : "text-slate-500"
          }`}
        >
          {label}
        </span>
      )}
    </div>
  );
}
