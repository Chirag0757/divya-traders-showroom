"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Box,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Eye,
  Grid2X2,
  Maximize2,
  Minimize2,
  Sparkles,
  Square,
} from "lucide-react";
import type { Product } from "@/lib/types";
import { TileImage } from "@/components/TileImage";
import { useBranding } from "@/components/BrandingContext";

interface NotebookFlipbookProps {
  categoryName: string;
  flipbookLabel?: string;
  categoryDescription?: string;
  categoryCoverUrl?: string;
  products: Product[];
  onSelectProduct: (product: Product) => void;
}

type BookPageData =
  | {
      kind: "cover";
      pageNumber: number;
      title: string;
      subtitle: string;
      description: string;
      coverUrl: string;
      totalDesigns: number;
    }
  | {
      kind: "tiles";
      pageNumber: number;
      items: Product[];
    }
  | {
      kind: "back-cover";
      pageNumber: number;
      title: string;
      totalDesigns: number;
    };

export function NotebookFlipbook({
  categoryName,
  flipbookLabel,
  categoryDescription,
  categoryCoverUrl,
  products,
  onSelectProduct,
}: NotebookFlipbookProps) {
  const { logoUrl, companyName } = useBranding();
  const [tilesPerPage, setTilesPerPage] = useState<1 | 2>(2);
  const [spreadIdx, setSpreadIdx] = useState(0);
  const [flipState, setFlipState] = useState<{
    active: boolean;
    direction: "next" | "prev";
    fromSpread: number;
    toSpread: number;
  } | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const flipTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  // Build ordered notebook pages for the active category / filter
  const pages = useMemo<BookPageData[]>(() => {
    const list: BookPageData[] = [];
    list.push({
      kind: "cover",
      pageNumber: 1,
      title: categoryName,
      subtitle: "DIVYA TRADERS DIGITAL LOOKBOOK",
      description:
        categoryDescription ||
        "Curated architectural porcelain and ceramic surfaces engineered for timeless residential and commercial spaces.",
      coverUrl: categoryCoverUrl || products[0]?.primaryImageUrl || "/images/hero-marble-living.jpg",
      totalDesigns: products.length,
    });

    for (let i = 0; i < products.length; i += tilesPerPage) {
      list.push({
        kind: "tiles",
        pageNumber: list.length + 1,
        items: products.slice(i, i + tilesPerPage),
      });
    }

    // Ensure an even number of pages so every two-page spread has a clean closing page
    if (list.length % 2 !== 0) {
      list.push({
        kind: "back-cover",
        pageNumber: list.length + 1,
        title: categoryName,
        totalDesigns: products.length,
      });
    }
    return list;
  }, [categoryName, categoryDescription, categoryCoverUrl, products, tilesPerPage]);

  const totalSpreads = Math.max(1, Math.ceil(pages.length / 2));

  useEffect(() => {
    if (flipTimeoutRef.current) clearTimeout(flipTimeoutRef.current);
    setFlipState(null);
    setSpreadIdx(0);
  }, [categoryName, products.length, tilesPerPage]);

  useEffect(() => {
    return () => {
      if (flipTimeoutRef.current) clearTimeout(flipTimeoutRef.current);
    };
  }, []);

  const goToSpread = useCallback(
    (target: number) => {
      const clamped = Math.max(0, Math.min(totalSpreads - 1, target));
      if (clamped === spreadIdx || flipState?.active) return;

      const direction: "next" | "prev" = clamped > spreadIdx ? "next" : "prev";
      setFlipState({
        active: true,
        direction,
        fromSpread: spreadIdx,
        toSpread: clamped,
      });

      if (flipTimeoutRef.current) clearTimeout(flipTimeoutRef.current);
      flipTimeoutRef.current = setTimeout(() => {
        setSpreadIdx(clamped);
        setFlipState(null);
      }, 640);
    },
    [spreadIdx, totalSpreads, flipState?.active]
  );

  const goNext = useCallback(() => goToSpread(spreadIdx + 1), [goToSpread, spreadIdx]);
  const goPrev = useCallback(() => goToSpread(spreadIdx - 1), [goToSpread, spreadIdx]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "Escape" && isFullscreen) setIsFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goNext, goPrev, isFullscreen]);

  const getSpreadPages = (sIdx: number): [BookPageData | null, BookPageData | null] => {
    const left = pages[sIdx * 2] ?? null;
    const right = pages[sIdx * 2 + 1] ?? null;
    return [left, right];
  };

  // Determine static underlying left/right pages + optional 3D turning leaf
  const [baseLeft, baseRight, turningFront, turningBack, flipDir] = useMemo(() => {
    if (!flipState?.active) {
      const [l, r] = getSpreadPages(spreadIdx);
      return [l, r, null, null, null] as const;
    }

    const [fromL, fromR] = getSpreadPages(flipState.fromSpread);
    const [toL, toR] = getSpreadPages(flipState.toSpread);

    if (flipState.direction === "next") {
      // Left shows current left, Right shows destination right; turning leaf starts on right (fromR) and lands on left (toL)
      return [fromL, toR, fromR, toL, "next"] as const;
    }
    // Prev: Left shows destination left, Right shows current right; turning leaf starts on left (fromL) and lands on right (toR)
    return [toL, fromR, fromL, toR, "prev"] as const;
  }, [flipState, spreadIdx, pages]);

  const renderPageContent = (page: BookPageData | null, side: "left" | "right") => {
    if (!page) {
      return (
        <div className="h-full w-full flex items-center justify-center bg-[#FCFBF7] text-stone-400 text-xs">
          End of Catalog
        </div>
      );
    }

    if (page.kind === "cover") {
      return (
        <div className="relative h-full w-full bg-navy-950 text-white p-6 sm:p-8 flex flex-col justify-between overflow-hidden select-none">
          <img
            src={page.coverUrl}
            alt={page.title}
            className="absolute inset-0 w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/75 to-navy-950/55" />

          <div className="relative flex items-center justify-between gap-2">
            <div className="bg-white/95 px-3 py-1.5 rounded-md shadow-xs">
              {logoUrl ? (
                <img src={logoUrl} alt={companyName} className="h-6 w-auto" />
              ) : (
                <span className="text-xs font-bold text-navy-950">{companyName}</span>
              )}
            </div>
            <span className="px-2.5 py-1 rounded-full border border-gold-400/50 bg-gold-500/15 text-gold-400 text-[10px] font-bold uppercase tracking-widest">
              2026 Edition
            </span>
          </div>

          <div className="relative my-auto py-4 space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-gold-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              {page.subtitle}
            </p>
            <h3 className="font-display text-3xl sm:text-4xl font-semibold leading-tight text-white">
              {page.title}
            </h3>
            <p className="text-xs sm:text-sm text-stone-200/90 leading-relaxed line-clamp-4">
              {page.description}
            </p>
          </div>

          <div className="relative pt-4 border-t border-white/15 flex items-center justify-between text-xs">
            <div>
              <span className="text-gold-400 font-bold text-base">{page.totalDesigns}</span>{" "}
              <span className="text-stone-300">Curated Tile Designs</span>
            </div>
            <span className="text-stone-300 font-mono text-[11px]">
              Turn page →
            </span>
          </div>
        </div>
      );
    }

    if (page.kind === "back-cover") {
      return (
        <div className="h-full w-full bg-gradient-to-br from-navy-950 via-navy-900 to-navy-950 text-white p-8 flex flex-col items-center justify-center text-center select-none">
          <div className="bg-white/95 px-4 py-2 rounded-lg mb-5">
            {logoUrl ? (
              <img src={logoUrl} alt={companyName} className="h-8 w-auto" />
            ) : (
              <span className="font-display text-sm font-bold text-navy-950">{companyName}</span>
            )}
          </div>
          <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-gold-400">
            End of {page.title}
          </p>
          <h4 className="font-display text-2xl font-semibold mt-2">
            {page.totalDesigns} Architectural Surfaces Presented
          </h4>
          <p className="mt-3 text-xs text-stone-300 max-w-xs leading-relaxed">
            Request cut swatches or full-lot project pricing through our PACARD Trade &amp; Sample Desk.
          </p>
          <Link
            href="/contact"
            onClick={(e) => e.stopPropagation()}
            className="mt-6 px-5 py-2.5 rounded-lg bg-gold-500 text-navy-950 text-xs font-bold uppercase tracking-wider hover:bg-gold-400 transition-colors"
          >
            Request Physical Samples
          </Link>
        </div>
      );
    }

    // Tile catalog page
    const isSingleLarge = tilesPerPage === 1 || page.items.length === 1;

    return (
      <div className="h-full w-full bg-[#FCFBF7] p-4 sm:p-6 flex flex-col justify-between relative">
        {/* Page Header */}
        <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-stone-200/80 text-[10px] uppercase tracking-widest text-slate-500">
          <span className="font-bold text-navy-900 truncate">{categoryName}</span>
          <span className="font-mono text-gold-600 font-semibold">
            Page {String(page.pageNumber).padStart(2, "0")}
          </span>
        </div>

        {/* Tile Items */}
        <div
          className={`flex-1 grid gap-3.5 ${
            isSingleLarge ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2"
          }`}
        >
          {page.items.map((tile) => (
            <div
              key={tile.id}
              onClick={(e) => {
                e.stopPropagation();
                onSelectProduct(tile);
              }}
              className="group cursor-pointer bg-white rounded-xl border border-stone-200/90 overflow-hidden shadow-xs hover:shadow-md hover:border-gold-500/70 transition-all flex flex-col"
            >
              <div
                className={`relative overflow-hidden bg-stone-100 ${
                  isSingleLarge ? "h-56 sm:h-64" : "aspect-[4/3]"
                }`}
              >
                <TileImage
                  src={tile.primaryImageUrl}
                  alt={tile.name}
                  loading="lazy"
                  showBrandLogo
                  brandLogoSize="xs"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-2 left-2 z-20 px-2 py-0.5 rounded bg-navy-950/85 text-white text-[10px] font-mono tracking-wider">
                  {tile.productCode}
                </span>
                {tile.isOutOfStock ? (
                  <span className="absolute top-2 right-2 z-20 px-2 py-0.5 rounded bg-rose-600/95 text-white text-[9px] font-bold uppercase shadow-xs">
                    Out of Stock
                  </span>
                ) : (
                  tile.show360View && (
                    <span className="absolute top-2 right-2 z-20 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-gold-500 text-navy-950 text-[10px] font-bold uppercase">
                      <Box className="w-2.5 h-2.5" />
                      360°
                    </span>
                  )
                )}
              </div>

              <div className="p-3 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="font-display text-base sm:text-lg font-semibold text-navy-950 group-hover:text-gold-600 transition-colors leading-snug line-clamp-1">
                    {tile.name}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                    {tile.dimensions.split("/")[0].trim()} · {tile.finishes[0] || "Porcelain"}
                  </p>
                </div>

                <div className="mt-2 pt-2 border-t border-stone-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectProduct(tile);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-navy-900 hover:text-gold-600 uppercase tracking-wider"
                  >
                    <Eye className="w-3 h-3" />
                    Quick View
                  </button>
                  <Link
                    href={`/products/${tile.slug}`}
                    onClick={(e) => e.stopPropagation()}
                    className="text-[11px] font-semibold text-gold-600 hover:underline"
                  >
                    Full Specs →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Page Footer */}
        <div
          className={`pt-2.5 mt-2 border-t border-stone-200/70 flex items-center text-[10px] text-slate-400 ${
            side === "left" ? "justify-between" : "justify-between"
          }`}
        >
          <span>Divya Traders Catalog</span>
          <span>{side === "left" ? `← Prev` : `Next →`}</span>
        </div>
      </div>
    );
  };

  if (products.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-stone-200 p-14 text-center space-y-2">
        <BookOpen className="w-10 h-10 text-gold-500 mx-auto" />
        <h3 className="font-display text-2xl font-semibold text-navy-950">No Matching Tiles</h3>
        <p className="text-sm text-slate-500">
          Try clearing your search filter or choosing another tile category above.
        </p>
      </div>
    );
  }

  return (
    <div
      className={
        isFullscreen
          ? "fixed inset-0 z-50 bg-navy-950/95 backdrop-blur-md p-3 sm:p-6 flex flex-col justify-between overflow-y-auto"
          : "space-y-5"
      }
    >
      {/* Flipbook Top Toolbar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3 border ${
          isFullscreen
            ? "bg-navy-900/90 border-white/15 text-white"
            : "bg-white border-stone-200 text-navy-950 shadow-xs"
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gold-500/15 border border-gold-500/40 flex items-center justify-center text-gold-600">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            {flipbookLabel && (
              <p className="text-[11px] font-bold uppercase tracking-widest text-gold-600">
                {flipbookLabel}
              </p>
            )}
            <h3 className="font-display text-xl font-semibold leading-none mt-0.5">
              {categoryName}{" "}
              <span className={`text-xs font-sans font-normal ${isFullscreen ? "text-stone-300" : "text-slate-500"}`}>
                ({products.length} tiles · Spread {spreadIdx + 1} of {totalSpreads})
              </span>
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Density Switcher */}
          <div
            className={`inline-flex rounded-lg p-0.5 border ${
              isFullscreen ? "border-white/15 bg-navy-950" : "border-stone-200 bg-stone-100"
            }`}
          >
            <button
              type="button"
              onClick={() => setTilesPerPage(2)}
              title="2 tiles per page (4 per spread)"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                tilesPerPage === 2
                  ? "bg-navy-900 text-white shadow-xs"
                  : isFullscreen
                  ? "text-stone-300 hover:text-white"
                  : "text-slate-600 hover:text-navy-900"
              }`}
            >
              <Grid2X2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">4 / Spread</span>
            </button>
            <button
              type="button"
              onClick={() => setTilesPerPage(1)}
              title="1 large tile per page (2 per spread)"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                tilesPerPage === 1
                  ? "bg-navy-900 text-white shadow-xs"
                  : isFullscreen
                  ? "text-stone-300 hover:text-white"
                  : "text-slate-600 hover:text-navy-900"
              }`}
            >
              <Square className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Large View</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsFullscreen((f) => !f)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
              isFullscreen
                ? "border-white/20 text-white hover:bg-white/10"
                : "border-stone-200 text-navy-900 hover:border-gold-500"
            }`}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{isFullscreen ? "Exit Fullscreen" : "Fullscreen"}</span>
          </button>
        </div>
      </div>

      {/* Physical Notebook Frame */}
      <div
        className="relative mx-auto w-full max-w-6xl select-none"
        onTouchStart={(e) => {
          touchStartXRef.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartXRef.current == null) return;
          const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartXRef.current;
          touchStartXRef.current = null;
          if (dx < -45) goNext();
          if (dx > 45) goPrev();
        }}
      >
        {/* Hardcover Notebook Outer Shell */}
        <div className="relative rounded-2xl bg-gradient-to-b from-[#102542] to-[#08172C] p-2.5 sm:p-4 shadow-[0_28px_60px_-15px_rgba(8,26,51,0.45)] border border-gold-500/30">
          {/* Paper Stack Thickness Edges (Left & Right) */}
          <div className="relative flex rounded-xl overflow-visible bg-[#E7E2D6] p-[3px] shadow-inner">
            {/* Flipbook 3D Spread Container */}
            <div className="relative w-full grid grid-cols-1 md:grid-cols-2 min-h-[500px] sm:min-h-[540px] flipbook-perspective rounded-lg overflow-hidden bg-[#FCFBF7]">
              {/* Left Page */}
              <div
                onClick={spreadIdx > 0 ? goPrev : undefined}
                title={spreadIdx > 0 ? "Click page margin to flip backward" : undefined}
                className={`relative min-h-[460px] sm:min-h-[540px] border-b md:border-b-0 md:border-r border-stone-300/90 ${
                  spreadIdx > 0 ? "cursor-pointer" : ""
                }`}
              >
                {renderPageContent(baseLeft, "left")}
                {/* Inner Spine Shadow (Left side of crease) */}
                <div className="pointer-events-none hidden md:block absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-black/15 via-black/5 to-transparent" />
              </div>

              {/* Right Page */}
              <div
                onClick={spreadIdx < totalSpreads - 1 ? goNext : undefined}
                title={spreadIdx < totalSpreads - 1 ? "Click page margin to turn page" : undefined}
                className={`relative min-h-[460px] sm:min-h-[540px] ${
                  spreadIdx < totalSpreads - 1 ? "cursor-pointer" : ""
                }`}
              >
                {renderPageContent(baseRight, "right")}
                {/* Inner Spine Shadow (Right side of crease) */}
                <div className="pointer-events-none hidden md:block absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-black/15 via-black/5 to-transparent" />

                {/* Subtle Interactive Page Corner Curl Hint */}
                {spreadIdx < totalSpreads - 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      goNext();
                    }}
                    aria-label="Turn to next notebook page"
                    className="hidden md:flex absolute bottom-0 right-0 w-12 h-12 items-end justify-end p-1.5 bg-gradient-to-tl from-stone-300/90 via-stone-100 to-transparent hover:from-gold-400/70 transition-colors rounded-tl-2xl shadow-inner group"
                  >
                    <ChevronRight className="w-4 h-4 text-navy-900 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                )}
              </div>

              {/* Center Notebook Binding / Crease Highlight */}
              <div className="pointer-events-none hidden md:block absolute inset-y-0 left-1/2 -translate-x-1/2 w-[3px] bg-gradient-to-r from-black/25 via-stone-400/40 to-black/25 z-20" />

              {/* Animated 3D Turning Page Leaf (Desktop Two-Page Flip) */}
              {flipState?.active && flipDir && (
                <div
                  className={`hidden md:block absolute top-0 bottom-0 w-1/2 z-30 flipbook-preserve-3d pointer-events-none ${
                    flipDir === "next"
                      ? "right-0 animate-flip-next"
                      : "left-0 animate-flip-prev"
                  }`}
                >
                  {/* Front of Turning Leaf */}
                  <div className="absolute inset-0 flipbook-backface-hidden shadow-2xl overflow-hidden bg-[#FCFBF7]">
                    {renderPageContent(turningFront, flipDir === "next" ? "right" : "left")}
                    <div className="absolute inset-0 bg-gradient-to-r from-black/10 via-transparent to-black/5 pointer-events-none" />
                  </div>

                  {/* Back of Turning Leaf */}
                  <div
                    className="absolute inset-0 flipbook-backface-hidden shadow-2xl overflow-hidden bg-[#FCFBF7]"
                    style={{ transform: "rotateY(180deg)" }}
                  >
                    {renderPageContent(turningBack, flipDir === "next" ? "left" : "right")}
                    <div className="absolute inset-0 bg-gradient-to-l from-black/10 via-transparent to-black/5 pointer-events-none" />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Left/Right Floating Page Turn Arrows */}
          <button
            type="button"
            onClick={goPrev}
            disabled={spreadIdx === 0 || Boolean(flipState?.active)}
            aria-label="Previous notebook page"
            className="hidden lg:flex absolute -left-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white text-navy-950 shadow-xl border border-stone-200 items-center justify-center hover:bg-gold-500 hover:border-gold-500 transition-colors disabled:opacity-30 disabled:pointer-events-none z-40"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={goNext}
            disabled={spreadIdx >= totalSpreads - 1 || Boolean(flipState?.active)}
            aria-label="Next notebook page"
            className="hidden lg:flex absolute -right-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white text-navy-950 shadow-xl border border-stone-200 items-center justify-center hover:bg-gold-500 hover:border-gold-500 transition-colors disabled:opacity-30 disabled:pointer-events-none z-40"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Bottom Notebook Scrubber & Page Controls */}
      <div
        className={`rounded-xl px-4 py-3 border flex flex-col sm:flex-row items-center justify-between gap-4 ${
          isFullscreen
            ? "bg-navy-900/90 border-white/15 text-white"
            : "bg-white border-stone-200 text-navy-950 shadow-xs"
        }`}
      >
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => goToSpread(0)}
            disabled={spreadIdx === 0}
            className="btn-showroom p-2 rounded-lg border border-stone-200/80 hover:border-gold-500 disabled:opacity-35"
            title="First page"
          >
            <ChevronsLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={goPrev}
            disabled={spreadIdx === 0}
            className="btn-showroom btn-showroom-outline inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-stone-200/80 bg-white text-navy-900 text-xs font-semibold disabled:opacity-35"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Prev Page</span>
          </button>
        </div>

        {/* Interactive Page Slider */}
        <div className="flex-1 w-full max-w-md flex items-center gap-3">
          <span className="text-xs font-mono whitespace-nowrap">
            Pages {spreadIdx * 2 + 1}–{Math.min(pages.length, spreadIdx * 2 + 2)} / {pages.length}
          </span>
          <input
            type="range"
            min={0}
            max={totalSpreads - 1}
            value={spreadIdx}
            onChange={(e) => goToSpread(Number(e.target.value))}
            aria-label="Jump to catalog spread"
            className="w-full accent-gold-500 cursor-pointer"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={goNext}
            disabled={spreadIdx >= totalSpreads - 1}
            className="btn-showroom btn-showroom-navy inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-navy-900 text-white text-xs font-semibold hover:bg-navy-800 disabled:opacity-35"
          >
            <span>Next Page</span>
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => goToSpread(totalSpreads - 1)}
            disabled={spreadIdx >= totalSpreads - 1}
            className="btn-showroom p-2 rounded-lg border border-stone-200/80 hover:border-gold-500 disabled:opacity-35"
            title="Last page"
          >
            <ChevronsRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
