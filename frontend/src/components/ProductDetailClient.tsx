"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Compass,
  FileDown,
  Grid,
  Layers,
  Mail,
  Package,
  Ruler,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import type { PagedResponse, Product } from "@/lib/types";
import { fetchProductsPage } from "@/lib/api";
import { ProductInquiryModal } from "./ProductInquiryModal";
import { BackButton } from "./BackButton";
import { ProductGalleryShowcase } from "./ProductGalleryShowcase";
import { PaginationBar } from "./PaginationBar";
import { CenterTileLoader } from "./CenterTileLoader";

interface ProductDetailClientProps {
  initialProduct: Product;
  categoryTileCount?: number;
  categoryTiles?: Product[];
}

export function ProductDetailClient({
  initialProduct,
  categoryTileCount = 0,
  categoryTiles: initialCategoryTiles = [],
}: ProductDetailClientProps) {
  const [product, setProduct] = useState<Product>(initialProduct);
  const [changeTileDrawerOpen, setChangeTileDrawerOpen] = useState(false);
  const [drawerPaged, setDrawerPaged] = useState<PagedResponse<Product> | null>(
    initialCategoryTiles.length > 0
      ? {
          items: initialCategoryTiles,
          pageNumber: 1,
          pageSize: 15,
          totalRecords: categoryTileCount || initialCategoryTiles.length,
          totalPages: Math.max(1, Math.ceil((categoryTileCount || initialCategoryTiles.length) / 15)),
          hasPreviousPage: false,
          hasNextPage: (categoryTileCount || initialCategoryTiles.length) > 15,
        }
      : null
  );
  const [drawerLoading, setDrawerLoading] = useState(false);
  const [drawerError, setDrawerError] = useState<string | null>(null);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquiryDefaultType, setInquiryDefaultType] = useState<"Request a Sample" | "Enquire About This Tile">(
    "Enquire About This Tile"
  );

  useEffect(() => {
    setProduct(initialProduct);
    setDrawerPaged(null);
  }, [initialProduct]);

  const loadDrawerTiles = async (targetPage = 1) => {
    if (drawerLoading) return;
    setDrawerLoading(true);
    setDrawerError(null);
    try {
      const res = await fetchProductsPage({
        categorySlug: product.categorySlug,
        pageNumber: targetPage,
        pageSize: 15,
        sortBy: "Id",
        sortDirection: "ASC",
      });
      setDrawerPaged(res);
    } catch (err) {
      setDrawerError(
        err instanceof Error ? err.message : "Unable to load collection tiles. Please retry."
      );
    } finally {
      setDrawerLoading(false);
    }
  };

  const openChangeTileDrawer = () => {
    setChangeTileDrawerOpen(true);
    if (!drawerPaged && !drawerLoading) {
      void loadDrawerTiles(1);
    }
  };

  const handleSelectTile = (nextTile: Product) => {
    setProduct(nextTile);
    setChangeTileDrawerOpen(false);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `/products/${nextTile.slug}`);
    }
  };

  return (
    <div className="bg-stone-50 min-h-screen pb-20">
      {/* Top Breadcrumb & Quick Actions */}
      <div className="bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500">
            <Link href="/" className="hover:text-navy-900">Home</Link>
            <span>/</span>
            <Link href="/collections" className="hover:text-navy-900">Collections</Link>
            <span>/</span>
            <Link href={`/collections/${product.categorySlug}`} className="hover:text-navy-900 font-medium text-navy-900">
              {product.categoryName}
            </Link>
            <span>/</span>
            <span className="text-gold-600 font-semibold truncate">{product.name}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <BackButton fallbackHref={`/collections/${product.categorySlug}`} />
            <button
              type="button"
              onClick={openChangeTileDrawer}
              className="group btn-showroom btn-showroom-gold inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gold-500 text-navy-950 text-xs font-bold uppercase tracking-wider hover:bg-gold-400 shadow-xs"
            >
              <Grid className="w-3.5 h-3.5 transition-transform duration-300 group-hover:rotate-90" />
              <span>
                Change Tile
                {(drawerPaged?.totalRecords || categoryTileCount) > 0
                  ? ` (${drawerPaged?.totalRecords || categoryTileCount})`
                  : ""}
              </span>
            </button>
            <Link
              href={`/collections/${product.categorySlug}`}
              className="group btn-showroom btn-showroom-outline inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-navy-900 bg-white text-navy-900 text-xs font-bold uppercase tracking-wider"
            >
              <Layers className="w-3.5 h-3.5 transition-transform duration-300 group-hover:scale-110" />
              <span>Category</span>
            </Link>
            {product.show360View && (
              <Link
                href={`/products/${product.slug}/360`}
                prefetch
                className="group btn-showroom btn-showroom-360 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-gold-600 text-xs font-bold uppercase tracking-wider shadow-xs"
              >
                <Compass className="w-3.5 h-3.5 transition-transform duration-500 group-hover:rotate-180" />
                <span>360° View</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Main Product Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:items-stretch">
          {/* Image Gallery */}
          <ProductGalleryShowcase product={product} />

          {/* Product Details & CTAs */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
                  {product.categoryName} · {product.productCode}
                </span>
                {product.isOutOfStock ? (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-rose-100 border border-rose-200 text-rose-700 text-[11px] font-bold uppercase tracking-wider">
                    Out of Stock
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-emerald-100 border border-emerald-200 text-emerald-700 text-[11px] font-bold uppercase tracking-wider">
                    In Stock
                  </span>
                )}
              </div>
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-navy-950 mt-2">
                {product.name}
              </h1>
              <p className="mt-3 text-slate-600 text-base leading-relaxed">
                {product.description}
              </p>
              {product.isOutOfStock && (
                <div className="mt-4 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-800">
                  This tile design is currently <strong>Out of Stock</strong>. You can still preview it in 360° or submit an inquiry to check the next restock schedule.
                </div>
              )}
            </div>

            {/* Key Dimensions Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="bg-white p-4 rounded-xl border border-stone-200">
                <div className="flex items-center gap-2 text-xs text-slate-500 uppercase tracking-wider font-semibold">
                  <Ruler className="w-3.5 h-3.5 text-gold-600" />
                  Dimensions
                </div>
                <p className="mt-1.5 text-sm font-semibold text-navy-950">{product.dimensions}</p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-stone-200">
                <div className="flex items-center gap-2 text-xs text-slate-500 uppercase tracking-wider font-semibold">
                  <Layers className="w-3.5 h-3.5 text-gold-600" />
                  Thickness
                </div>
                <p className="mt-1.5 text-sm font-semibold text-navy-950">{product.thickness}</p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-stone-200">
                <div className="flex items-center gap-2 text-xs text-slate-500 uppercase tracking-wider font-semibold">
                  <Package className="w-3.5 h-3.5 text-gold-600" />
                  Carton Coverage
                </div>
                <p className="mt-1.5 text-sm font-semibold text-navy-950">{product.cartonCoverage}</p>
              </div>
            </div>

            {/* Colors & Finishes */}
            <div className="bg-white p-5 rounded-2xl border border-stone-200 space-y-4">
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-navy-900 mb-2">
                  Available Colors &amp; Tones
                </h2>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => (
                    <span
                      key={color}
                      className="px-3 py-1 rounded-full bg-stone-100 border border-stone-200 text-xs font-medium text-navy-900"
                    >
                      {color}
                    </span>
                  ))}
                </div>
              </div>
              <div className="pt-3 border-t border-stone-100">
                <h2 className="text-xs font-bold uppercase tracking-wider text-navy-900 mb-2">
                  Surface Finishes
                </h2>
                <div className="flex flex-wrap gap-2">
                  {product.finishes.map((finish) => (
                    <span
                      key={finish}
                      className="px-3 py-1 rounded-full bg-gold-100 border border-gold-400/40 text-xs font-semibold text-navy-950"
                    >
                      {finish}
                    </span>
                  ))}
                </div>
              </div>
              <div className="pt-3 border-t border-stone-100">
                <h2 className="text-xs font-bold uppercase tracking-wider text-navy-900 mb-2">
                  Recommended Applications
                </h2>
                <div className="flex flex-wrap gap-2">
                  {product.applications.map((app) => (
                    <Link
                      key={app}
                      href={`/surfaces/${app.toLowerCase()}`}
                      className="px-3 py-1 rounded-full bg-navy-900 text-white text-xs font-semibold hover:bg-gold-500 hover:text-navy-950 transition-colors"
                    >
                      {app}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Primary Showroom CTAs */}
            <div className="flex flex-wrap gap-3 pt-1">
              {product.show360View && (
                <Link
                  href={`/products/${product.slug}/360`}
                  prefetch
                  className="group btn-showroom btn-showroom-360 w-full sm:w-auto flex-1 min-w-[175px] inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl text-gold-600 font-bold text-xs uppercase tracking-wider shadow-xs"
                >
                  <Compass className="w-4 h-4 transition-transform duration-500 group-hover:rotate-180" />
                  <span>Launch 360° View</span>
                </Link>
              )}
              <button
                type="button"
                onClick={() => {
                  setInquiryDefaultType("Request a Sample");
                  setInquiryOpen(true);
                }}
                className="group btn-showroom btn-showroom-gold flex-1 min-w-[170px] inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-gold-500 text-navy-950 font-bold text-xs uppercase tracking-wider hover:bg-gold-400 shadow-md"
              >
                <Sparkles className="w-4 h-4 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12" />
                <span>Request a Sample</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setInquiryDefaultType("Enquire About This Tile");
                  setInquiryOpen(true);
                }}
                className="group btn-showroom btn-showroom-outline flex-1 min-w-[170px] inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl border border-stone-300 bg-white text-navy-950 font-bold text-xs uppercase tracking-wider shadow-xs"
              >
                <Mail className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                <span>Enquire About This Tile</span>
              </button>
              <a
                href="/api/catalogs/1/download"
                target="_blank"
                rel="noopener noreferrer"
                className="group btn-showroom btn-showroom-outline inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl border border-stone-300 bg-white text-navy-900 font-semibold text-xs uppercase tracking-wider"
              >
                <FileDown className="w-4 h-4 transition-transform duration-200 group-hover:translate-y-0.5" />
                <span>Download Catalog</span>
              </a>
            </div>
          </div>
        </div>

        {/* Technical Specifications & Features */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-stone-200 p-7 shadow-xs">
            <div className="flex items-center gap-2.5 mb-5">
              <SlidersHorizontal className="w-5 h-5 text-gold-600" />
              <h2 className="font-display text-2xl font-semibold text-navy-950">
                Material &amp; Technical Specifications
              </h2>
            </div>
            <dl className="divide-y divide-stone-100">
              {Object.entries(product.specifications).map(([key, val]) => (
                <div key={key} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-sm">
                  <dt className="font-semibold text-navy-900">{key}</dt>
                  <dd className="text-slate-600 sm:text-right">{val}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-stone-200 p-7 shadow-xs">
            <h2 className="font-display text-2xl font-semibold text-navy-950 mb-5">
              Key Features &amp; Benefits
            </h2>
            <ul className="space-y-3.5">
              {product.features.map((feat) => (
                <li key={feat} className="flex items-start gap-3 text-sm text-slate-700 leading-relaxed">
                  <CheckCircle2 className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 p-4 rounded-xl bg-stone-50 border border-stone-200 text-xs text-slate-600">
              Need custom mitered edges, stair grooving, or single-lot commercial reservation? Ask about our{" "}
              <Link href="/services" className="text-navy-900 font-semibold underline hover:text-gold-600">
                PACARD Architectural &amp; Trade Services
              </Link>
              .
            </div>
          </div>
        </div>
      </section>

      {/* "Change Tile" Slide-Over Drawer */}
      {changeTileDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-navy-950/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-md h-full shadow-2xl border-l border-stone-200 flex flex-col">
            <div className="p-5 bg-[#f4efe7] border-b border-stone-200 text-navy-950 flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-widest text-gold-600 font-semibold">
                  {product.categoryName}
                </p>
                <h3 className="font-display text-2xl font-semibold">Change Tile Design</h3>
              </div>
              <button
                type="button"
                onClick={() => setChangeTileDrawerOpen(false)}
                className="p-2 rounded-lg text-slate-600 hover:text-navy-950 hover:bg-white/80"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 flex-1 overflow-y-auto space-y-3">
              <p className="text-xs text-slate-500 px-1">
                Browse tiles in this collection — loaded on demand (15 per page).
              </p>
              {drawerLoading && !drawerPaged ? (
                <div className="py-16 flex justify-center">
                  <CenterTileLoader compact label="Loading Collection..." />
                </div>
              ) : drawerError && !drawerPaged ? (
                <div className="py-12 px-4 text-center space-y-3">
                  <p className="text-xs text-rose-700">{drawerError}</p>
                  <button
                    type="button"
                    onClick={() => void loadDrawerTiles(1)}
                    className="px-3 py-1.5 rounded-lg bg-navy-900 text-white text-xs font-semibold hover:bg-navy-800 transition-colors"
                  >
                    Retry
                  </button>
                </div>
              ) : (
                <>
                  {(drawerPaged?.items || []).map((tile) => {
                    const isSelected = tile.id === product.id;
                    return (
                      <button
                        key={tile.id}
                        type="button"
                        onClick={() => handleSelectTile(tile)}
                        className={`w-full flex items-center gap-3.5 p-3 rounded-xl border text-left transition-all ${
                          isSelected
                            ? "border-gold-500 bg-gold-100/50 shadow-xs"
                            : "border-stone-200 hover:border-navy-900/40 hover:bg-stone-50"
                        } ${drawerLoading ? "opacity-60" : ""}`}
                      >
                        <img
                          src={tile.primaryImageUrl}
                          alt={tile.name}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.style.visibility = "hidden";
                          }}
                          className="w-16 h-16 rounded-lg object-cover border border-stone-200 bg-stone-100 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-mono text-slate-500">{tile.productCode}</span>
                            {tile.isOutOfStock && (
                              <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[9px] font-bold uppercase">
                                Out of Stock
                              </span>
                            )}
                          </div>
                          <p className="font-display text-lg font-semibold text-navy-950 truncate">{tile.name}</p>
                          <p className="text-xs text-slate-600 truncate">{tile.dimensions}</p>
                        </div>
                      </button>
                    );
                  })}

                  {drawerPaged && drawerPaged.totalPages > 1 && (
                    <div className="pt-2">
                      <PaginationBar
                        pageNumber={drawerPaged.pageNumber}
                        pageSize={15}
                        totalRecords={drawerPaged.totalRecords}
                        totalPages={drawerPaged.totalPages}
                        hasPreviousPage={drawerPaged.hasPreviousPage}
                        hasNextPage={drawerPaged.hasNextPage}
                        loading={drawerLoading}
                        onPageChange={(p) => void loadDrawerTiles(p)}
                        itemLabel="tiles"
                        compact
                      />
                    </div>
                  )}
                </>
              )}

              <div className="pt-4 border-t border-stone-200">
                <Link
                  href={`/collections/${product.categorySlug}`}
                  className="btn-showroom btn-showroom-gold w-full inline-flex items-center justify-center gap-2 py-3 rounded-lg bg-gold-500 text-navy-950 text-xs font-bold uppercase tracking-wider hover:bg-gold-400"
                >
                  Open Full {product.categoryName} Page
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      <ProductInquiryModal
        open={inquiryOpen}
        onClose={() => setInquiryOpen(false)}
        productId={product.id}
        productName={product.name}
        productCode={product.productCode}
        defaultType={inquiryDefaultType}
      />
    </div>
  );
}
