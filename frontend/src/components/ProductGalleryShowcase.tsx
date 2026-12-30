"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Compass } from "lucide-react";
import type { Product } from "@/lib/types";
import { ProductBrandBadge, TileImage } from "./TileImage";

interface ProductGalleryShowcaseProps {
  product: Product;
}

type SlideKind = "image" | "room-floor" | "laid-grid" | "macro-detail";

interface GallerySlide {
  id: string;
  kind: SlideKind;
  src: string;
  label: string;
}

function SlideVisual({
  slide,
  productName,
  isWood,
  isThumbnail = false,
}: {
  slide: GallerySlide;
  productName: string;
  isWood: boolean;
  isThumbnail?: boolean;
}) {
  if (slide.kind === "image") {
    return isThumbnail ? (
      <TileImage
        src={slide.src}
        alt={`${productName} — ${slide.label}`}
        hdWidth={480}
        className="w-full h-full object-cover"
      />
    ) : (
      <TileImage
        src={slide.src}
        alt={`${productName} — ${slide.label}`}
        hdWidth={1600}
        priority
        className="w-full h-full object-cover"
      />
    );
  }

  if (slide.kind === "room-floor") {
    const tileBgSize = isThumbnail
      ? isWood
        ? "42% 24%"
        : "34% 34%"
      : isWood
        ? "26% 14%"
        : "22% 22%";

    return (
      <div className="relative w-full h-full overflow-hidden bg-stone-200 select-none">
        {/* Architectural room wall & sunlit window atmosphere */}
        <div
          className="absolute inset-x-0 top-0 h-[44%]"
          style={{
            background:
              "linear-gradient(180deg, #e7e3da 0%, #d9d3c7 75%, #c5beb0 100%)",
          }}
        >
          {/* Subtle sunlit window glow on upper right wall */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 82% 22%, rgba(255,252,240,0.85) 0%, rgba(255,252,240,0) 58%)",
            }}
          />
          {/* Minimalist wall paneling lines */}
          <div className="absolute inset-x-0 bottom-0 h-[6%] bg-stone-100 border-t border-stone-300/80 shadow-sm" />
        </div>

        {/* 3D Perspective Floor Plane tiled with THIS product's actual image */}
        <div
          className="absolute inset-x-[-35%] top-[42%] bottom-[-18%] overflow-hidden"
          style={{
            perspective: isThumbnail ? "220px" : "620px",
          }}
        >
          <div
            className="w-full h-full origin-top"
            style={{
              transform: "rotateX(58deg)",
              backgroundImage: `linear-gradient(to right, rgba(230,226,216,0.55) 1px, transparent 1px), linear-gradient(to bottom, rgba(230,226,216,0.55) 1px, transparent 1px), url("${slide.src}")`,
              backgroundSize: `${tileBgSize}, ${tileBgSize}, ${tileBgSize}`,
              backgroundRepeat: "repeat",
            }}
          />
          {/* Natural room depth & window light reflection across floor */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(180deg, rgba(8,26,51,0.22) 0%, rgba(255,255,255,0.06) 45%, rgba(8,26,51,0.12) 100%)",
            }}
          />
        </div>
      </div>
    );
  }

  if (slide.kind === "laid-grid") {
    if (isWood) {
      return (
        <div className="w-full h-full bg-stone-300 grid grid-rows-3 gap-[2px] p-[2px] overflow-hidden">
          {[0, 1, 2].map((row) => (
            <div
              key={row}
              className="grid grid-cols-2 gap-[2px] overflow-hidden"
              style={{
                transform: row === 1 ? "translateX(-14%)" : undefined,
                width: row === 1 ? "128%" : "100%",
              }}
            >
              <img
                src={slide.src}
                alt={`${productName} plank row ${row + 1}a`}
                className="w-full h-full object-cover"
              />
              <img
                src={slide.src}
                alt={`${productName} plank row ${row + 1}b`}
                className="w-full h-full object-cover scale-x-[-1]"
              />
            </div>
          ))}
        </div>
      );
    }

    return (
      <div className="relative w-full h-full bg-stone-300 grid grid-cols-2 grid-rows-2 gap-[2px] overflow-hidden">
        <img
          src={slide.src}
          alt={`${productName} tile 1`}
          className="w-full h-full object-cover"
        />
        <img
          src={slide.src}
          alt={`${productName} tile 2`}
          className="w-full h-full object-cover scale-x-[-1]"
        />
        <img
          src={slide.src}
          alt={`${productName} tile 3`}
          className="w-full h-full object-cover scale-y-[-1]"
        />
        <img
          src={slide.src}
          alt={`${productName} tile 4`}
          className="w-full h-full object-cover scale-[-1]"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(135deg, rgba(255,255,255,0.16) 0%, transparent 45%, rgba(8,26,51,0.08) 100%)",
          }}
        />
      </div>
    );
  }

  // macro-detail
  return (
    <div className="relative w-full h-full overflow-hidden bg-stone-100">
      <img
        src={slide.src}
        alt={`${productName} — ${slide.label}`}
        className="w-full h-full object-cover scale-[1.65] origin-[65%_35%]"
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(125deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0) 48%, rgba(8,26,51,0.14) 100%)",
        }}
      />
    </div>
  );
}

