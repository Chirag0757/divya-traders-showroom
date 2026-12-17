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
      className="relative h-[78vh] min-h-[540px] max-h-[820px] w-full overflow-hidden bg-navy-950"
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
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gold-500/20 border border-gold-400/40 text-gold-400 text-xs font-bold uppercase tracking-[0.2em]">
              <Compass className="w-3.5 h-3.5" />
              {active.subtitle}
            </span>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-white leading-[1.08] tracking-tight">
              {active.title}
            </h1>
            <p className="text-base sm:text-lg text-stone-200 leading-relaxed max-w-xl">
              {active.description}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href={active.primaryCtaLink || "/collections"}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-gold-500 text-navy-950 font-semibold text-sm uppercase tracking-wider hover:bg-gold-400 transition-all shadow-lg shadow-gold-500/20"
              >
                {active.primaryCtaText || "Explore Collections"}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href={active.secondaryCtaLink || "/about"}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg border border-white/40 text-white font-semibold text-sm uppercase tracking-wider hover:bg-white/10 backdrop-blur-sm transition-all"
              >
                {active.secondaryCtaText || "Discover More"}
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
