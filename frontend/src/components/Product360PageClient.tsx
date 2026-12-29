"use client";

import React, { useCallback, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowLeft, Compass, Grid, Layers, Mail, Sparkles } from "lucide-react";
import type { PagedResponse, Product } from "@/lib/types";
import { fetchProductsPage } from "@/lib/api";
import { BackButton } from "./BackButton";
import { ProductInquiryModal } from "./ProductInquiryModal";
import { CenterTileLoader } from "./CenterTileLoader";

const RoomVisualizer360 = dynamic(
  () => import("./RoomVisualizer360").then((m) => m.RoomVisualizer360),
  {
    ssr: false,
    loading: () => (
      <div className="h-[380px] sm:h-[490px] lg:h-[580px] rounded-2xl border border-stone-200 bg-white flex items-center justify-center">
        <CenterTileLoader label="Loading 360° Room View..." />
      </div>
    ),
  }
);

interface Product360PageClientProps {
  initialProduct: Product;
  initialVisualizerTiles?: Product[];
}

export function Product360PageClient({
  initialProduct,
  initialVisualizerTiles = [],
}: Product360PageClientProps) {
  const [product, setProduct] = useState<Product>(initialProduct);
  const [switcherTiles, setSwitcherTiles] = useState<Product[]>(initialVisualizerTiles);
  const [switcherPage, setSwitcherPage] = useState<PagedResponse<Product> | null>(null);
  const [switcherLoading, setSwitcherLoading] = useState(false);
  const [switcherError, setSwitcherError] = useState<string | null>(null);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquiryType, setInquiryType] = useState<"Request a Sample" | "Enquire About This Tile">(
    "Request a Sample"
  );

  const loadSwitcherPage = useCallback(async (pageNumber = 1) => {
    setSwitcherLoading(true);
    setSwitcherError(null);
    try {
      const res = await fetchProductsPage({
        show360View: true,
        pageNumber,
        pageSize: 15,
        sortBy: "IsFeatured",
        sortDirection: "DESC",
      });
      setSwitcherPage(res);
      setSwitcherTiles(res.items);
    } catch (err) {
      setSwitcherError(
        err instanceof Error ? err.message : "Unable to load tiles right now. Please retry."
      );
    } finally {
      setSwitcherLoading(false);
    }
  }, []);

  const handleSelectTile = (nextTile: Product) => {
    setProduct(nextTile);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `/products/${nextTile.slug}/360`);
    }
  };

  return (
    <div className="bg-stone-50 min-h-screen pb-20">
      {/* Architectural 360° Page Header */}
      <section className="light-hero-band py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <BackButton fallbackHref={`/products/${product.slug}`} variant="light" />
              <Link
                href={`/products/${product.slug}`}
                className="group btn-showroom btn-showroom-outline inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-stone-300 bg-white/90 text-navy-950 text-xs font-semibold uppercase tracking-wider"
              >
                <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-300 group-hover:-translate-x-1" />
                <span>Product Details</span>
              </Link>
              <Link
                href={`/collections/${product.categorySlug}`}
                className="group btn-showroom btn-showroom-outline inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-gold-400/60 bg-gold-100/70 text-gold-600 text-xs font-semibold uppercase tracking-wider shadow-2xs"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{product.categoryName}</span>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setInquiryType("Request a Sample");
                  setInquiryOpen(true);
                }}
                className="group btn-showroom btn-showroom-gold inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gold-500 text-navy-950 text-xs font-bold uppercase tracking-wider hover:bg-gold-400"
              >
                <Sparkles className="w-3.5 h-3.5 transition-transform duration-300 group-hover:scale-110" />
                <span>Request Sample</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setInquiryType("Enquire About This Tile");
                  setInquiryOpen(true);
                }}
                className="group btn-showroom btn-showroom-outline inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-stone-300 bg-white text-navy-950 text-xs font-bold uppercase tracking-wider shadow-2xs"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Enquire</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pt-2">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
                <Compass className="w-4 h-4" />
                Interactive 360° Spatial Room Visualizer
              </span>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-navy-950 mt-1">
                {product.name}{" "}
                <span className="text-gold-600 font-mono text-lg sm:text-xl font-normal">
                  ({product.productCode})
                </span>
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md">
              Drag to inspect 360°, switch architectural rooms, zoom into grout lines, or swap tile designs live.
            </p>
          </div>
        </div>
      </section>

      {/* Dedicated 360° Room Environment */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        <RoomVisualizer360
          activeProduct={product}
          availableProducts={switcherTiles}
          onSelectProduct={handleSelectTile}
          onRequestTiles={() => {
            if (!switcherPage && !switcherLoading) void loadSwitcherPage(1);
          }}
          tilesLoading={switcherLoading}
          tilesError={switcherError}
          onRetryTiles={() => void loadSwitcherPage(switcherPage?.pageNumber ?? 1)}
          tilesPage={switcherPage ?? undefined}
          onChangeTilesPage={(p) => {
            if (!switcherLoading) void loadSwitcherPage(p);
          }}
        />

        <div className="bg-white rounded-2xl border border-stone-200 p-5 flex flex-wrap items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3">
            <img
              src={product.primaryImageUrl}
              alt={product.name}
              onError={(e) => {
                e.currentTarget.style.visibility = "hidden";
              }}
              className="w-14 h-14 rounded-xl object-cover border border-stone-200 bg-stone-100"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[11px] font-bold uppercase tracking-widest text-gold-600">
                  Active Tile · {product.productCode}
                </p>
                {product.isOutOfStock && (
                  <span className="px-2 py-0.5 rounded-full bg-rose-100 border border-rose-200 text-rose-700 text-[10px] font-bold uppercase">
                    Out of Stock
                  </span>
                )}
              </div>
              <p className="font-display text-xl font-semibold text-navy-950">{product.name}</p>
              <p className="text-xs text-slate-500">
                {product.dimensions} · {product.thickness} · {product.finishes.join(", ")}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href={`/products/${product.slug}`}
              className="group btn-showroom btn-showroom-outline inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-stone-300 bg-white text-navy-900 text-xs font-bold uppercase tracking-wider shadow-2xs"
            >
              <Grid className="w-4 h-4 text-gold-600" />
              <span>View Full Specs</span>
            </Link>
          </div>
        </div>
      </section>

      <ProductInquiryModal
        open={inquiryOpen}
        onClose={() => setInquiryOpen(false)}
        productId={product.id}
        productName={product.name}
        productCode={product.productCode}
        defaultType={inquiryType}
      />
    </div>
  );
}
