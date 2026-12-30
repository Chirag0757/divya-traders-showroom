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
  catalogDownloadHref?: string;
  catalogIsDirectDownload?: boolean;
}

function toSurfaceSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function OurFeatureIcon({ id }: { id: string }) {
  const cls = "w-5 h-5 sm:w-7 sm:h-7 text-gold-600 group-hover/feat:text-navy-900 transition-colors duration-300 shrink-0";
  switch (id) {
    case "water-resistant":
      return (
        <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.5" className={cls}>
          <path d="M18 5 L29 29 H7 Z" strokeLinejoin="round" />
          <path d="M18 14 C16.2 16.8 15 18.7 15 20.4 A3 3 0 0 0 21 20.4 C21 18.7 19.8 16.8 18 14 Z" />
          <circle cx="15" cy="25" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="21" cy="25" r="0.9" fill="currentColor" stroke="none" />
        </svg>
      );
    case "highly-durable":
      return (
        <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.5" className={cls}>
          <path d="M8 25 L17 16 L20 19 L11 28 Z" strokeLinejoin="round" />
          <path d="M15 14 L21 8 L26 13 L20 19" strokeLinejoin="round" />
          <path d="M22 23 L25 26 M26 20 L30 20 M24 27 L24 31" strokeLinecap="round" />
        </svg>
      );
    case "easy-to-install":
      return (
        <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.5" className={cls}>
          <path d="M27 18 A9 9 0 1 1 24.5 11.8" strokeLinecap="round" />
          <polyline points="26,7 26,12.5 20.5,12.5" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="18,12 18,18.5 22.5,21" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "scratch-resistant":
      return (
        <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.5" className={cls}>
          <path d="M10 27 L22 9" strokeLinecap="round" />
          <path d="M15 28 L27 10" strokeLinecap="round" />
          <path d="M20 28 L30 14" strokeLinecap="round" />
        </svg>
      );
    case "anti-slippery":
      return (
        <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.5" className={cls}>
          <path d="M12 8 V20 C12 22.5 10 24.5 10 26.5 C10 28 11.5 29 14 29 H24 C25.5 29 26.5 28 26.5 26.8 C26.5 25.5 24.5 24.5 22 23.5 L18 20 V8" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="9" y1="31.5" x2="27" y2="31.5" strokeLinecap="round" />
        </svg>
      );
    case "fire-resistant":
      return (
        <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.5" className={cls}>
          <path d="M18 7 C21 11.5 25 14.5 25 20 A7 7 0 0 1 11 20 C11 16.5 13 14 15 12 C15.2 14.5 16.5 15.5 17.5 15.5 C17.5 12.5 17.5 9.5 18 7 Z" strokeLinejoin="round" />
          <line x1="8" y1="28" x2="28" y2="8" strokeLinecap="round" />
        </svg>
      );
    case "sound-insulation":
      return (
        <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.5" className={cls}>
          <polygon points="10,15 15,15 21,10 21,26 15,21 10,21" strokeLinejoin="round" />
          <path d="M24.5 14.5 C26.2 16.3 26.2 19.7 24.5 21.5" strokeLinecap="round" />
          <path d="M27.5 12 C30.5 15.2 30.5 20.8 27.5 24" strokeLinecap="round" />
        </svg>
      );
    case "stain-resistant":
      return (
        <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.5" className={cls}>
          <path d="M18 11 C21.5 11 24 13.5 24 17 C24 20.5 21.5 23 18 23 C14.5 23 12 20.5 12 17 C12 13.5 14.5 11 18 11 Z" />
          <circle cx="11" cy="11" r="1.2" fill="currentColor" stroke="none" />
          <circle cx="25" cy="11" r="1.2" fill="currentColor" stroke="none" />
          <circle cx="26.5" cy="19" r="1" fill="currentColor" stroke="none" />
          <circle cx="10" cy="21" r="1" fill="currentColor" stroke="none" />
          <circle cx="18" cy="26.5" r="1.1" fill="currentColor" stroke="none" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.5" className={cls}>
          <circle cx="18" cy="18" r="10" />
          <path d="M18 11 C21 14 23 16.5 23 19.2 A5 5 0 0 1 13 19.2 C13 16.5 15 14 18 11 Z" />
          <line x1="11" y1="25" x2="25" y2="11" strokeLinecap="round" />
        </svg>
      );
  }
}

function getOurFeatures(product: Product) {
  return [
    {
      id: "water-resistant",
      title: "Water Resistant",
      badge: "< 0.5% Absorption",
      summary: "Low-porosity waterproof body ideal for kitchens, baths, and wet areas.",
      info: "100% waterproof & low-porosity surface (< 0.5% water absorption) ideal for kitchens, bathrooms, and wet spaces.",
    },
    {
      id: "highly-durable",
      title: "Highly Durable",
      badge: product.thickness || "Heavy Duty",
      summary: "Dense calibrated construction built for residential and commercial traffic.",
      info: `High-density calibrated body (${product.thickness}) built to withstand heavy residential and commercial foot traffic.`,
    },
    {
      id: "easy-to-install",
      title: "Easy To Install",
      badge: "Rectified Edge",
      summary: "Precision-cut sizing delivers seamless tight joints and faster laying.",
      info: `Precision-rectified ${product.dimensions} dimensions ensure tight, accurate joints and faster installation.`,
    },
    {
      id: "scratch-resistant",
      title: "Scratch Resistant",
      badge: "Hard Glaze",
      summary: "Protective surface shields against everyday wear and furniture marks.",
      info: "Protective surface glaze guards against everyday micro-scratches, furniture movement, and wear.",
    },
    {
      id: "anti-slippery",
      title: "Anti Slippery",
      badge: "Safe Grip",
      summary: "Micro-textured architectural finish supports steady footing wet or dry.",
      info: "Micro-textured architectural finish delivers confident underfoot grip across dry and damp floors.",
    },
    {
      id: "fire-resistant",
      title: "Fire Resistant",
      badge: "Non-Combustible",
      summary: "Heat-safe porcelain suitable for kitchens, hearths, and public spaces.",
      info: "Non-combustible, fire-retardant construction suitable for kitchens, hearths, and commercial interiors.",
    },
    {
      id: "sound-insulation",
      title: "Sound Insulation",
      badge: "Acoustic Core",
      summary: "Dense mineral structure helps dampen footstep and impact vibration.",
      info: "Dense core structure helps dampen ambient footstep vibration and room-to-room impact noise.",
    },
    {
      id: "stain-resistant",
      title: "Stain Resistant",
      badge: "Easy Clean",
      summary: "Sealed surface repels spills, oils, and everyday household staining.",
      info: "Non-porous sealed surface resists spills, oils, and household stains for effortless cleaning.",
    },
    {
      id: "non-volatile",
      title: "Non-Volatile",
      badge: "Zero-VOC",
      summary: "Eco-responsible composition free from harmful indoor off-gassing.",
      info: "Zero-VOC, eco-responsible composition free from harmful off-gassing for healthier indoor air.",
    },
  ];
}

export function ProductDetailClient({
  initialProduct,
  categoryTileCount = 0,
  categoryTiles: initialCategoryTiles = [],
  catalogDownloadHref = "/catalog",
  catalogIsDirectDownload = false,
}: ProductDetailClientProps) {
  const [product, setProduct] = useState<Product>(initialProduct);
  const isTile = !product.productTemplateType || product.productTemplateType === "tile";
  const primarySpecLabel = product.primarySpecLabel || (isTile ? "Dimensions" : "Capacity / Rating");
  const secondarySpecLabel = product.secondarySpecLabel || (isTile ? "Thickness" : "Architecture / Config");
  const tertiarySpecLabel = product.tertiarySpecLabel || (isTile ? "Carton Coverage" : "Protection / Standards");
  const effectiveCatalogHref = product.brochurePdfUrl || catalogDownloadHref;
  const effectiveCatalogIsDirect = Boolean(product.brochurePdfUrl) || catalogIsDirectDownload;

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
  const [activeFeatureInfo, setActiveFeatureInfo] = useState<string | null>(null);
  const [inquiryDefaultType, setInquiryDefaultType] = useState<string>(
    isTile ? "Enquire About This Tile" : "Request a Quote"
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
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-4 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
          <div className="flex items-center flex-wrap gap-1.5 sm:gap-2 text-[11px] sm:text-sm text-slate-500">
            <Link href="/" className="hover:text-navy-900">Home</Link>
            <span>/</span>
            <Link href="/collections" className="hover:text-navy-900">Collections</Link>
            {product.businessDivisionName && product.businessDivisionSlug && (
              <>
                <span>/</span>
                <Link href={`/divisions/${product.businessDivisionSlug}`} className="hover:text-navy-900">
                  {product.businessDivisionName}
                </Link>
              </>
            )}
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
                {isTile ? "Change Tile" : "Browse Category"}
                {(drawerPaged?.totalRecords || categoryTileCount) > 0
                  ? ` (${drawerPaged?.totalRecords || categoryTileCount})`
                  : ""}
              </span>
            </button>
            <Link
              href={`/collections/${product.categorySlug}`}
              className="group btn-showroom btn-showroom-outline inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-stone-300 bg-white text-navy-900 text-xs font-bold uppercase tracking-wider shadow-xs"
            >
              <Layers className="w-3.5 h-3.5 text-gold-600 transition-transform duration-300 group-hover:scale-110" />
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
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-6 sm:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 lg:items-stretch">
          {/* Image Gallery */}
          <ProductGalleryShowcase product={product} />

          {/* Product Details & CTAs */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
                  {product.categoryName} · {product.productCode}
                </span>
                {product.brand && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-navy-900 text-gold-300 text-[11px] font-bold uppercase tracking-wider">
                    {product.brand}
                  </span>
                )}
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
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-navy-950 mt-2 tracking-tight leading-[1.15]">
                {product.name}
              </h1>
              <p className="mt-3 text-[#444444] text-[16px] sm:text-[17px] leading-[1.65]">
                {product.description}
              </p>
              {product.isOutOfStock && (
                <div className="mt-4 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-800">
                  This {isTile ? "tile design" : "product"} is currently <strong>Out of Stock</strong>. You can still submit an inquiry to check lead time and availability.
                </div>
              )}
            </div>

            {/* Key Dimensions / Specs Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3.5">
              <div className="bg-white p-3 sm:p-4 rounded-xl border border-stone-200">
                <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs text-slate-500 uppercase tracking-wider font-semibold">
                  <Ruler className="w-3.5 h-3.5 text-gold-600 shrink-0" />
                  {primarySpecLabel}
                </div>
                <p className="mt-1 sm:mt-1.5 text-xs sm:text-sm font-semibold text-navy-950">{product.dimensions || "—"}</p>
              </div>
              <div className="bg-white p-3 sm:p-4 rounded-xl border border-stone-200">
                <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs text-slate-500 uppercase tracking-wider font-semibold">
                  <Layers className="w-3.5 h-3.5 text-gold-600 shrink-0" />
                  {secondarySpecLabel}
                </div>
                <p className="mt-1 sm:mt-1.5 text-xs sm:text-sm font-semibold text-navy-950">{product.thickness || "—"}</p>
              </div>
              <div className="col-span-2 sm:col-span-1 bg-white p-3 sm:p-4 rounded-xl border border-stone-200">
                <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs text-slate-500 uppercase tracking-wider font-semibold">
                  <Package className="w-3.5 h-3.5 text-gold-600 shrink-0" />
                  {tertiarySpecLabel}
                </div>
                <p className="mt-1 sm:mt-1.5 text-xs sm:text-sm font-semibold text-navy-950">{product.cartonCoverage || "—"}</p>
              </div>
            </div>

            {/* Colors / Variants / Applications */}
            <div className="bg-white p-5 rounded-2xl border border-stone-200 space-y-4">
              {product.colors.length > 0 && (
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-navy-900 mb-2">
                    {isTile ? "Available Colors & Tones" : "Options & Finishes"}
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
              )}
              {product.finishes.length > 0 && (
                <div className={product.colors.length > 0 ? "pt-3 border-t border-stone-100" : ""}>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-navy-900 mb-2">
                    {isTile ? "Surface Finishes" : "Available Models / Configurations"}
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
              )}
              {product.applications.length > 0 && (
                <div className={product.colors.length > 0 || product.finishes.length > 0 ? "pt-3 border-t border-stone-100" : ""}>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-navy-900 mb-2">
                    Recommended Applications
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {product.applications.map((app) =>
                      isTile ? (
                        <Link
                          key={app}
                          href={`/surfaces/${toSurfaceSlug(app)}`}
                          className="btn-showroom btn-showroom-outline px-3.5 py-1.5 rounded-full border border-stone-300 bg-white text-navy-900 text-xs font-semibold"
                        >
                          <span>{app}</span>
                        </Link>
                      ) : (
                        <span
                          key={app}
                          className="px-3.5 py-1.5 rounded-full border border-stone-300 bg-stone-50 text-navy-900 text-xs font-semibold"
                        >
                          {app}
                        </span>
                      )
                    )}
                  </div>
                </div>
              )}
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
                  setInquiryDefaultType(isTile ? "Request a Sample" : "Request a Quote");
                  setInquiryOpen(true);
                }}
                className="group btn-showroom btn-showroom-gold flex-1 min-w-[170px] inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-gold-500 text-navy-950 font-bold text-xs uppercase tracking-wider hover:bg-gold-400 shadow-md"
              >
                <Sparkles className="w-4 h-4 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12" />
                <span>{isTile ? "Request a Sample" : "Request a Quote"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setInquiryDefaultType(isTile ? "Enquire About This Tile" : "Request Datasheet / Specs");
                  setInquiryOpen(true);
                }}
                className="group btn-showroom btn-showroom-outline flex-1 min-w-[170px] inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl border border-stone-300 bg-white text-navy-950 font-bold text-xs uppercase tracking-wider shadow-xs"
              >
                <Mail className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                <span>{isTile ? "Enquire About This Tile" : "Request Datasheet"}</span>
              </button>
              {effectiveCatalogIsDirect ? (
                <a
                  href={effectiveCatalogHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group btn-showroom btn-showroom-outline inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl border border-stone-300 bg-white text-navy-900 font-semibold text-xs uppercase tracking-wider shadow-xs"
                >
                  <FileDown className="w-4 h-4 text-gold-600 transition-transform duration-200 group-hover:translate-y-0.5" />
                  <span>{product.brochurePdfUrl ? "Download Datasheet" : "Download Catalog"}</span>
                </a>
              ) : (
                <Link
                  href={effectiveCatalogHref}
                  className="group btn-showroom btn-showroom-outline inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl border border-stone-300 bg-white text-navy-900 font-semibold text-xs uppercase tracking-wider shadow-xs"
                >
                  <FileDown className="w-4 h-4 text-gold-600 transition-transform duration-200 group-hover:translate-y-0.5" />
                  <span>Download Catalog</span>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Features Section — Tile 9 Standards for tiles, Dynamic Highlights for non-tiles */}
        {isTile ? (
        <section className="mt-10 sm:mt-14 relative overflow-hidden bg-gradient-to-br from-white via-[#fcfaf6] to-[#f4efe4] rounded-2xl sm:rounded-3xl border border-[#e3d9c6] px-4 sm:px-10 py-7 sm:py-12 shadow-sm">
          {/* Subtle architectural top accent line matched to logo navy & gold */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-navy-900 via-gold-500 to-navy-900 opacity-85"
          />

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-6 sm:mb-9 pb-4 sm:pb-6 border-b border-[#e5dccb]">
            <div>
              <span className="inline-flex items-center gap-2 text-[10px] sm:text-[12px] font-semibold uppercase tracking-[0.18em] sm:tracking-[0.2em] text-gold-600">
                <span className="w-5 sm:w-7 h-[2px] bg-gold-500 rounded-full" />
                Discover The Power Of Features
              </span>
              <h2 className="font-display text-2xl sm:text-[38px] font-semibold text-navy-950 mt-1.5 sm:mt-2 leading-[1.2] tracking-tight">
                Our Features
              </h2>
              <p className="mt-1.5 sm:mt-2 text-xs sm:text-[15px] text-slate-600 max-w-xl">
                Engineered performance attributes built into every calibrated tile for lasting residential and commercial spaces.
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 sm:gap-2 self-start sm:self-auto px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-full bg-white border border-gold-300/70 text-[11px] sm:text-xs font-semibold text-navy-900 shadow-2xs shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gold-500" />
              <span>9 Architectural Standards</span>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-5">
            {getOurFeatures(product).map((feat) => {
              const isSelected = activeFeatureInfo === feat.id;
              return (
                <button
                  key={feat.id}
                  type="button"
                  onClick={() =>
                    setActiveFeatureInfo((prev) => (prev === feat.id ? null : feat.id))
                  }
                  aria-expanded={isSelected}
                  className={`group/feat relative text-left flex flex-col sm:flex-row items-start gap-2.5 sm:gap-4 p-3 sm:p-5 rounded-xl sm:rounded-2xl border transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500/40 ${
                    isSelected
                      ? "bg-gold-50 border-gold-500 shadow-md -translate-y-0.5"
                      : "bg-white/95 border-[#e5dccb] hover:bg-gold-50/70 hover:border-gold-400 hover:shadow-md hover:-translate-y-0.5"
                  }`}
                >
                  {/* Icon pedestal */}
                  <div
                    className={`w-10 h-10 sm:w-14 sm:h-14 p-2 sm:p-3 rounded-lg sm:rounded-xl border flex items-center justify-center shrink-0 transition-all duration-300 ${
                      isSelected
                        ? "bg-gold-100 border-gold-500 scale-105"
                        : "bg-gold-50 border-gold-300/60 group-hover/feat:bg-gold-100 group-hover/feat:border-gold-400 group-hover/feat:scale-105"
                    }`}
                  >
                    <OurFeatureIcon id={feat.id} />
                  </div>

                  {/* Feature copy */}
                  <div className="min-w-0 flex-1 space-y-1 sm:space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-1 sm:gap-2">
                      <h3 className="font-display text-[12px] sm:text-[15px] font-semibold uppercase tracking-[0.04em] sm:tracking-[0.06em] text-navy-950 leading-snug">
                        {feat.title}
                      </h3>
                      <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full bg-gold-100 border border-gold-300/70 text-[10px] font-semibold uppercase tracking-wider text-gold-700 whitespace-nowrap">
                        {feat.badge}
                      </span>
                    </div>
                    <p className="text-[10px] sm:text-[13px] text-slate-600 leading-snug sm:leading-relaxed line-clamp-2 sm:line-clamp-none">
                      {isSelected ? feat.info : feat.summary}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
        ) : product.features.length > 0 ? (
        <section className="mt-10 sm:mt-12 bg-white rounded-2xl border border-[#e3d9c6] px-5 sm:px-8 py-7 sm:py-9 shadow-xs">
          <div className="mb-5 pb-4 border-b border-stone-100">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-600">
              Key Highlights
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-navy-950 mt-1">
              Product Features &amp; Capabilities
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {product.features.map((feat) => (
              <div
                key={feat}
                className="flex items-start gap-3 p-4 rounded-xl bg-stone-50 border border-stone-200"
              >
                <CheckCircle2 className="w-5 h-5 text-gold-600 shrink-0 mt-0.5" />
                <span className="text-sm font-medium text-navy-950 leading-snug">{feat}</span>
              </div>
            ))}
          </div>
        </section>
        ) : null}

        {/* Material & Technical Specifications */}
        <div className="mt-6 sm:mt-8 bg-white rounded-2xl border border-[#e3d9c6] overflow-hidden shadow-xs">
          <div className="flex items-center justify-between flex-wrap gap-3 px-4 sm:px-8 py-4 sm:py-5 bg-gradient-to-r from-navy-50 to-white border-b border-stone-200">
            <div className="flex items-center flex-wrap gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 sm:px-4 sm:py-1.5 rounded-lg bg-navy-900 text-gold-300 text-[10px] sm:text-xs font-semibold uppercase tracking-[0.12em]">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Specification
              </span>
              <h2 className="font-display text-lg sm:text-2xl font-semibold text-navy-950">
                Material &amp; Technical Specifications
              </h2>
            </div>
            <Link
              href="/services"
              className="text-xs font-semibold text-gold-600 hover:text-navy-900 transition-colors underline underline-offset-4"
            >
              PACARD Architectural &amp; Trade Services →
            </Link>
          </div>
          <dl className="grid grid-cols-1 md:grid-cols-2 divide-y divide-stone-100 px-4 sm:px-8 py-2 sm:py-3">
            {Object.entries(product.specifications).map(([key, val], idx) => (
              <div
                key={key}
                className={`py-3 sm:py-3.5 md:px-4 flex items-center justify-between gap-4 text-[13px] sm:text-[15px] rounded-md ${
                  Math.floor(idx / 2) % 2 === 0 ? "bg-navy-50/45" : "bg-transparent"
                }`}
              >
                <dt className="font-semibold text-navy-950">{key}</dt>
                <dd className="text-slate-600 text-right font-normal">{val}</dd>
              </div>
            ))}
          </dl>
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
                    className="btn-showroom btn-showroom-gold px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider"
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
        productTemplateType={product.productTemplateType || "tile"}
        defaultType={inquiryDefaultType}
      />
    </div>
  );
}
