"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Compass } from "lucide-react";
import type { HeroBanner } from "@/lib/types";

interface HeroCarouselProps {
  banners: HeroBanner[];
}

export function HeroCarousel({ banners }: HeroCarouselProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || banners.length <= 1) return;
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % banners.length);
    }, 2800);
    return () => clearInterval(id);
  }, [paused, banners.length]);

  if (banners.length === 0) return null;

  const active = banners[index];

  return (
    <section
      className="relative h-[62vh] min-h-[420px] sm:h-[74vh] sm:min-h-[520px] max-h-[820px] w-full overflow-hidden bg-navy-950"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Smooth horizontal sliding track */}
      <div
        className="flex h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
        style={{ transform: `translate3d(-${index * 100}%, 0, 0)` }}
      >
        {banners.map((banner) => (
          <div key={banner.id} className="relative h-full w-full shrink-0 overflow-hidden">
            <img
              src={banner.imageUrl}
              alt={banner.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-navy-950/90 via-navy-950/55 to-navy-950/20" />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950/75 via-transparent to-transparent" />
          </div>
        ))}
      </div>

      {/* Content Overlay */}
      <div className="pointer-events-none absolute inset-0 z-10 flex items-center">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="pointer-events-auto max-w-2xl space-y-5 animate-fade-up" key={active.id}>
            <span className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-gold-500/20 border border-gold-400/45 text-gold-300 text-[10px] sm:text-xs font-bold uppercase tracking-[0.18em] sm:tracking-[0.2em]">
              <Compass className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              {active.subtitle}
            </span>
            <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-semibold text-white leading-[1.1] tracking-tight">
              {active.title}
            </h1>
            <p className="text-sm sm:text-lg text-stone-200 leading-relaxed max-w-xl line-clamp-3 sm:line-clamp-none">
              {active.description}
            </p>
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-4 pt-1 sm:pt-2">
              <Link
                href={active.primaryCtaLink || "/collections"}
                className="group btn-showroom btn-showroom-gold inline-flex items-center gap-1.5 sm:gap-2 px-4 py-2.5 sm:px-7 sm:py-3.5 rounded-lg font-semibold text-xs sm:text-sm uppercase tracking-wider shadow-lg shadow-gold-500/20"
              >
                <span>{active.primaryCtaText || "Explore Collections"}</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <Link
                href={active.secondaryCtaLink || "/about"}
                className="btn-showroom btn-showroom-hero-outline inline-flex items-center gap-1.5 sm:gap-2 px-4 py-2.5 sm:px-7 sm:py-3.5 rounded-lg font-semibold text-xs sm:text-sm uppercase tracking-wider"
              >
                <span>{active.secondaryCtaText || "Discover More"}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Manual Controls */}
      {banners.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => setIndex((prev) => (prev - 1 + banners.length) % banners.length)}
            aria-label="Previous banner"
            className="hidden sm:flex absolute left-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-navy-950/50 border border-white/20 text-white items-center justify-center hover:bg-gold-500 hover:text-navy-950 transition-all"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => setIndex((prev) => (prev + 1) % banners.length)}
            aria-label="Next banner"
            className="hidden sm:flex absolute right-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-navy-950/50 border border-white/20 text-white items-center justify-center hover:bg-gold-500 hover:text-navy-950 transition-all"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <div className="absolute bottom-7 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5">
            {banners.map((b, idx) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setIndex(idx)}
                aria-label={`Show slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === index ? "w-9 bg-gold-400" : "w-2.5 bg-white/40 hover:bg-white/70"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
