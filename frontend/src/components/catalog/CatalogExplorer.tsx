"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Box,
  Eye,
  FileDown,
  FileText,
  Grid,
  Layers,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import type { CatalogDocument, Category, PagedResponse, Product, SiteContentBlock } from "@/lib/types";
import { fetchProductsPage } from "@/lib/api";
import { BackButton } from "@/components/BackButton";
import { TileImage } from "@/components/TileImage";
import { PaginationBar } from "@/components/PaginationBar";
import { CenterTileLoader } from "@/components/CenterTileLoader";
import { NotebookFlipbook } from "./NotebookFlipbook";

const CATALOG_PAGE_SIZE = 15;

interface CatalogExplorerProps {
  categories: Category[];
  initialPage: PagedResponse<Product>;
  catalogs: CatalogDocument[];
  initialCategorySlug?: string;
  headerBlock?: SiteContentBlock | null;
}

type ViewMode = "flipbook" | "grid" | "pdfs";

export function CatalogExplorer({
  categories,
  initialPage,
  catalogs,
  initialCategorySlug = "all",
  headerBlock = null,
}: CatalogExplorerProps) {
  let headerMeta: {
    description?: string;
    categoriesLabel?: string;
    designsLabel?: string;
    pdfsLabel?: string;
    flipbookLabel?: string;
    flipbookTitle?: string;
  } = {};
  if (headerBlock?.contentJson) {
    try {
      headerMeta = JSON.parse(headerBlock.contentJson);
    } catch {
      headerMeta = {};
    }
  }
  const workspaceRef = useRef<HTMLElement>(null);
  const isFirstFilterRef = useRef(true);

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategorySlug);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("flipbook");
  const [paged, setPaged] = useState<PagedResponse<Product>>(initialPage);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [modalPreviewRepeat, setModalPreviewRepeat] = useState(false);
  const [previewPdf, setPreviewPdf] = useState<CatalogDocument | null>(null);

  const activeCategoryObj = useMemo(
    () => categories.find((c) => c.slug === selectedCategory) || null,
    [categories, selectedCategory]
  );

  const totalCatalogDesigns = useMemo(
    () => categories.reduce((sum, c) => sum + (c.productCount || 0), 0) || initialPage.totalRecords,
    [categories, initialPage.totalRecords]
  );

  useEffect(() => {
    setPaged(initialPage);
    setSelectedCategory(initialCategorySlug);
    isFirstFilterRef.current = true;
  }, [initialPage, initialCategorySlug]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery), 280);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const loadCatalogPage = useCallback(
    async (pageNumber: number, categorySlug: string, q: string, scrollToTop = false) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetchProductsPage({
          pageNumber,
          pageSize: CATALOG_PAGE_SIZE,
          categorySlug,
          q: q || undefined,
          sortBy: "Id",
          sortDirection: "ASC",
        });
        setPaged(res);

        if (typeof window !== "undefined") {
          const url = new URL(window.location.href);
          if (categorySlug && categorySlug !== "all") url.searchParams.set("category", categorySlug);
          else url.searchParams.delete("category");
          if (res.pageNumber > 1) url.searchParams.set("page", String(res.pageNumber));
          else url.searchParams.delete("page");
          window.history.replaceState(null, "", url.pathname + url.search);
        }

        if (scrollToTop && workspaceRef.current) {
          workspaceRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load catalog designs.");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (isFirstFilterRef.current) {
      isFirstFilterRef.current = false;
      return;
    }
    loadCatalogPage(1, selectedCategory, debouncedSearch);
  }, [selectedCategory, debouncedSearch, loadCatalogPage]);

  const handleCategoryChange = (slug: string) => {
    setSelectedCategory(slug);
  };

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
  };

  const handlePageChange = (nextPage: number) => {
    loadCatalogPage(nextPage, selectedCategory, debouncedSearch, true);
  };

  return (
    <div className="bg-stone-50 min-h-screen pb-16 sm:pb-20">
      {/* Divya Traders Architectural Header Band matched to Logo Navy & Gold */}
      <section className="relative bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 text-white py-9 sm:py-14 border-b border-gold-500/30 overflow-hidden">
        {/* Subtle twin architectural chevron lines */}
        <svg
          viewBox="0 0 1440 420"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none opacity-25"
        >
          <polyline points="1080,-20 760,210 1080,440" fill="none" stroke="#C1993E" strokeWidth="1.5" />
          <polyline points="1240,-20 920,210 1240,440" fill="none" stroke="#D5B464" strokeWidth="1.2" />
        </svg>

        <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="mb-4 sm:mb-5">
            <BackButton
              fallbackHref="/"
              variant="outline"
              className="!bg-white/10 !border-gold-400/45 !text-white hover:!bg-gold-500 hover:!text-navy-950 !rounded-lg"
            />
          </div>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6">
            <div>
              <span className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-gold-300">
                <span className="w-2 h-2 rounded-xs bg-gold-500" />
                {headerBlock?.subtitle || "COLLECTION 2026"}
              </span>
              <h1 className="font-display text-2xl sm:text-5xl font-bold uppercase tracking-tight text-white mt-1.5 sm:mt-2">
                {headerBlock?.title || "ARCHITECTURAL CATALOG"}
              </h1>
              {headerMeta.description && (
                <p className="mt-2 text-stone-200/90 max-w-2xl text-xs sm:text-base leading-relaxed">
                  {headerMeta.description}
                </p>
              )}
            </div>

            {/* Minimalist Architectural KPIs */}
            <div className="flex items-center justify-between sm:justify-start gap-4 sm:gap-6 bg-navy-950/60 border border-gold-500/30 rounded-xl px-4 py-3 sm:px-6 sm:py-4 backdrop-blur-xs shrink-0">
              <div>
                <p className="text-xl sm:text-2xl font-display font-bold text-white">{categories.length}</p>
                <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.16em] text-stone-300">
                  {headerMeta.categoriesLabel || "Collections"}
                </p>
              </div>
              <div className="h-8 sm:h-9 w-px bg-gold-500/25" />
              <div>
                <p className="text-xl sm:text-2xl font-display font-bold text-gold-400">{totalCatalogDesigns}</p>
                <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.16em] text-stone-300">
                  {headerMeta.designsLabel || "Surface Designs"}
                </p>
              </div>
              <div className="h-8 sm:h-9 w-px bg-gold-500/25" />
              <div>
                <p className="text-xl sm:text-2xl font-display font-bold text-white">{catalogs.length}</p>
                <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.16em] text-stone-300">
                  {headerMeta.pdfsLabel || "PDF Editions"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Category Filter & Mode Bar */}
      <section className="sticky top-[64px] lg:top-[74px] z-30 bg-white/95 backdrop-blur-md border-b border-stone-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-3.5">
          {/* Top Row: Search + View Mode Toggle */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search designs by code (DT-MB-101), name, finish..."
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-neutral-50 border border-neutral-300 focus:outline-none focus:border-[#111111] focus:bg-white transition-all"
              />
            </div>

            <div className="inline-flex items-center bg-neutral-100 p-1 border border-neutral-200 self-start md:self-auto">
              <button
                type="button"
                onClick={() => setViewMode("flipbook")}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition-all ${
                  viewMode === "flipbook"
                    ? "bg-[#111111] text-white"
                    : "text-neutral-600 hover:text-[#111111]"
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                Lookbook Flipbook
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition-all ${
                  viewMode === "grid"
                    ? "bg-[#111111] text-white"
                    : "text-neutral-600 hover:text-[#111111]"
                }`}
              >
                <Grid className="w-3.5 h-3.5" />
                Spec Grid
              </button>
              <button
                type="button"
                onClick={() => setViewMode("pdfs")}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition-all ${
                  viewMode === "pdfs"
                    ? "bg-[#111111] text-white"
                    : "text-neutral-600 hover:text-[#111111]"
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                PDF Dossiers
              </button>
            </div>
          </div>

          {/* Category Pills Row */}
          {viewMode !== "pdfs" && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              <button
                type="button"
                onClick={() => handleCategoryChange("all")}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-all border ${
                  selectedCategory === "all"
                    ? "bg-[#111111] text-white border-[#111111]"
                    : "bg-white text-[#111111] border-neutral-300 hover:border-[#111111]"
                }`}
              >
                <span>All Collections</span>
                <span
                  className={`px-1.5 py-0.5 text-[10px] font-mono ${
                    selectedCategory === "all"
                      ? "bg-[#D61F26] text-white font-bold"
                      : "bg-neutral-100 text-neutral-700"
                  }`}
                >
                  {totalCatalogDesigns}
                </span>
              </button>

              {categories.map((cat) => {
                const count = cat.productCount;
                const active = selectedCategory === cat.slug;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategoryChange(cat.slug)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-all border ${
                      active
                        ? "bg-[#111111] text-white border-[#111111]"
                        : "bg-white text-[#111111] border-neutral-300 hover:border-[#111111]"
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span
                      className={`px-1.5 py-0.5 text-[10px] font-mono ${
                        active
                          ? "bg-[#D61F26] text-white font-bold"
                          : "bg-neutral-100 text-neutral-700"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Main Catalog Workspace */}
      <section ref={workspaceRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 scroll-mt-36 space-y-6">
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        {viewMode === "flipbook" && (
          <div className="relative space-y-6">
            {loading && (
              <div className="absolute inset-0 z-30 flex items-center justify-center bg-white/75 backdrop-blur-[1px] pointer-events-none">
                <CenterTileLoader compact label="Loading Page..." />
              </div>
            )}
            <NotebookFlipbook
              categoryName={activeCategoryObj ? activeCategoryObj.name : headerMeta.flipbookTitle || "SHOWROOM"}
              flipbookLabel={headerMeta.flipbookLabel}
              categoryDescription={activeCategoryObj?.description}
              categoryCoverUrl={activeCategoryObj?.imageUrl}
              products={paged.items}
              onSelectProduct={(prod) => {
                setModalPreviewRepeat(false);
                setSelectedProduct(prod);
              }}
            />
            {paged.totalRecords > 0 && (
              <PaginationBar
                pageNumber={paged.pageNumber}
                pageSize={CATALOG_PAGE_SIZE}
                totalRecords={paged.totalRecords}
                totalPages={paged.totalPages}
                hasPreviousPage={paged.hasPreviousPage}
                hasNextPage={paged.hasNextPage}
                loading={loading}
                onPageChange={handlePageChange}
                itemLabel="designs"
              />
            )}
          </div>
        )}

        {viewMode === "grid" && (
          <div className="space-y-6 relative">
            {loading && (
              <div className="absolute inset-0 z-30 flex items-start justify-center pt-20 bg-white/75 backdrop-blur-[1px] pointer-events-none">
                <CenterTileLoader compact label="Loading Designs..." />
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-neutral-600">
              <p>
                Showing{" "}
                <span className="font-bold text-[#111111]">
                  {paged.totalRecords === 0 ? 0 : (paged.pageNumber - 1) * CATALOG_PAGE_SIZE + 1}–
                  {Math.min(paged.pageNumber * CATALOG_PAGE_SIZE, paged.totalRecords)}
                </span>{" "}
                of <span className="font-bold text-[#111111]">{paged.totalRecords}</span> designs
                {activeCategoryObj ? ` in ${activeCategoryObj.name}` : ""}
              </p>
              <button
                type="button"
                onClick={() => setViewMode("flipbook")}
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#D61F26] hover:underline"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Open Lookbook Flipbook
              </button>
            </div>

            {paged.items.length === 0 ? (
              <div className="bg-white border border-neutral-200 p-14 text-center">
                <p className="text-neutral-600">No tile designs match your current filter.</p>
              </div>
            ) : (
              <div
                className={`grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5 transition-opacity duration-200 ${
                  loading ? "opacity-55" : ""
                }`}
              >
                {paged.items.map((tile) => (
                  <div
                    key={tile.id}
                    className="group bg-white rounded-xl border border-stone-200 hover:border-gold-500 overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col"
                  >
                    <div
                      onClick={() => {
                        setModalPreviewRepeat(false);
                        setSelectedProduct(tile);
                      }}
                      className="relative aspect-square sm:aspect-[4/3] bg-stone-100 overflow-hidden cursor-pointer"
                    >
                      <TileImage
                        src={tile.primaryImageUrl}
                        alt={tile.name}
                        hdWidth={720}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/20 pointer-events-none" />

                      {/* PRO DETAILING top-left mark (PDF style) */}
                      <div className="absolute top-3 left-3 z-20 text-white">
                        <span className="block w-2 h-2 bg-white mb-1" />
                        <span className="text-[9px] font-bold uppercase tracking-wider leading-none block">
                          PRO DETAILING
                        </span>
                      </div>

                      {/* Product code bottom-left */}
                      <span className="absolute bottom-3 left-3 z-20 px-2 py-0.5 bg-[#111111]/90 text-white text-[10px] font-mono tracking-wider">
                        {tile.productCode}
                      </span>

                      {tile.isOutOfStock && (
                        <span className="absolute top-3 right-3 z-20 px-2 py-0.5 bg-[#D61F26] text-white text-[9px] font-bold uppercase tracking-wider">
                          Out of Stock
                        </span>
                      )}
                      {tile.show360View && (
                        <Link
                          href={`/products/${tile.slug}/360`}
                          onClick={(e) => e.stopPropagation()}
                          className="absolute bottom-2 right-2 sm:bottom-3 sm:right-3 z-20 inline-flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md bg-gold-500 text-navy-950 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider hover:bg-gold-400 transition-colors"
                        >
                          <Box className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                          <span>360°</span>
                        </Link>
                      )}
                    </div>

                    {/* Spec Sheet Card Body */}
                    <div className="p-2.5 sm:p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-1 sm:gap-2">
                          <p className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider sm:tracking-[0.18em] text-gold-600 truncate">
                            {tile.categoryName}
                          </p>
                          <span className="text-[9px] sm:text-[10px] font-mono text-slate-500 shrink-0 hidden sm:inline">{tile.thickness}</span>
                        </div>
                        <h3 className="font-display text-[14px] sm:text-lg font-bold tracking-tight text-navy-950 border-b border-navy-900/15 pb-1 sm:pb-1.5 mt-0.5 sm:mt-1 line-clamp-1">
                          {tile.name}
                        </h3>

                        <div className="mt-1.5 sm:mt-2.5 grid grid-cols-2 gap-1.5 sm:gap-2 text-[10px] sm:text-[11px] text-slate-600">
                          <div>
                            <span className="block text-[8px] sm:text-[9px] uppercase tracking-wider text-slate-400">
                              Sizes
                            </span>
                            <span className="font-semibold text-navy-950 line-clamp-1">
                              {tile.dimensions.split("/")[0].trim()}
                            </span>
                          </div>
                          <div>
                            <span className="block text-[8px] sm:text-[9px] uppercase tracking-wider text-slate-400">
                              Surface
                            </span>
                            <span className="font-semibold text-navy-950 line-clamp-1">
                              {tile.finishes[0] || "Porcelain"}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-2.5 sm:mt-3.5 pt-2 sm:pt-3 border-t border-stone-100 flex items-center justify-between gap-1.5 sm:gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setModalPreviewRepeat(false);
                            setSelectedProduct(tile);
                          }}
                          className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-navy-900 hover:text-gold-600"
                        >
                          <Eye className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                          <span className="sm:hidden">Spec</span>
                          <span className="hidden sm:inline">Spec Sheet</span>
                        </button>
                        <Link
                          href={`/products/${tile.slug}`}
                          className="inline-flex items-center gap-0.5 sm:gap-1 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-gold-600 hover:text-navy-900"
                        >
                          Details
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {paged.totalRecords > 0 && (
              <PaginationBar
                pageNumber={paged.pageNumber}
                pageSize={CATALOG_PAGE_SIZE}
                totalRecords={paged.totalRecords}
                totalPages={paged.totalPages}
                hasPreviousPage={paged.hasPreviousPage}
                hasNextPage={paged.hasNextPage}
                loading={loading}
                onPageChange={handlePageChange}
                itemLabel="designs"
              />
            )}
          </div>
        )}

        {viewMode === "pdfs" && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-7">
            {catalogs.map((doc) => {
              const downloadUrl = `/api/catalogs/${doc.id}/download`;
              return (
                <div
                  key={doc.id}
                  className="bg-white rounded-xl border border-stone-200 hover:border-gold-500 overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col"
                >
                  <div className="relative aspect-[4/3] sm:aspect-[16/10] bg-navy-950 overflow-hidden">
                    <img
                      src={doc.coverImageUrl || "/images/hero-marble-living.jpg"}
                      alt={doc.title}
                      className="w-full h-full object-cover opacity-80"
                    />
                    <span className="absolute top-2 left-2 sm:top-3 sm:left-3 px-2 py-0.5 sm:px-3 sm:py-1 rounded-xs bg-navy-950/90 text-gold-300 text-[8px] sm:text-[10px] font-bold uppercase tracking-[0.16em] border-l-2 border-gold-500">
                      {doc.edition}
                    </span>
                  </div>
                  <div className="p-3 sm:p-6 flex-1 flex flex-col">
                    <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider sm:tracking-[0.2em] text-gold-600 truncate">
                      {doc.categoryTag}
                    </span>
                    <h2 className="font-display text-[15px] sm:text-xl font-bold tracking-tight text-navy-950 mt-0.5 sm:mt-1 line-clamp-2 sm:line-clamp-none">
                      {doc.title}
                    </h2>
                    <p className="mt-1 sm:mt-2 text-[11px] sm:text-sm text-slate-600 leading-snug sm:leading-relaxed flex-1 line-clamp-2 sm:line-clamp-none">
                      {doc.description}
                    </p>
                    <div className="mt-2 sm:mt-4 pt-2 sm:pt-3 border-t border-stone-100 flex items-center justify-between text-[10px] sm:text-xs font-mono text-slate-500">
                      <span>{doc.pageCount}p</span>
                      <span className="truncate">{doc.fileSizeLabel}</span>
                    </div>
                    <div className="mt-2.5 sm:mt-4 flex flex-col sm:flex-row gap-1.5 sm:gap-2.5">
                      <button
                        type="button"
                        onClick={() => setPreviewPdf(doc)}
                        className="btn-showroom btn-showroom-outline flex-1 inline-flex items-center justify-center gap-1 py-2 px-2 sm:py-2.5 sm:px-3 border border-stone-300 bg-white text-navy-950 text-[10px] sm:text-xs font-bold uppercase tracking-wider rounded-lg"
                      >
                        <Eye className="w-3.5 h-3.5 text-gold-600" />
                        <span>View</span>
                      </button>
                      <a
                        href={downloadUrl}
                        download
                        className="btn-showroom btn-showroom-gold flex-1 inline-flex items-center justify-center gap-1 py-2 px-2 sm:py-2.5 sm:px-3 text-[10px] sm:text-xs font-bold uppercase tracking-wider rounded-lg"
                      >
                        <FileDown className="w-3.5 h-3.5" />
                        <span>PDF</span>
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Architectural Pro Detailing Quick Spec Modal */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="bg-white shadow-2xl border border-neutral-300 w-full max-w-4xl overflow-hidden grid grid-cols-1 md:grid-cols-2 max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Left: Tile Swatch / 2×2 Laid Wall View */}
            <div className="relative bg-neutral-100 flex flex-col justify-between p-4 min-h-[280px] border-b md:border-b-0 md:border-r border-neutral-200">
              <div className="relative flex-1 overflow-hidden border border-neutral-300 bg-white">
                {modalPreviewRepeat ? (
                  <div className="grid grid-cols-2 grid-rows-2 w-full h-full min-h-[280px]">
                    {[0, 1, 2, 3].map((k) => (
                      <img
                        key={k}
                        src={selectedProduct.primaryImageUrl}
                        alt={selectedProduct.name}
                        className="w-full h-full object-cover border border-neutral-200/60"
                      />
                    ))}
                  </div>
                ) : (
                  <TileImage
                    src={selectedProduct.primaryImageUrl}
                    alt={selectedProduct.name}
                    hdWidth={1400}
                    priority
                    className="w-full h-full object-cover min-h-[280px]"
                  />
                )}
                <div className="absolute top-3 left-3 z-20 text-white drop-shadow">
                  <span className="block w-2 h-2 bg-white mb-1" />
                  <span className="text-[9px] font-bold uppercase tracking-wider block">
                    PRO DETAILING
                  </span>
                </div>
                <span className="absolute bottom-3 left-3 z-20 px-2.5 py-1 bg-[#111111]/90 text-white text-xs font-mono">
                  {selectedProduct.productCode}
                </span>
                {selectedProduct.isOutOfStock && (
                  <span className="absolute top-3 right-3 z-20 px-2.5 py-1 bg-[#D61F26] text-white text-[10px] font-bold uppercase tracking-wider">
                    Out of Stock
                  </span>
                )}
              </div>

              <div className="mt-3 flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setModalPreviewRepeat(false)}
                  className={`px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider border transition-colors ${
                    !modalPreviewRepeat
                      ? "bg-[#111111] text-white border-[#111111]"
                      : "bg-white text-[#111111] border-neutral-300"
                  }`}
                >
                  Single Swatch
                </button>
                <button
                  type="button"
                  onClick={() => setModalPreviewRepeat(true)}
                  className={`inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider border transition-colors ${
                    modalPreviewRepeat
                      ? "bg-[#111111] text-white border-[#111111]"
                      : "bg-white text-[#111111] border-neutral-300"
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  2×2 Laid Wall View
                </button>
              </div>
            </div>

            {/* Right: Collection 2026 Spec Sheet */}
            <div className="p-6 sm:p-7 flex flex-col justify-between overflow-y-auto">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#D61F26]">
                        <Sparkles className="w-3 h-3" />
                        {selectedProduct.categoryName}
                      </span>
                      {selectedProduct.isOutOfStock ? (
                        <span className="px-2 py-0.5 bg-red-50 border border-red-200 text-[#D61F26] text-[10px] font-bold uppercase">
                          Out of Stock
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 bg-neutral-100 border border-neutral-300 text-[#111111] text-[10px] font-bold uppercase">
                          In Stock
                        </span>
                      )}
                    </div>
                    <h2 className="font-sans text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-[#111111] mt-1">
                      {selectedProduct.name}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(null)}
                    className="p-1.5 text-neutral-400 hover:text-[#111111] hover:bg-neutral-100"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <p className="mt-3 text-sm text-neutral-600 leading-relaxed">
                  {selectedProduct.description || selectedProduct.shortDescription}
                </p>

                <dl className="mt-5 grid grid-cols-2 gap-3 text-xs border-y border-neutral-200 py-4">
                  <div>
                    <dt className="text-neutral-400 uppercase tracking-wider text-[10px] font-bold">Sizes</dt>
                    <dd className="font-bold text-[#111111] mt-0.5">{selectedProduct.dimensions}</dd>
                  </div>
                  <div>
                    <dt className="text-neutral-400 uppercase tracking-wider text-[10px] font-bold">Thickness</dt>
                    <dd className="font-bold text-[#111111] mt-0.5">{selectedProduct.thickness}</dd>
                  </div>
                  <div>
                    <dt className="text-neutral-400 uppercase tracking-wider text-[10px] font-bold">Carton Coverage</dt>
                    <dd className="font-bold text-[#111111] mt-0.5">{selectedProduct.cartonCoverage}</dd>
                  </div>
                  <div>
                    <dt className="text-neutral-400 uppercase tracking-wider text-[10px] font-bold">Surface Finish</dt>
                    <dd className="font-bold text-[#111111] mt-0.5">
                      {selectedProduct.finishes.join(", ") || "Porcelain"}
                    </dd>
                  </div>
                </dl>

                {/* Staggered Plank/Tile Pattern Strip Preview */}
                <div className="mt-4 space-y-1">
                  {[0, 1, 2].map((row) => (
                    <div
                      key={row}
                      className={`h-4 overflow-hidden border border-neutral-200 ${
                        row % 2 === 0 ? "mr-6" : "ml-6"
                      }`}
                    >
                      <img
                        src={selectedProduct.primaryImageUrl}
                        alt={selectedProduct.name}
                        className="w-full h-full object-cover"
                        style={{ objectPosition: `${(row * 31) % 100}% 50%` }}
                      />
                    </div>
                  ))}
                </div>

                {selectedProduct.applications.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {selectedProduct.applications.map((app) => (
                      <span
                        key={app}
                        className="px-2.5 py-1 bg-neutral-100 border border-neutral-200 text-[#111111] text-[10px] font-bold uppercase tracking-wider"
                      >
                        {app}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-6 flex flex-wrap gap-2.5">
                {selectedProduct.show360View && (
                  <Link
                    href={`/products/${selectedProduct.slug}/360`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 bg-[#D61F26] text-white text-xs font-bold uppercase tracking-wider hover:bg-red-700 transition-colors"
                  >
                    <Box className="w-4 h-4" />
                    <span>360° Room View</span>
                  </Link>
                )}
                <Link
                  href={`/products/${selectedProduct.slug}`}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 bg-[#111111] text-white text-xs font-bold uppercase tracking-wider hover:bg-neutral-800 transition-colors"
                >
                  <span>Full Product Page</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PDF Dossier Preview Modal */}
      {previewPdf && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white shadow-2xl w-full max-w-5xl h-[86vh] flex flex-col overflow-hidden border border-neutral-300">
            <div className="px-6 py-4 bg-[#0B0B0B] border-b border-neutral-800 text-white flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#D61F26] font-bold">
                  {previewPdf.edition}
                </p>
                <h3 className="font-sans text-xl font-extrabold uppercase tracking-tight">
                  {previewPdf.title}
                </h3>
              </div>
              <div className="flex items-center gap-3">
                <a
                  href={`/api/catalogs/${previewPdf.id}/download`}
                  download
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#D61F26] text-white text-xs font-bold uppercase tracking-wider hover:bg-red-700 transition-colors"
                >
                  <FileDown className="w-4 h-4" />
                  Download PDF
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewPdf(null)}
                  className="p-1.5 text-neutral-400 hover:text-white hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <iframe
              src={`/api/catalogs/${previewPdf.id}/download`}
              title={previewPdf.title}
              className="flex-1 w-full bg-neutral-100"
            />
          </div>
        </div>
      )}
    </div>
  );
}