export function ProductGalleryShowcase({ product }: ProductGalleryShowcaseProps) {
  const isTile = !product.productTemplateType || product.productTemplateType === "tile";
  const isWood = product.categorySlug === "wood-look-tiles";

  const slides = useMemo<GallerySlide[]>(() => {
    const primarySrc = product.primaryImageUrl || product.galleryImages[0] || "";
    const result: GallerySlide[] = [];
    const seenUrls = new Set<string>();

    if (primarySrc) {
      seenUrls.add(primarySrc.toLowerCase());
      result.push({
        id: "swatch",
        kind: "image",
        src: primarySrc,
        label: isTile ? "Tile Swatch" : "Main Photo",
      });
    }

    // Preserve any distinct product-specific gallery images stored on this product
    product.galleryImages.forEach((url, idx) => {
      const trimmed = url?.trim();
      if (!trimmed) return;
      const key = trimmed.toLowerCase();
      if (seenUrls.has(key)) return;
      seenUrls.add(key);
      result.push({
        id: `custom-${idx}`,
        kind: "image",
        src: trimmed,
        label: `View ${result.length + 1}`,
      });
    });

    // Only derive floor/laid/macro views for actual tile products — never for equipment/non-tiles!
    if (isTile && primarySrc) {
      const derivedSlides: GallerySlide[] = [
        {
          id: "room-floor",
          kind: "room-floor",
          src: primarySrc,
          label: "Room Floor View",
        },
        {
          id: "laid-grid",
          kind: "laid-grid",
          src: primarySrc,
          label: isWood ? "Plank Bond" : "Laid 2×2 Grid",
        },
        {
          id: "macro-detail",
          kind: "macro-detail",
          src: primarySrc,
          label: "Surface Detail",
        },
      ];

      for (const derived of derivedSlides) {
        if (result.length >= 4 && derived.id === "macro-detail") continue;
        result.push(derived);
      }
    }

    return result;
  }, [product, isTile, isWood]);

  const [activeSlideId, setActiveSlideId] = useState<string>(slides[0]?.id ?? "swatch");

  useEffect(() => {
    setActiveSlideId(slides[0]?.id ?? "swatch");
  }, [product.id, slides]);

  const activeSlide = slides.find((s) => s.id === activeSlideId) ?? slides[0];

  return (
    <div className="lg:col-span-6 flex flex-col gap-4 lg:h-full">
      <div className="relative rounded-2xl overflow-hidden bg-white border border-stone-200 shadow-md aspect-[4/3] lg:aspect-auto lg:flex-1 lg:min-h-[340px]">
        {activeSlide && (
          <SlideVisual
            slide={activeSlide}
            productName={product.name}
            isWood={isWood}
          />
        )}

        <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-20 flex flex-wrap items-center gap-2 max-w-[72%]">
          <span className="px-3 py-1.5 rounded-lg bg-navy-950/90 text-white font-mono text-xs tracking-wider shadow-sm">
            {product.productCode}
          </span>
          {product.show360View && (
            <Link
              href={`/products/${product.slug}/360`}
              prefetch
              className="group btn-showroom btn-showroom-360 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-gold-600 text-xs font-bold uppercase tracking-wider shadow-sm"
            >
              <Compass className="w-3.5 h-3.5 transition-transform duration-500 group-hover:rotate-180" />
              <span>Open 360° View</span>
            </Link>
          )}
        </div>

        {product.isOutOfStock && (
          <span className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 px-3 py-1.5 rounded-lg bg-rose-600/95 text-white text-[11px] font-bold uppercase tracking-wider shadow-sm backdrop-blur-xs">
            Out of Stock
          </span>
        )}

        {/* Common Divya Traders logo embedded only on tile product frames */}
        {isTile && <ProductBrandBadge size="md" />}

        {activeSlide && (
          <span className="absolute bottom-3 right-3 sm:bottom-3.5 sm:right-3.5 z-20 px-3 py-1 rounded-full bg-navy-950/80 text-white text-[11px] font-semibold tracking-wide backdrop-blur-sm">
            {activeSlide.label}
          </span>
        )}
      </div>

      {slides.length > 1 && (
        <div className="grid grid-cols-4 gap-3 shrink-0">
          {slides.map((slide) => {
            const isSelected = activeSlide?.id === slide.id;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveSlideId(slide.id)}
                title={slide.label}
                aria-label={`View ${slide.label}`}
                className={`group relative rounded-xl overflow-hidden border-2 aspect-square transition-all ${
                  isSelected
                    ? "border-gold-500 ring-2 ring-gold-500/30 opacity-100"
                    : "border-stone-200 opacity-80 hover:opacity-100 hover:border-navy-900/40"
                }`}
              >
                <SlideVisual
                  slide={slide}
                  productName={product.name}
                  isWood={isWood}
                  isThumbnail
                />
                <span
                  className={`absolute inset-x-0 bottom-0 px-1.5 py-1 text-[10px] font-semibold text-center truncate transition-colors ${
                    isSelected
                      ? "bg-navy-950/85 text-gold-400"
                      : "bg-navy-950/65 text-white group-hover:bg-navy-950/80"
                  }`}
                >
                  {slide.label}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
