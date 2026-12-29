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
import { TileImage, buildHdImageUrl } from "@/components/TileImage";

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
      coverUrl: string;
      totalDesigns: number;
    }
  | {
      kind: "intro";
      pageNumber: number;
      title: string;
      description: string;
      totalDesigns: number;
    }
  | {
      kind: "fan-showcase";
      pageNumber: number;
      items: Product[];
    }
  | {
      kind: "advantage-locking";
      pageNumber: number;
      coverUrl: string;
    }
  | {
      kind: "varieties";
      pageNumber: number;
      title: string;
      coverUrl: string;
    }
  | {
      kind: "structure";
      pageNumber: number;
    }
  | {
      kind: "sizes-overview";
      pageNumber: number;
      items: Product[];
    }
  | {
      kind: "swatches";
      pageNumber: number;
      title: string;
      items: Product[];
    }
  | {
      kind: "product-scene";
      pageNumber: number;
      product: Product;
    }
  | {
      kind: "product-spec";
      pageNumber: number;
      product: Product;
    }
  | {
      kind: "technical-data";
      pageNumber: number;
    }
  | {
      kind: "installation";
      pageNumber: number;
    }
  | {
      kind: "packing-details";
      pageNumber: number;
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

/** Brand mark with signature crimson red accent square matching the Collection 2026 PDF */
function CollectionBrandMark({
  title,
  subtitle = "COLLECTION",
  light = false,
  size = "md",
}: {
  title: string;
  subtitle?: string;
  light?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const cleanTitle = (title || "DIVYA TRADERS").trim().toUpperCase();
  const titleSize =
    size === "lg"
      ? "text-2xl sm:text-3xl"
      : size === "sm"
      ? "text-xs sm:text-sm"
      : "text-base sm:text-lg";

  return (
    <div className="inline-flex flex-col items-start select-none">
      <div className="flex items-start gap-1">
        <span className="inline-block w-1.5 h-1.5 sm:w-2 sm:h-2 bg-[#D61F26] mt-1 shrink-0" />
        <span
          className={`font-sans font-extrabold tracking-tight leading-none ${titleSize} ${
            light ? "text-white" : "text-[#111111]"
          }`}
        >
          {cleanTitle}
        </span>
      </div>
      <span
        className={`text-[8px] sm:text-[9px] font-medium uppercase tracking-[0.38em] pl-3 mt-0.5 ${
          light ? "text-neutral-400" : "text-neutral-500"
        }`}
      >
        {subtitle}
      </span>
    </div>
  );
}

/** Architectural mini technical diagram SVGs matching the right-hand spec sheets in the PDF */
function SpecDiagram({
  type,
}: {
  type: "thickness" | "surface" | "bevel" | "fitting" | "interlock" | "underlayment";
}) {
  if (type === "thickness") {
    return (
      <svg viewBox="0 0 120 34" className="w-full h-7 text-neutral-700" fill="none">
        <rect x="6" y="10" width="96" height="5" fill="#4B4B4B" />
        <rect x="96" y="12" width="14" height="3" fill="#4B4B4B" />
        <polygon points="88,4 94,4 91,9" fill="#D61F26" />
        <polygon points="88,22 94,22 91,17" fill="#D61F26" />
        <line x1="6" y1="28" x2="112" y2="28" stroke="#E5E5E5" strokeWidth="1" />
      </svg>
    );
  }
  if (type === "surface") {
    return (
      <svg viewBox="0 0 120 36" className="w-full h-8" fill="none">
        <rect x="2" y="2" width="116" height="32" stroke="#D4D4D4" strokeWidth="1" fill="#FAFAFA" />
        <rect x="8" y="6" width="104" height="24" fill="#9E9E9E" />
        <path
          d="M12 14 C32 10, 48 20, 70 14 C88 9, 98 18, 108 14"
          stroke="#FFFFFF"
          strokeWidth="1.2"
          opacity="0.7"
        />
        <path
          d="M12 22 C30 26, 52 16, 74 22 C90 26, 100 18, 108 22"
          stroke="#FFFFFF"
          strokeWidth="1.2"
          opacity="0.6"
        />
      </svg>
    );
  }
  if (type === "bevel") {
    return (
      <svg viewBox="0 0 120 36" className="w-full h-8" fill="none">
        <rect x="2" y="2" width="116" height="32" stroke="#D4D4D4" strokeWidth="1" fill="#FAFAFA" />
        <path d="M12 10 H57 L60 14 L63 10 H108 V26 H12 Z" fill="#8C8C8C" />
        <line x1="60" y1="14" x2="60" y2="26" stroke="#FFFFFF" strokeWidth="1" />
      </svg>
    );
  }
  if (type === "fitting") {
    return (
      <svg viewBox="0 0 120 42" className="w-full h-9" fill="none">
        <rect x="2" y="2" width="116" height="38" stroke="#D4D4D4" strokeWidth="1" fill="#FFFFFF" />
        <line x1="2" y1="14" x2="118" y2="14" stroke="#D4D4D4" strokeWidth="1" />
        <line x1="2" y1="27" x2="118" y2="27" stroke="#D4D4D4" strokeWidth="1" />
        <line x1="38" y1="2" x2="38" y2="14" stroke="#D4D4D4" strokeWidth="1" />
        <line x1="82" y1="2" x2="82" y2="14" stroke="#D4D4D4" strokeWidth="1" />
        <line x1="58" y1="14" x2="58" y2="27" stroke="#D4D4D4" strokeWidth="1" />
        <line x1="28" y1="27" x2="28" y2="40" stroke="#D4D4D4" strokeWidth="1" />
        <line x1="90" y1="27" x2="90" y2="40" stroke="#D4D4D4" strokeWidth="1" />
      </svg>
    );
  }
  if (type === "interlock") {
    return (
      <svg viewBox="0 0 120 36" className="w-full h-8" fill="none">
        <rect x="2" y="2" width="116" height="32" fill="#F2F2F2" />
        <path d="M10 12 H54 V17 H64 V12 H108 V24 H64 V19 H54 V24 H10 Z" fill="#6B6B6B" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 36" className="w-full h-8" fill="none">
      <rect x="2" y="2" width="116" height="32" stroke="#E5E5E5" strokeWidth="1" fill="#FAFAFA" />
      <path d="M12 10 H92 L106 16 V22 H12 Z" fill="#9A9A9A" />
      <line x1="12" y1="25" x2="106" y2="25" stroke="#525252" strokeWidth="2" strokeDasharray="3 2" />
    </svg>
  );
}

/** Realistic interior room floor scene derived from the product's own HD image when no room photo exists */
function ProductRoomScene({ product }: { product: Product }) {
  const customScene = product.galleryImages?.[0]?.trim();
  if (customScene) {
    return (
      <TileImage
        src={customScene}
        alt={product.name}
        hdWidth={1000}
        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"
      />
    );
  }

  const hdUrl = buildHdImageUrl(product.primaryImageUrl, 900, 85) || product.primaryImageUrl;
  const isPlank = /wood|plank|oak|walnut|maple|acacia/i.test(
    `${product.categorySlug} ${product.name}`
  );
  const bgSize = isPlank ? "26% 14%" : "22% 22%";

  return (
    <div className="relative w-full h-full overflow-hidden bg-stone-200 select-none">
      {/* Sunlit architectural interior wall & minimalist sofa/credenza silhouette */}
      <div
        className="absolute inset-x-0 top-0 h-[44%]"
        style={{
          background:
            "linear-gradient(180deg, #ECE9E2 0%, #DFD9CE 72%, #CEC6B8 100%)",
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 80% 24%, rgba(255,252,242,0.92) 0%, rgba(255,252,242,0) 60%)",
          }}
        />
        {/* Architectural wall molding & baseboard */}
        <div className="absolute inset-x-10 top-6 bottom-8 border border-black/5 pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-3 bg-white/85 border-t border-stone-300/80 shadow-xs" />
      </div>

      {/* Perspective Tiled Floor */}
      <div
        className="absolute inset-x-[-35%] top-[42%] bottom-[-18%] overflow-hidden"
        style={{ perspective: "620px" }}
      >
        <div
          className="w-full h-full origin-top"
          style={{
            transform: "rotateX(58deg)",
            backgroundImage: `linear-gradient(to right, rgba(225,220,210,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(225,220,210,0.5) 1px, transparent 1px), url("${hdUrl}")`,
            backgroundSize: `${bgSize}, ${bgSize}, ${bgSize}`,
            backgroundRepeat: "repeat",
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(180deg, rgba(15,15,15,0.22) 0%, rgba(255,255,255,0.06) 45%, rgba(15,15,15,0.12) 100%)",
          }}
        />
      </div>
    </div>
  );
}

export function NotebookFlipbook({
  categoryName,
  flipbookLabel,
  categoryDescription,
  categoryCoverUrl,
  products,
  onSelectProduct,
}: NotebookFlipbookProps) {
  const [layoutMode, setLayoutMode] = useState<"editorial" | "grid">("editorial");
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

  const displayTitle = categoryName?.trim() || "DIVYA TRADERS";

  // Build ordered catalog pages matching the exact Collection 2026 PDF sequence & text
  const { pages, productSpreadMap } = useMemo(() => {
    const list: BookPageData[] = [];
    const prodSpreadLookup = new Map<number, number>();
    const heroImage =
      categoryCoverUrl || products[0]?.primaryImageUrl || "/images/hero-marble-living.jpg";

    // Spread 0 (Pages 1-2): Black Geometric Cover + Brand Philosophy Intro
    list.push({
      kind: "cover",
      pageNumber: 1,
      title: displayTitle,
      subtitle: flipbookLabel || "COLLECTION 2026",
      coverUrl: heroImage,
      totalDesigns: products.length,
    });

    list.push({
      kind: "intro",
      pageNumber: 2,
      title: displayTitle,
      description:
        categoryDescription ||
        "Our surfaces are designed to withstand stain and scratches while also being fire retardant, easy to clean and 100% waterproof. Additionally they are environment friendly as they can be easily recycled.",
      totalDesigns: products.length,
    });

    if (layoutMode === "editorial") {
      // Spread 1 (Pages 3-4): Fanned Callout Planks + Advantage & Locking System
      list.push({
        kind: "fan-showcase",
        pageNumber: list.length + 1,
        items: products.slice(0, 5),
      });

      list.push({
        kind: "advantage-locking",
        pageNumber: list.length + 1,
        coverUrl: heroImage,
      });

      // Spread 2 (Pages 5-6): Varieties of Colors + Product Structure (Layers 01-06)
      list.push({
        kind: "varieties",
        pageNumber: list.length + 1,
        title: displayTitle,
        coverUrl: heroImage,
      });

      list.push({
        kind: "structure",
        pageNumber: list.length + 1,
      });

      // Spread 3 (Pages 7-8): Product Sizes + Available Colors Swatch Stack
      list.push({
        kind: "sizes-overview",
        pageNumber: list.length + 1,
        items: products,
      });

      list.push({
        kind: "swatches",
        pageNumber: list.length + 1,
        title: displayTitle,
        items: products,
      });

      // Product Spreads (Pages 10-79 equivalent): 1 product per 2-page spread
      products.forEach((product) => {
        const spreadIndex = Math.floor(list.length / 2);
        prodSpreadLookup.set(product.id, spreadIndex);
        list.push({
          kind: "product-scene",
          pageNumber: list.length + 1,
          product,
        });
        list.push({
          kind: "product-spec",
          pageNumber: list.length + 1,
          product,
        });
      });

      // Closing Spreads (Pages 80-83): Technical Data + Installation + Packing Details + Back Cover
      list.push({
        kind: "technical-data",
        pageNumber: list.length + 1,
      });
      list.push({
        kind: "installation",
        pageNumber: list.length + 1,
      });
      list.push({
        kind: "packing-details",
        pageNumber: list.length + 1,
      });
      list.push({
        kind: "back-cover",
        pageNumber: list.length + 1,
        title: displayTitle,
        totalDesigns: products.length,
      });
    } else {
      for (let i = 0; i < products.length; i += 2) {
        list.push({
          kind: "tiles",
          pageNumber: list.length + 1,
          items: products.slice(i, i + 2),
        });
      }
      if (list.length % 2 !== 0) {
        list.push({
          kind: "back-cover",
          pageNumber: list.length + 1,
          title: displayTitle,
          totalDesigns: products.length,
        });
      }
    }

    return { pages: list, productSpreadMap: prodSpreadLookup };
  }, [displayTitle, flipbookLabel, categoryDescription, categoryCoverUrl, products, layoutMode]);

  const totalSpreads = Math.max(1, Math.ceil(pages.length / 2));

  useEffect(() => {
    if (flipTimeoutRef.current) clearTimeout(flipTimeoutRef.current);
    setFlipState(null);
    setSpreadIdx(0);
  }, [displayTitle, products.length, layoutMode]);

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

  const [baseLeft, baseRight, turningFront, turningBack, flipDir] = useMemo(() => {
    if (!flipState?.active) {
      const [l, r] = getSpreadPages(spreadIdx);
      return [l, r, null, null, null] as const;
    }

    const [fromL, fromR] = getSpreadPages(flipState.fromSpread);
    const [toL, toR] = getSpreadPages(flipState.toSpread);

    if (flipState.direction === "next") {
      return [fromL, toR, fromR, toL, "next"] as const;
    }
    return [toL, fromR, fromL, toR, "prev"] as const;
  }, [flipState, spreadIdx, pages]);

  const renderPageContent = (page: BookPageData | null, side: "left" | "right") => {
    if (!page) {
      return (
        <div className="h-full w-full flex items-center justify-center bg-white text-neutral-400 text-xs uppercase tracking-widest">
          End of Catalog
        </div>
      );
    }

    // PAGE 1: COVER
    if (page.kind === "cover") {
      return (
        <div className="relative h-full w-full bg-[#060606] text-white p-7 sm:p-10 flex flex-col justify-between overflow-hidden select-none">
          <svg
            viewBox="0 0 600 720"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            <polyline points="460,-20 110,360 460,740" fill="none" stroke="#383838" strokeWidth="1.5" />
            <polyline points="600,-20 250,360 600,740" fill="none" stroke="#383838" strokeWidth="1.5" />
          </svg>

          <div className="relative flex items-center justify-between">
            <div className="bg-white/95 px-2.5 py-1 rounded-xs">
              <img src="/images/divya-traders-logo.png" alt="Divya Traders" className="h-5 w-auto" />
            </div>
            <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-neutral-400">
              {page.totalDesigns} Designs
            </span>
          </div>

          <div className="relative mt-auto space-y-2.5 pb-2">
            <p className="text-[11px] sm:text-xs tracking-[0.28em] uppercase text-neutral-300 font-light">
              COLLECTION <span className="font-bold text-white">2026</span>
            </p>
            <CollectionBrandMark title={page.title} subtitle="SURFACES" light size="lg" />
            <div className="pt-3 flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] text-neutral-400">
              <span className="w-8 h-[1.5px] bg-[#D61F26]" />
              <span>Turn page to explore →</span>
            </div>
          </div>
        </div>
      );
    }

    // PAGE 2: BRAND PHILOSOPHY INTRO
    if (page.kind === "intro") {
      return (
        <div className="relative h-full w-full bg-white text-[#111111] p-7 sm:p-10 flex flex-col items-center justify-center text-center select-none">
          <div className="mb-10">
            <CollectionBrandMark title={page.title} subtitle="SURFACES" size="lg" />
          </div>
          <h4 className="font-sans text-sm sm:text-base font-bold uppercase tracking-[0.08em] text-[#111111] max-w-xs leading-snug">
            VERSATILE AND DURABLE SURFACE SOLUTIONS.
          </h4>
          <p className="mt-4 text-xs text-neutral-600 max-w-sm leading-relaxed">
            {page.description}
          </p>
          <div className="w-16 h-[1.5px] bg-[#D61F26] mt-7" />
          <div className="mt-10 pt-5 border-t border-neutral-200 w-full max-w-xs flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-neutral-500">
            <span>{page.totalDesigns} Curated Surfaces</span>
            <span className="text-[#111111] font-semibold">Page 02</span>
          </div>
        </div>
      );
    }

    // PAGE 3: FANNED PLANKS / SLABS WITH CALLOUT LINES
    if (page.kind === "fan-showcase") {
      const fanAngles = [-36, -18, 0, 18, 36];
      const callouts = [
        "100% Waterproof",
        "Real to Touch Texture",
        "Excellent Acoustic",
        "Scratch & Stain Resistant",
        "Fire Retardant",
      ];
      return (
        <div
          className="relative h-full w-full text-white p-5 sm:p-7 flex flex-col justify-between overflow-hidden select-none"
          style={{
            background: "radial-gradient(circle at 50% 35%, #555359 0%, #38363B 65%, #272529 100%)",
          }}
        >
          {/* Top Callout Badges */}
          <div className="grid grid-cols-5 gap-1.5 text-center z-10">
            {callouts.map((label) => (
              <div key={label} className="flex flex-col items-center gap-1">
                <div className="w-7 h-7 border border-white/75 flex items-center justify-center bg-black/25">
                  <span className="w-1.5 h-1.5 bg-[#D61F26]" />
                </div>
                <span className="text-[8px] leading-tight text-neutral-100">{label}</span>
              </div>
            ))}
          </div>

          {/* Fanned Product Strips */}
          <div className="relative flex-1 flex items-end justify-center my-2 overflow-hidden">
            {page.items.map((item, idx) => (
              <div
                key={item.id}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectProduct(item);
                }}
                style={{
                  transform: `rotate(${fanAngles[idx] ?? 0}deg)`,
                  transformOrigin: "bottom center",
                }}
                className="w-11 sm:w-14 h-44 sm:h-52 -mx-2 border border-white/25 shadow-xl overflow-hidden cursor-pointer hover:border-[#D61F26] transition-colors"
              >
                <TileImage
                  src={item.primaryImageUrl}
                  alt={item.name}
                  hdWidth={400}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>

          {/* Exact PDF Paragraph */}
          <div className="relative z-10 space-y-1.5 text-[9.5px] sm:text-[10px] text-neutral-200 leading-relaxed border-t border-white/15 pt-3">
            <p>
              Experience unmatched comfort and quietness as our 100% Waterproof Surface Collection is designed to reduce noise, creating a peaceful ambiance in your space. Along with that, it has many qualities like being waterproof, low maintenance, kid-friendly, family friendly, and quick to install.
            </p>
            <p className="font-semibold text-white">
              So, don&apos;t compromise on quality — choose our Collection 2026 for the best quality at the best price.
            </p>
          </div>
        </div>
      );
    }

    // PAGE 4: ADVANTAGE + LOCKING SYSTEM
    if (page.kind === "advantage-locking") {
      const advantages = [
        "Easy to Clean",
        "Real to touch texture",
        "Low Maintenance",
        "High Dimensional Stability",
        "100% waterproof",
        "No Termite No Bugs",
        "Fire Retardant",
        "Scratch & Stain Resistant",
        "Excellent Acoustic",
        "Easy Quick Installation",
      ];
      return (
        <div className="h-full w-full bg-white text-[#111111] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-extrabold uppercase tracking-[0.1em]">ADVANTAGE</h4>
            <p className="mt-1 text-[9.5px] text-neutral-600 leading-relaxed">
              Our 100% WATERPROOF surface collection combines strength, style, and comfort. Its rigid core makes it ultra-durable, fully waterproof, and resistant to scratches and stains.
            </p>
            <div className="mt-3 grid grid-cols-5 gap-2">
              {advantages.map((adv) => (
                <div key={adv} className="flex flex-col items-center text-center gap-1">
                  <div className="w-8 h-8 border border-[#111111] flex items-center justify-center">
                    <span className="w-1.5 h-1.5 bg-[#D61F26]" />
                  </div>
                  <span className="text-[7.5px] text-neutral-700 leading-tight">{adv}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-neutral-200">
            <h4 className="text-sm font-extrabold uppercase tracking-[0.1em]">LOCKING SYSTEM</h4>
            <p className="mt-1 text-[9.5px] text-neutral-600 leading-relaxed">
              Our precision locking &amp; calibrated edge system allows quick, secure, and seamless installation, ensuring a stable, gap-free, and moisture-resistant finish.
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-3">
              <div>
                <p className="text-[9px] font-extrabold uppercase">SURFACE</p>
                <p className="text-[7.5px] uppercase text-neutral-600 mb-1">EMBOSSED WITH DOUBLE COAT UV FINISH</p>
                <SpecDiagram type="surface" />
              </div>
              <div>
                <p className="text-[9px] font-extrabold uppercase">BEVEL</p>
                <p className="text-[7.5px] uppercase text-neutral-600 mb-1">FOUR SIDE MICRO BEVEL</p>
                <SpecDiagram type="bevel" />
              </div>
              <div>
                <p className="text-[9px] font-extrabold uppercase">INTERLOCK</p>
                <p className="text-[7.5px] uppercase text-neutral-600 mb-1">100% WATERPROOF UNICLIC LOCKING</p>
                <SpecDiagram type="interlock" />
              </div>
              <div>
                <p className="text-[9px] font-extrabold uppercase">UNDERLAYMENT</p>
                <p className="text-[7.5px] uppercase text-neutral-600 mb-1">IXPE FOR SILENCE AND COMFORT</p>
                <SpecDiagram type="underlayment" />
              </div>
            </div>
          </div>
        </div>
      );
    }

    // PAGE 5: VARIETIES OF COLORS
    if (page.kind === "varieties") {
      return (
        <div className="h-full w-full bg-white text-[#111111] p-7 sm:p-9 flex flex-col items-center justify-between text-center select-none">
          <div className="w-full flex items-center justify-between text-[10px] font-mono text-neutral-400">
            <span>COLLECTION 2026</span>
            <span>Page {String(page.pageNumber).padStart(2, "0")}</span>
          </div>

          <div className="relative my-auto py-8 px-6 border border-neutral-800 w-44 sm:w-52 flex flex-col items-center justify-center">
            <span className="absolute top-1 left-1 w-2 h-2 border-t border-l border-[#D61F26]" />
            <div className="bg-white px-4 py-3 -mx-14">
              <h4 className="font-sans text-2xl sm:text-3xl font-extrabold uppercase tracking-tight">
                VARIETIES
              </h4>
              <p className="text-sm font-light text-neutral-600 mt-1">of colors</p>
            </div>
          </div>

          <p className="text-[10px] sm:text-[11px] text-neutral-600 max-w-sm leading-relaxed">
            Rigid core surfaces blend the beauty of natural textures with the sturdiness of stone. We provide an array of 100% Waterproof Surface alternatives to make your space distinctive. Inspired by the true nature of earthy hues and textures, each of these is inventively manufactured for a variety of applications.
          </p>
        </div>
      );
    }

    // PAGE 6: PRODUCT STRUCTURE (01 - 06 LAYERS)
    if (page.kind === "structure") {
      const layers = [
        ["01", "UV Coating", "It is the topmost layer of our 100% Waterproof surfaces. A UV-cured coating provides added protection against fading or discolouration and delivers a stain-free finish."],
        ["02", "Wear Layer", "A clear protective layer applied on top of the design layer, made of durable material that resists scratches and wear from heavy foot traffic."],
        ["03", "Decorative Layer", "A high-definition printed layer applied over the core layer that captures natural stone, wood, or terrazzo realism."],
        ["04", "100% Waterproof Core", "The main structural core layer engineered for density, dimensional stability, and full waterproof performance."],
        ["05", "UNICLIC Locking Technology", "Precision interlocking profile makes installation fast and reliable without gaps across large architectural spans."],
        ["06", "Underlayment", "Contributes additional cushioning stability and sound insulation (IXPE / acoustic backing) beneath the core."],
      ];
      return (
        <div className="h-full w-full bg-white text-[#111111] p-5 sm:p-6 flex flex-col justify-between">
          <div className="text-center">
            <h4 className="text-base font-extrabold uppercase tracking-tight">PRODUCT</h4>
            <p className="text-sm font-light text-neutral-600 -mt-1">Structure</p>
          </div>

          <div className="my-2 space-y-2">
            {layers.map(([num, title, desc]) => (
              <div key={num} className="flex items-start gap-2.5 border-b border-neutral-100 pb-1.5">
                <span className="w-5 h-5 rounded-full bg-[#111111] text-white text-[9px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {num}
                </span>
                <div>
                  <p className="text-[10px] font-bold text-[#111111]">{title}</p>
                  <p className="text-[8.5px] text-neutral-600 leading-snug">{desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2 pt-1">
            {["UNICLIC", "UNIDROP", "PRO LOCK"].map((badge) => (
              <div key={badge} className="border border-neutral-300 bg-neutral-50 py-1.5 px-2 text-center">
                <p className="text-[9px] font-extrabold tracking-wider text-[#111111]">{badge}</p>
                <p className="text-[7px] uppercase tracking-widest text-neutral-500">PATENTED TECH</p>
              </div>
            ))}
          </div>
        </div>
      );
    }

    // PAGE 7: PRODUCT SIZES
    if (page.kind === "sizes-overview") {
      return (
        <div className="h-full w-full bg-white text-[#111111] p-5 sm:p-7 flex flex-col justify-between">
          <div className="text-center">
            <h4 className="text-sm font-extrabold uppercase tracking-wider">PRODUCT</h4>
            <p className="text-sm font-light uppercase tracking-wider text-neutral-600">SIZES</p>
          </div>

          <div className="flex-1 flex items-end justify-center gap-5 my-4 px-4">
            {[
              { label: "230x1524 MM", h: "h-60", w: "w-11" },
              { label: "230x1220 MM", h: "h-48", w: "w-11" },
              { label: "181x1220 MM", h: "h-48", w: "w-9" },
            ].map((item) => (
              <div
                key={item.label}
                className={`${item.w} ${item.h} border border-neutral-700 flex flex-col items-center justify-end pb-3 relative`}
              >
                <span
                  className="text-[10px] font-bold tracking-wider text-[#111111]"
                  style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
                >
                  {item.label}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between gap-4 pt-2 border-t border-neutral-200">
            <div className="w-16 h-16 rounded-full bg-[#D61F26] text-white flex flex-col items-center justify-center shrink-0 shadow-sm">
              <span className="text-base font-extrabold leading-none">5 TO 8</span>
              <span className="text-[6.5px] uppercase tracking-[0.2em] mt-0.5">THICKNESS</span>
            </div>
            <div className="flex-1 space-y-1.5">
              <SpecDiagram type="thickness" />
              <div className="flex justify-between text-[8px] text-neutral-600 uppercase">
                <span>Minimum Thickness (5 mm)</span>
                <span>Maximum Thickness (8–10 mm)</span>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // PAGE 8/9: AVAILABLE COLORS SWATCH INDEX
    if (page.kind === "swatches") {
      const shownSwatches = page.items.slice(0, 14);
      return (
        <div className="h-full w-full bg-white p-5 sm:p-7 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2 mb-3">
            <div>
              <p className="text-sm sm:text-base font-extrabold uppercase tracking-tight leading-none text-[#111111]">
                AVAILABLE
              </p>
              <p className="text-sm sm:text-base font-light uppercase tracking-tight leading-none text-neutral-600 mt-0.5">
                COLORS
              </p>
            </div>
            <CollectionBrandMark title={page.title} size="sm" />
          </div>

          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-1.5 content-start overflow-y-auto pr-0.5">
            {shownSwatches.map((tile) => {
              const targetSpread = productSpreadMap.get(tile.id);
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (targetSpread !== undefined) {
                      goToSpread(targetSpread);
                    } else {
                      onSelectProduct(tile);
                    }
                  }}
                  title={`Jump to ${tile.name}`}
                  className="group relative h-11 sm:h-12 w-full overflow-hidden border border-neutral-200 hover:border-[#D61F26] transition-all text-center"
                >
                  <img
                    src={buildHdImageUrl(tile.primaryImageUrl, 480, 82)}
                    alt={tile.name}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/35 group-hover:bg-black/50 transition-colors" />
                  <span className="relative z-10 px-2 text-[10px] font-bold uppercase tracking-[0.14em] text-white drop-shadow-xs line-clamp-1">
                    {tile.name}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="pt-2.5 mt-2 border-t border-neutral-200 flex items-center justify-between text-[10px] uppercase tracking-widest text-neutral-400">
            <span>Click any strip to jump to product sheet</span>
            <span className="font-mono text-neutral-600">
              Page {String(page.pageNumber).padStart(2, "0")}
            </span>
          </div>
        </div>
      );
    }

    // PRODUCT SCENE PAGE (Left page of product spread — Full-bleed Room Scene + Vertical White Name)
    if (page.kind === "product-scene") {
      const tile = page.product;
      return (
        <div
          onClick={(e) => {
            e.stopPropagation();
            onSelectProduct(tile);
          }}
          className="group relative h-full w-full bg-[#111111] overflow-hidden cursor-pointer select-none"
        >
          <ProductRoomScene product={tile} />
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/5 to-black/15 pointer-events-none" />

          {/* Signature Vertical White Product Name anchored on bottom-left */}
          <div className="absolute bottom-5 left-3.5 z-20 flex items-end gap-2">
            <span
              className="text-white font-sans font-bold uppercase tracking-[0.18em] text-sm sm:text-base drop-shadow-md"
              style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
            >
              {tile.name}
            </span>
          </div>

          <div className="absolute top-3.5 right-3.5 z-20 flex items-center gap-1.5">
            <span className="px-2 py-0.5 bg-black/80 text-white text-[10px] font-mono tracking-wider border border-white/15">
              {tile.productCode}
            </span>
            {tile.show360View && (
              <Link
                href={`/products/${tile.slug}/360`}
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#D61F26] text-white text-[10px] font-bold uppercase tracking-wider hover:bg-red-700 transition-colors"
              >
                <Box className="w-2.5 h-2.5" />
                360°
              </Link>
            )}
          </div>

          <div className="absolute bottom-3.5 right-3.5 z-20 flex items-center gap-2 text-[10px] uppercase tracking-widest text-white/85">
            <span className="px-2 py-1 bg-black/65 backdrop-blur-xs border border-white/15 inline-flex items-center gap-1 group-hover:bg-[#D61F26] group-hover:border-[#D61F26] transition-colors">
              <Eye className="w-3 h-3" />
              Inspect
            </span>
            <span className="font-mono">{String(page.pageNumber).padStart(2, "0")}</span>
          </div>
        </div>
      );
    }

    // PRODUCT SPEC SHEET PAGE (Right page of product spread — Exact Page 11/13/78 Layout + Exact PDF Copy)
    if (page.kind === "product-spec") {
      const tile = page.product;
      const sizeItems = (tile.dimensions || "181X1220 MM")
        .split("/")
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean)
        .slice(0, 3);
      const primaryFinish = tile.finishes?.[0] || "EMBOSSED WITH DOUBLE COAT UV FINISH";

      return (
        <div className="h-full w-full bg-white p-4 sm:p-6 flex flex-col justify-between text-[#111111]">
          <div className="flex items-center justify-between gap-2 pb-2">
            <span className="text-[9px] font-mono uppercase tracking-[0.22em] text-neutral-400">
              Page {String(page.pageNumber).padStart(2, "0")} · {tile.productCode}
            </span>
            <CollectionBrandMark title={tile.categoryName || displayTitle} size="sm" />
          </div>

          <div className="flex-1 grid grid-cols-12 gap-3 sm:gap-4 min-h-0">
            {/* Column 1: Tall Vertical Slab Swatch with PRO DETAILING */}
            <div
              onClick={(e) => {
                e.stopPropagation();
                onSelectProduct(tile);
              }}
              className="col-span-4 relative bg-neutral-100 border border-neutral-200 overflow-hidden cursor-pointer group"
            >
              <TileImage
                src={tile.primaryImageUrl}
                alt={tile.name}
                hdWidth={900}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/25 pointer-events-none" />
              <div className="absolute top-2.5 left-2.5 z-10 text-white">
                <span className="block w-2 h-2 bg-white mb-1" />
                <p className="text-[8px] sm:text-[9px] font-bold uppercase tracking-wider leading-tight">
                  PRO
                  <br />
                  DETAILING
                </p>
              </div>
              {tile.isOutOfStock && (
                <span className="absolute bottom-2 left-2 z-10 px-1.5 py-0.5 bg-[#D61F26] text-white text-[8px] font-bold uppercase tracking-wider">
                  Out of Stock
                </span>
              )}
            </div>

            {/* Column 2: SIZES + Proportional Rectangles */}
            <div className="col-span-3 flex flex-col justify-between py-1">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-[#111111] border-b border-neutral-800 pb-0.5 inline-block">
                  SIZES
                </p>
                <div className="mt-2 space-y-1">
                  {sizeItems.map((sz, idx) => (
                    <React.Fragment key={sz + idx}>
                      <p className="text-[9px] sm:text-[10px] font-semibold text-neutral-800 leading-tight break-words">
                        {sz}
                      </p>
                      {idx < sizeItems.length - 1 && (
                        <span className="block w-1 h-1 rounded-full bg-neutral-700" />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              <div className="flex items-end gap-1.5 pt-3 h-32 sm:h-40">
                <div className="flex-1 h-full border border-neutral-700 bg-white" />
                <div className="flex-1 h-[82%] border border-neutral-700 bg-white" />
                <div className="flex-1 h-[75%] border border-neutral-700 bg-white" />
              </div>
            </div>

            {/* Column 3: Product Name + 2x3 PDF Spec Grid + 5 Staggered Strips */}
            <div className="col-span-5 flex flex-col justify-between min-w-0">
              <div>
                <h3 className="font-sans text-sm sm:text-base font-extrabold uppercase tracking-tight text-[#111111] border-b-2 border-[#111111] pb-1 truncate">
                  {tile.name}
                </h3>

                <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-3 gap-x-2 gap-y-2.5">
                  <div>
                    <p className="text-[8px] font-bold uppercase tracking-wider border-b border-neutral-700 pb-0.5 text-[#111111]">
                      THICKNESS
                    </p>
                    <SpecDiagram type="thickness" />
                    <p className="text-[7px] uppercase text-neutral-600 leading-tight mt-0.5">
                      THICKNESS : <strong className="text-[#111111]">{tile.thickness}</strong>
                    </p>
                  </div>

                  <div>
                    <p className="text-[8px] font-bold uppercase tracking-wider border-b border-neutral-700 pb-0.5 text-[#111111]">
                      SURFACE
                    </p>
                    <p className="text-[7px] uppercase text-neutral-600 leading-tight mt-1 line-clamp-2 min-h-[18px]">
                      {primaryFinish} · DOUBLE COAT UV
                    </p>
                    <SpecDiagram type="surface" />
                  </div>

                  <div>
                    <p className="text-[8px] font-bold uppercase tracking-wider border-b border-neutral-700 pb-0.5 text-[#111111]">
                      BEVEL
                    </p>
                    <p className="text-[7px] uppercase text-neutral-600 leading-tight mt-1 min-h-[18px]">
                      FOUR SIDE MICRO BEVEL
                    </p>
                    <SpecDiagram type="bevel" />
                  </div>

                  <div>
                    <p className="text-[8px] font-bold uppercase tracking-wider border-b border-neutral-700 pb-0.5 text-[#111111]">
                      FITTING
                    </p>
                    <p className="text-[7px] uppercase text-neutral-600 leading-tight mt-1 truncate">
                      STRAIGHT RANDOM · {tile.applications[0] || "FLOOR"}
                    </p>
                    <SpecDiagram type="fitting" />
                  </div>

                  <div>
                    <p className="text-[8px] font-bold uppercase tracking-wider border-b border-neutral-700 pb-0.5 text-[#111111]">
                      INTERLOCK
                    </p>
                    <p className="text-[7px] uppercase text-neutral-600 leading-tight mt-1 truncate">
                      100% WATERPROOF LOCK
                    </p>
                    <SpecDiagram type="interlock" />
                  </div>

                  <div>
                    <p className="text-[8px] font-bold uppercase tracking-wider border-b border-neutral-700 pb-0.5 text-[#111111]">
                      UNDERLAYMENT
                    </p>
                    <p className="text-[7px] uppercase text-neutral-600 leading-tight mt-1 truncate">
                      {tile.cartonCoverage}
                    </p>
                    <SpecDiagram type="underlayment" />
                  </div>
                </div>
              </div>

              <div className="mt-2.5 space-y-1">
                {[0, 1, 2, 3, 4].map((row) => (
                  <div
                    key={row}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectProduct(tile);
                    }}
                    className={`h-4 sm:h-[18px] overflow-hidden border border-neutral-200 cursor-pointer ${
                      row % 2 === 0 ? "mr-5 ml-0" : "ml-5 mr-0"
                    }`}
                  >
                    <img
                      src={buildHdImageUrl(tile.primaryImageUrl, 480, 80)}
                      alt={`${tile.name} strip ${row + 1}`}
                      className="w-full h-full object-cover"
                      style={{
                        objectPosition: `${(row * 23) % 100}% ${(row * 37) % 100}%`,
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-2 mt-2 border-t border-neutral-200 flex items-center justify-between text-[10px]">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectProduct(tile);
              }}
              className="inline-flex items-center gap-1 font-bold uppercase tracking-wider text-[#111111] hover:text-[#D61F26] transition-colors"
            >
              <Eye className="w-3 h-3" />
              Quick Spec &amp; 2×2 View
            </button>
            <Link
              href={`/products/${tile.slug}`}
              onClick={(e) => e.stopPropagation()}
              className="font-bold uppercase tracking-wider text-[#D61F26] hover:underline"
            >
              Full Product Page →
            </Link>
          </div>
        </div>
      );
    }

    // PAGE 80: TECHNICAL DATA TABLE
    if (page.kind === "technical-data") {
      const rows = [
        ["Dimensional Stability", "ISO 23999", "< 0.10 mm", "PASS"],
        ["Curling", "ISO 23999", "< 1 mm", "PASS"],
        ["Micro scratch resistant", "EN 16094", "> 25000 Cycle (4N Load), < A2", "PASS"],
        ["Residual Indentation", "ACTME 1914", "< 0.10 mm", "PASS"],
        ["Shore D hardness", "ASTM D 2240", "> 15 to < 70 HD", "PASS"],
        ["Scratch Resistance", "—", "> 6 N", "PASS"],
        ["Abrasion Resistance", "EN 13329", "AC4 (> 4000 cycle)", "PASS"],
        ["Pill strength", "EN 24345", "> 50 N / 50 mm", "PASS"],
        ["Locking Strength", "ISO 24334", "> 250 N / 100 mm", "PASS"],
        ["Density", "ASTM D 792", "1.95 TO 2.05 g/cm³", "PASS"],
        ["Dimensional Variation", "EN 13329:2016", "Long/Short side < 0.9mm", "PASS"],
        ["Large Ball Impact test", "EN 438", "1600 mm Height (320 gm load)", "PASS"],
      ];
      return (
        <div className="h-full w-full bg-white p-4 sm:p-6 flex flex-col justify-between text-[#111111]">
          <div className="text-center mb-2">
            <h4 className="text-sm font-extrabold uppercase tracking-[0.15em]">TECHNICAL</h4>
            <p className="text-xs font-light uppercase tracking-[0.18em] text-neutral-600">DATA</p>
          </div>

          <div className="flex-1 border border-neutral-300 overflow-y-auto">
            <table className="w-full text-left border-collapse text-[8.5px] sm:text-[9px]">
              <thead>
                <tr className="bg-[#7A7A7A] text-white uppercase tracking-wider">
                  <th className="py-1.5 px-2 font-semibold">Parameter</th>
                  <th className="py-1.5 px-1.5 font-semibold">Test Standard</th>
                  <th className="py-1.5 px-1.5 font-semibold">Specification / Criteria</th>
                  <th className="py-1.5 px-2 font-semibold text-right">Result</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([param, std, spec, res], idx) => (
                  <tr
                    key={param}
                    className={idx % 2 === 0 ? "bg-white border-b border-neutral-200" : "bg-neutral-50 border-b border-neutral-200"}
                  >
                    <td className="py-1.5 px-2 font-medium text-[#111111]">{param}</td>
                    <td className="py-1.5 px-1.5 font-mono text-neutral-600">{std}</td>
                    <td className="py-1.5 px-1.5 text-neutral-700">{spec}</td>
                    <td className="py-1.5 px-2 text-right font-bold text-[#111111]">{res}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pt-2 mt-2 flex items-center justify-between text-[9px] text-neutral-500 uppercase tracking-widest">
            <span>Divya Traders Quality Lab</span>
            <span>Page {String(page.pageNumber).padStart(2, "0")}</span>
          </div>
        </div>
      );
    }

    // PAGE 81: INSTALLATION GUIDE
    if (page.kind === "installation") {
      const steps = [
        "Start at a corner, tongue side facing wall, with spacers for an 8–12 mm expansion gap.",
        "Assemble the second row on the subfloor, tilt and push to attach to the first row, then click into place (Angle 15°–20°).",
        "Insert the second plank's end tongue into the first plank's end groove at an angle, then click into place.",
        "Begin the next row with the last cut-off piece from the previous row.",
        "For the last plank of a row, measure, mark, score, and snap off the required length, then insert.",
        "For heating vents or pipes, cut the plank to length, measure and mark areas to cut out, allowing for expansion.",
        "Maintain staggered joints across successive rows for structural stability and natural appearance.",
        "Trim door frames by placing a plank upside down next to the frame and cutting to the necessary height.",
      ];
      return (
        <div className="h-full w-full bg-white p-5 sm:p-6 flex flex-col justify-between text-[#111111]">
          <div className="text-center">
            <h4 className="text-sm font-extrabold uppercase tracking-[0.15em]">INSTALLATION</h4>
            <p className="mt-1 text-[8.5px] text-neutral-600 leading-snug">
              Installation is fast and easy thanks to our precision click &amp; calibrated edge system, ensuring clean seams with zero unwanted gaps.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 my-2 flex-1 content-center">
            {steps.map((text, idx) => (
              <div key={idx} className="border border-neutral-200 p-2 bg-neutral-50/60 flex gap-2 items-start">
                <span className="w-5 h-5 bg-[#111111] text-white text-[9px] font-bold flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <p className="text-[8px] text-neutral-700 leading-snug">{text}</p>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-neutral-200 flex items-center justify-between text-[9px] text-neutral-500 uppercase tracking-widest">
            <span>Installation Guide</span>
            <span>Page {String(page.pageNumber).padStart(2, "0")}</span>
          </div>
        </div>
      );
    }

    // PAGE 82: PACKING DETAILS
    if (page.kind === "packing-details") {
      return (
        <div className="h-full w-full bg-white p-5 sm:p-6 flex flex-col justify-between text-[#111111]">
          <div className="text-center">
            <h4 className="text-sm font-extrabold uppercase tracking-[0.12em]">PACKING</h4>
            <p className="text-sm font-light uppercase tracking-[0.12em] text-neutral-600">DETAILS</p>
          </div>

          <div>
            <p className="text-[9px] font-bold text-center mb-1.5">Packing Details - 181x1220 MM</p>
            <table className="w-full text-center border-collapse border border-neutral-400 text-[8.5px]">
              <thead>
                <tr className="bg-[#7A7A7A] text-white uppercase">
                  <th className="py-1 px-1 border border-neutral-400">Thickness</th>
                  <th className="py-1 px-1 border border-neutral-400">PCS/Box</th>
                  <th className="py-1 px-1 border border-neutral-400">SQM/Box</th>
                  <th className="py-1 px-1 border border-neutral-400">Pallet Box</th>
                  <th className="py-1 px-1 border border-neutral-400">SQM/Pallet</th>
                  <th className="py-1 px-1 border border-neutral-400">WT Gross</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["4+1", "10", "2.21", "75", "166", "1380"],
                  ["5+1.5", "08", "1.77", "75", "133", "1373"],
                  ["6+1.5", "07", "1.55", "75", "116", "1444"],
                ].map((r) => (
                  <tr key={r[0]} className="border-b border-neutral-300">
                    {r.map((cell, i) => (
                      <td key={i} className="py-1.5 px-1 border border-neutral-300 font-medium">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-1.5 text-[8px] font-bold text-neutral-700">
              **For Other Sizes And Thicknesses Please Contact Us.
            </p>
          </div>

          {/* Minimalist Pallet & Shipping Container Architectural Graphic */}
          <div className="my-2 p-4 bg-neutral-50 border border-neutral-200 flex items-center justify-around">
            <div className="text-center space-y-1">
              <div className="w-16 h-12 mx-auto border-2 border-[#111111] grid grid-cols-4 grid-rows-3 gap-px p-0.5 bg-neutral-200">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} className="bg-white" />
                ))}
              </div>
              <p className="text-[8px] font-bold uppercase tracking-wider">Export Palletized</p>
            </div>
            <div className="text-center space-y-1">
              <div className="w-24 h-12 mx-auto border-2 border-[#111111] bg-[#2D2D2D] flex items-center justify-center gap-1 px-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="w-3.5 h-8 bg-white/90 border border-neutral-400" />
                ))}
              </div>
              <p className="text-[8px] font-bold uppercase tracking-wider">20ft / 40ft Container</p>
            </div>
          </div>

          <p className="text-[8.5px] text-neutral-600 text-center leading-relaxed">
            Discover unmatched uniqueness and exclusivity with us as we never compromise on quality, whether product or packaging.
          </p>
        </div>
      );
    }

    // PAGE 83: BACK COVER
    if (page.kind === "back-cover") {
      return (
        <div className="relative h-full w-full bg-[#060606] text-white p-8 flex flex-col items-center justify-center text-center overflow-hidden select-none">
          <svg viewBox="0 0 600 720" className="absolute inset-0 w-full h-full pointer-events-none opacity-35" fill="none">
            <g stroke="#444444" strokeWidth="1.2">
              <polygon points="0,30 90,120 120,90 30,0" />
              <polygon points="30,90 120,180 150,150 60,60" />
              <polygon points="60,150 150,240 180,210 90,120" />
              <rect x="460" y="420" width="38" height="300" />
              <rect x="498" y="340" width="38" height="380" />
              <rect x="536" y="470" width="38" height="250" />
            </g>
          </svg>

          <div className="relative z-10 flex flex-col items-center">
            <div className="bg-white/95 px-4 py-2 rounded-xs mb-6">
              <img src="/images/divya-traders-logo.png" alt="Divya Traders" className="h-7 w-auto" />
            </div>
            <CollectionBrandMark title={page.title} subtitle="COLLECTION 2026" light size="md" />
            <p className="mt-5 text-xs text-neutral-300 max-w-xs leading-relaxed">
              {page.totalDesigns} Architectural Surfaces Presented. Request cut swatches or full-lot project pricing from our trade desk.
            </p>
            <Link
              href="/contact"
              onClick={(e) => e.stopPropagation()}
              className="mt-6 px-5 py-2.5 bg-[#D61F26] text-white text-xs font-bold uppercase tracking-[0.18em] hover:bg-red-700 transition-colors"
            >
              Request Physical Samples
            </Link>
          </div>
        </div>
      );
    }

    // COMPACT 4 / SPREAD MODE
    return (
      <div className="h-full w-full bg-white p-4 sm:p-6 flex flex-col justify-between relative">
        <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-neutral-200 text-[10px] uppercase tracking-widest text-neutral-500">
          <span className="font-bold text-[#111111] truncate flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-[#D61F26]" />
            {displayTitle}
          </span>
          <span className="font-mono text-[#111111] font-semibold">
            Page {String(page.pageNumber).padStart(2, "0")}
          </span>
        </div>

        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 gap-3.5">
          {page.items.map((tile) => (
            <div
              key={tile.id}
              onClick={(e) => {
                e.stopPropagation();
                onSelectProduct(tile);
              }}
              className="group cursor-pointer bg-white border border-neutral-200 overflow-hidden hover:border-[#111111] transition-all flex flex-col"
            >
              <div className="relative overflow-hidden bg-neutral-100 aspect-[4/3]">
                <TileImage
                  src={tile.primaryImageUrl}
                  alt={tile.name}
                  hdWidth={720}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-2 left-2 z-20 px-2 py-0.5 bg-[#111111]/90 text-white text-[10px] font-mono tracking-wider">
                  {tile.productCode}
                </span>
                <span className="absolute bottom-2 left-2 z-20 text-white text-[8px] font-bold uppercase tracking-widest drop-shadow-sm">
                  PRO DETAILING
                </span>
                {tile.isOutOfStock ? (
                  <span className="absolute top-2 right-2 z-20 px-2 py-0.5 bg-[#D61F26] text-white text-[9px] font-bold uppercase">
                    Out of Stock
                  </span>
                ) : (
                  tile.show360View && (
                    <span className="absolute top-2 right-2 z-20 inline-flex items-center gap-1 px-2 py-0.5 bg-[#D61F26] text-white text-[10px] font-bold uppercase">
                      <Box className="w-2.5 h-2.5" />
                      360°
                    </span>
                  )
                )}
              </div>

              <div className="p-3 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="font-sans text-sm font-extrabold uppercase tracking-tight text-[#111111] group-hover:text-[#D61F26] transition-colors line-clamp-1">
                    {tile.name}
                  </h4>
                  <p className="text-[11px] text-neutral-500 mt-0.5 truncate">
                    {tile.dimensions.split("/")[0].trim()} · {tile.finishes[0] || "Porcelain"}
                  </p>
                </div>

                <div className="mt-2 pt-2 border-t border-neutral-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectProduct(tile);
                    }}
                    className="inline-flex items-center gap-1 text-[10px] font-bold text-[#111111] hover:text-[#D61F26] uppercase tracking-wider"
                  >
                    <Eye className="w-3 h-3" />
                    Quick Spec
                  </button>
                  <Link
                    href={`/products/${tile.slug}`}
                    onClick={(e) => e.stopPropagation()}
                    className="text-[10px] font-bold uppercase tracking-wider text-[#D61F26] hover:underline"
                  >
                    Details →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-2.5 mt-2 border-t border-neutral-200 flex items-center justify-between text-[10px] text-neutral-400 uppercase tracking-widest">
          <span>Collection 2026</span>
          <span>{side === "left" ? "← Prev" : "Next →"}</span>
        </div>
      </div>
    );
  };

  if (products.length === 0) {
    return (
      <div className="bg-white border border-neutral-200 p-14 text-center space-y-2">
        <BookOpen className="w-10 h-10 text-[#D61F26] mx-auto" />
        <h3 className="font-sans text-xl font-bold uppercase tracking-tight text-[#111111]">
          No Matching Surfaces
        </h3>
        <p className="text-sm text-neutral-500">
          Try clearing your search filter or choosing another category above.
        </p>
      </div>
    );
  }

  return (
    <div
      className={
        isFullscreen
          ? "fixed inset-0 z-50 bg-[#0A0A0A]/95 backdrop-blur-md p-3 sm:p-6 flex flex-col justify-between overflow-y-auto"
          : "space-y-5"
      }
    >
      {/* Flipbook Top Toolbar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3 border ${
          isFullscreen
            ? "bg-[#141414] border-neutral-800 text-white"
            : "bg-white border-neutral-200 text-[#111111] shadow-xs"
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-[#111111] flex items-center justify-center text-white relative">
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-[#D61F26]" />
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#D61F26] flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              {flipbookLabel || "COLLECTION 2026 LOOKBOOK"}
            </p>
            <h3 className="font-sans text-base sm:text-lg font-extrabold uppercase tracking-tight leading-none mt-0.5">
              {displayTitle}{" "}
              <span
                className={`text-xs font-normal normal-case ${
                  isFullscreen ? "text-neutral-400" : "text-neutral-500"
                }`}
              >
                ({products.length} designs · Spread {spreadIdx + 1} of {totalSpreads})
              </span>
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div
            className={`inline-flex p-0.5 border ${
              isFullscreen ? "border-neutral-700 bg-[#0A0A0A]" : "border-neutral-200 bg-neutral-100"
            }`}
          >
            <button
              type="button"
              onClick={() => setLayoutMode("editorial")}
              title="1 design per 2-page editorial spread (PDF layout)"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors ${
                layoutMode === "editorial"
                  ? "bg-[#111111] text-white"
                  : isFullscreen
                  ? "text-neutral-300 hover:text-white"
                  : "text-neutral-600 hover:text-[#111111]"
              }`}
            >
              <Square className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Editorial Spread</span>
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode("grid")}
              title="4 designs per spread"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors ${
                layoutMode === "grid"
                  ? "bg-[#111111] text-white"
                  : isFullscreen
                  ? "text-neutral-300 hover:text-white"
                  : "text-neutral-600 hover:text-[#111111]"
              }`}
            >
              <Grid2X2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">4 / Spread</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsFullscreen((f) => !f)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 border text-xs font-bold uppercase tracking-wider transition-colors ${
              isFullscreen
                ? "border-neutral-700 text-white hover:bg-neutral-800"
                : "border-neutral-300 text-[#111111] hover:border-[#111111]"
            }`}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{isFullscreen ? "Exit Fullscreen" : "Fullscreen"}</span>
          </button>
        </div>
      </div>

      {/* Architectural Hardcover Lookbook Frame */}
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
        <div className="relative bg-[#0E0E0E] p-2 sm:p-3.5 shadow-[0_28px_60px_-15px_rgba(0,0,0,0.45)] border border-neutral-800">
          <div className="relative flex overflow-visible bg-neutral-200 p-[2px] shadow-inner">
            <div className="relative w-full grid grid-cols-1 md:grid-cols-2 min-h-[520px] sm:min-h-[560px] flipbook-perspective overflow-hidden bg-white">
              <div
                onClick={spreadIdx > 0 ? goPrev : undefined}
                title={spreadIdx > 0 ? "Click page margin to flip backward" : undefined}
                className={`relative min-h-[460px] sm:min-h-[560px] border-b md:border-b-0 md:border-r border-neutral-200 ${
                  spreadIdx > 0 ? "cursor-pointer" : ""
                }`}
              >
                {renderPageContent(baseLeft, "left")}
                <div className="pointer-events-none hidden md:block absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-black/12 via-black/4 to-transparent" />
              </div>

              <div
                onClick={spreadIdx < totalSpreads - 1 ? goNext : undefined}
                title={spreadIdx < totalSpreads - 1 ? "Click page margin to turn page" : undefined}
                className={`relative min-h-[460px] sm:min-h-[560px] ${
                  spreadIdx < totalSpreads - 1 ? "cursor-pointer" : ""
                }`}
              >
                {renderPageContent(baseRight, "right")}
                <div className="pointer-events-none hidden md:block absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-black/12 via-black/4 to-transparent" />

                {spreadIdx < totalSpreads - 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      goNext();
                    }}
                    aria-label="Turn to next catalog page"
                    className="hidden md:flex absolute bottom-0 right-0 w-11 h-11 items-end justify-end p-1.5 bg-gradient-to-tl from-neutral-300/80 via-white/80 to-transparent hover:from-[#D61F26]/70 transition-colors rounded-tl-xl group z-20"
                  >
                    <ChevronRight className="w-4 h-4 text-[#111111] group-hover:translate-x-0.5 transition-transform" />
                  </button>
                )}
              </div>

              <div className="pointer-events-none hidden md:block absolute inset-y-0 left-1/2 -translate-x-1/2 w-[3px] bg-gradient-to-r from-black/25 via-neutral-400/40 to-black/25 z-20" />

              {flipState?.active && flipDir && (
                <div
                  className={`hidden md:block absolute top-0 bottom-0 w-1/2 z-30 flipbook-preserve-3d pointer-events-none ${
                    flipDir === "next" ? "right-0 animate-flip-next" : "left-0 animate-flip-prev"
                  }`}
                >
                  <div className="absolute inset-0 flipbook-backface-hidden shadow-2xl overflow-hidden bg-white">
                    {renderPageContent(turningFront, flipDir === "next" ? "right" : "left")}
                    <div className="absolute inset-0 bg-gradient-to-r from-black/10 via-transparent to-black/5 pointer-events-none" />
                  </div>
                  <div
                    className="absolute inset-0 flipbook-backface-hidden shadow-2xl overflow-hidden bg-white"
                    style={{ transform: "rotateY(180deg)" }}
                  >
                    {renderPageContent(turningBack, flipDir === "next" ? "left" : "right")}
                    <div className="absolute inset-0 bg-gradient-to-l from-black/10 via-transparent to-black/5 pointer-events-none" />
                  </div>
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={goPrev}
            disabled={spreadIdx === 0 || Boolean(flipState?.active)}
            aria-label="Previous catalog page"
            className="hidden lg:flex absolute -left-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white text-[#1f242b] shadow-xl border border-stone-300 items-center justify-center hover:bg-gold-500 hover:text-navy-950 hover:border-gold-600 transition-all duration-300 hover:scale-105 disabled:opacity-30 disabled:pointer-events-none z-40"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={goNext}
            disabled={spreadIdx >= totalSpreads - 1 || Boolean(flipState?.active)}
            aria-label="Next catalog page"
            className="hidden lg:flex absolute -right-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white text-[#1f242b] shadow-xl border border-stone-300 items-center justify-center hover:bg-gold-500 hover:text-navy-950 hover:border-gold-600 transition-all duration-300 hover:scale-105 disabled:opacity-30 disabled:pointer-events-none z-40"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Bottom Scrubber & Page Controls */}
      <div
        className={`px-4 py-3 border flex flex-col sm:flex-row items-center justify-between gap-4 ${
          isFullscreen
            ? "bg-[#141414] border-neutral-800 text-white"
            : "bg-white border-neutral-200 text-[#111111] shadow-xs"
        }`}
      >
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => goToSpread(0)}
            disabled={spreadIdx === 0}
            className="p-2 border border-neutral-300 hover:border-[#111111] disabled:opacity-35 transition-colors"
            title="First page"
          >
            <ChevronsLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={goPrev}
            disabled={spreadIdx === 0}
            className="btn-showroom btn-showroom-outline inline-flex items-center gap-1 px-3 py-2 border border-stone-300 bg-white text-navy-950 text-xs font-bold uppercase tracking-wider disabled:opacity-35"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Prev</span>
          </button>
        </div>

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
            className="w-full accent-[#D61F26] cursor-pointer"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={goNext}
            disabled={spreadIdx >= totalSpreads - 1}
            className="inline-flex items-center gap-1 px-3.5 py-2 bg-[#111111] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#D61F26] disabled:opacity-35 transition-colors"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => goToSpread(totalSpreads - 1)}
            disabled={spreadIdx >= totalSpreads - 1}
            className="p-2 border border-neutral-300 hover:border-[#111111] disabled:opacity-35 transition-colors"
            title="Last page"
          >
            <ChevronsRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
