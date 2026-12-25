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
    <div className="bg-stone-50 min-h-screen pb-20">
      {/* Mysurface-inspired Architectural Catalog Header */}
      <section className="bg-navy-950 text-white py-12 sm:py-14 border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-4">
            <BackButton fallbackHref="/" variant="light" />
          </div>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              {headerBlock?.subtitle && (
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gold-400">
                  <Sparkles className="w-4 h-4" />
                  {headerBlock.subtitle}
                </span>
              )}
              {headerBlock?.title && (
                <h1 className="font-display text-4xl sm:text-5xl font-semibold mt-2">
                  {headerBlock.title}
                </h1>
              )}
              {headerMeta.description && (
                <p className="mt-2.5 text-stone-300 max-w-2xl text-sm sm:text-base">
                  {headerMeta.description}
                </p>
              )}
            </div>

            {/* Summary KPIs (Mysurface style) */}
            <div className="flex items-center gap-6 bg-white/5 border border-white/10 rounded-2xl px-6 py-4 shrink-0">
              <div>
                <p className="text-2xl font-display font-semibold text-gold-400">{categories.length}</p>
                {headerMeta.categoriesLabel && (
                  <p className="text-[11px] uppercase tracking-wider text-stone-300">{headerMeta.categoriesLabel}</p>
                )}
              </div>
              <div className="h-9 w-px bg-white/15" />
              <div>
                <p className="text-2xl font-display font-semibold text-white">{totalCatalogDesigns}</p>
                {headerMeta.designsLabel && (
                  <p className="text-[11px] uppercase tracking-wider text-stone-300">{headerMeta.designsLabel}</p>
                )}
              </div>
              <div className="h-9 w-px bg-white/15" />
              <div>
                <p className="text-2xl font-display font-semibold text-gold-400">{catalogs.length}</p>
                {headerMeta.pdfsLabel && (
                  <p className="text-[11px] uppercase tracking-wider text-stone-300">{headerMeta.pdfsLabel}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Category Pills & Search Toolbar (Mysurface style) */}
      <section className="sticky top-[80px] z-30 bg-white/95 backdrop-blur-md border-b border-stone-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-3.5">
          {/* Top Row: Search + View Mode Toggle */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search designs by code (DT-MB-101), name, finish..."
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-stone-100/90 border border-stone-200 rounded-full focus:outline-none focus:ring-2 focus:ring-gold-500/50 focus:bg-white transition-all"
              />
            </div>

            <div className="inline-flex items-center rounded-full bg-stone-100 p-1 border border-stone-200 self-start md:self-auto">
              <button
                type="button"
                onClick={() => setViewMode("flipbook")}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  viewMode === "flipbook"
                    ? "bg-navy-900 text-white shadow-xs"
                    : "text-slate-600 hover:text-navy-900"
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                Notebook Flipbook
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  viewMode === "grid"
                    ? "bg-navy-900 text-white shadow-xs"
                    : "text-slate-600 hover:text-navy-900"
                }`}
              >
                <Grid className="w-3.5 h-3.5" />
                Design Grid
              </button>
              <button
                type="button"
                onClick={() => setViewMode("pdfs")}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  viewMode === "pdfs"
                    ? "bg-navy-900 text-white shadow-xs"
                    : "text-slate-600 hover:text-navy-900"
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                PDF Dossiers
              </button>
            </div>
          </div>

          {/* Category Pills Row (Mysurface style with counts) */}
          {viewMode !== "pdfs" && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              <button
                type="button"
                onClick={() => handleCategoryChange("all")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                  selectedCategory === "all"
                    ? "bg-navy-900 text-white border-navy-900 shadow-xs"
                    : "bg-white text-navy-900 border-stone-200 hover:bg-stone-100"
                }`}
              >
                <span>All Categories</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                    selectedCategory === "all"
                      ? "bg-gold-500 text-navy-950 font-bold"
                      : "bg-stone-100 text-slate-600"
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
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                      active
                        ? "bg-navy-900 text-white border-navy-900 shadow-xs"
                        : "bg-white text-navy-900 border-stone-200 hover:bg-stone-100"
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                        active
                          ? "bg-gold-500 text-navy-950 font-bold"
                          : "bg-stone-100 text-slate-600"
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
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        {viewMode === "flipbook" && (
          <div className="relative space-y-6">
            {loading && (
              <div className="absolute inset-0 z-30 flex items-center justify-center bg-stone-50/65 backdrop-blur-[1px] rounded-2xl pointer-events-none">
                <CenterTileLoader compact label="Loading Page..." />
              </div>
            )}
            <NotebookFlipbook
              categoryName={activeCategoryObj ? activeCategoryObj.name : headerMeta.flipbookTitle || ""}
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
              <div className="absolute inset-0 z-30 flex items-start justify-center pt-20 bg-stone-50/65 backdrop-blur-[1px] rounded-2xl pointer-events-none">
                <CenterTileLoader compact label="Loading Designs..." />
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
              <p>
                Showing{" "}
                <span className="font-semibold text-navy-950">
                  {paged.totalRecords === 0 ? 0 : (paged.pageNumber - 1) * CATALOG_PAGE_SIZE + 1}–
                  {Math.min(paged.pageNumber * CATALOG_PAGE_SIZE, paged.totalRecords)}
                </span>{" "}
                of <span className="font-semibold text-navy-950">{paged.totalRecords}</span> designs
                {activeCategoryObj ? ` in ${activeCategoryObj.name}` : ""}
              </p>
              <button
                type="button"
                onClick={() => setViewMode("flipbook")}
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold-600 hover:underline"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Open as Notebook Flipbook
              </button>
            </div>

            {paged.items.length === 0 ? (
              <div className="bg-white rounded-2xl border border-stone-200 p-14 text-center">
                <p className="text-slate-600">No tile designs match your current filter.</p>
              </div>
            ) : (
              <div className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-4 sm:gap-6 transition-opacity duration-200 ${loading ? "opacity-55" : ""}`}>
                {paged.items.map((tile) => (
                  <div
                    key={tile.id}
                    className="group bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs hover:shadow-xl hover:border-gold-400/60 transition-all flex flex-col"
                  >
                    <div
                      onClick={() => {
                        setModalPreviewRepeat(false);
                        setSelectedProduct(tile);
                      }}
                      className="relative aspect-square bg-stone-100 overflow-hidden cursor-pointer"
                    >
                      <TileImage
                        src={tile.primaryImageUrl}
                        alt={tile.name}
                        loading="lazy"
                        showBrandLogo
                        brandLogoSize="xs"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute top-2.5 left-2.5 z-20 px-2 py-0.5 rounded bg-navy-950/85 text-white text-[10px] font-mono">
                        {tile.productCode}
                      </span>
                      {tile.isOutOfStock && (
                        <span className="absolute top-2.5 right-2.5 z-20 px-2 py-0.5 rounded bg-rose-600/95 text-white text-[9px] font-bold uppercase tracking-wider shadow-xs">
                          Out of Stock
                        </span>
                      )}
                      {tile.show360View && (
                        <Link
                          href={`/products/${tile.slug}/360`}
                          onClick={(e) => e.stopPropagation()}
                          className="btn-showroom btn-showroom-360 absolute bottom-2.5 right-2.5 z-20 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-gold-400 text-[10px] font-bold shadow-md"
                        >
                          <Box className="w-3 h-3" />
                          <span>360° View</span>
                        </Link>
                      )}
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-gold-600">
                          {tile.categoryName}
                        </p>
                        <h3 className="font-display text-lg font-semibold text-navy-950 line-clamp-1 mt-0.5">
                          {tile.name}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {tile.dimensions.split("/")[0].trim()} · {tile.finishes[0] || "Porcelain"}
                        </p>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-stone-100 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setModalPreviewRepeat(false);
                            setSelectedProduct(tile);
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-navy-900 hover:text-gold-600"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Quick View
                        </button>
                        <Link
                          href={`/products/${tile.slug}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-gold-600 hover:underline"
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

            {/* <<  <    1  2  3  4  >  >> Server-Side Pagination */}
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {catalogs.map((doc) => {
              const downloadUrl = `/api/catalogs/${doc.id}/download`;
              return (
                <div
                  key={doc.id}
                  className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs hover:shadow-xl transition-all flex flex-col"
                >
                  <div className="relative aspect-[16/10] bg-navy-900 overflow-hidden">
                    <img
                      src={doc.coverImageUrl || "/images/hero-marble-living.jpg"}
                      alt={doc.title}
                      className="w-full h-full object-cover opacity-85"
                    />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-navy-950/90 text-gold-400 text-[11px] font-bold uppercase tracking-wider">
                      {doc.edition}
                    </span>
                  </div>
                  <div className="p-6 flex-1 flex flex-col">
                    <span className="text-[11px] font-bold uppercase tracking-widest text-gold-600">
                      {doc.categoryTag}
                    </span>
                    <h2 className="font-display text-2xl font-semibold text-navy-950 mt-1">
                      {doc.title}
                    </h2>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed flex-1">
                      {doc.description}
                    </p>
                    <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-slate-500">
                      <span>{doc.pageCount} Pages</span>
                      <span>{doc.fileSizeLabel}</span>
                    </div>
                    <div className="mt-4 flex gap-2.5">
                      <button
                        type="button"
                        onClick={() => setPreviewPdf(doc)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-navy-900 text-navy-900 text-xs font-bold uppercase tracking-wider hover:bg-navy-900 hover:text-white transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                        View PDF
                      </button>
                      <a
                        href={downloadUrl}
                        download
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-gold-500 text-navy-950 text-xs font-bold uppercase tracking-wider hover:bg-gold-400 transition-colors"
                      >
                        <FileDown className="w-4 h-4" />
                        Download
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Quick Tile Inspection Modal (Mysurface Sheet + Pattern Preview) */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 bg-navy-950/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden grid grid-cols-1 md:grid-cols-2 max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Left: Tile Swatch / Full Repeat Preview */}
            <div className="relative bg-stone-100 flex flex-col justify-between p-4 min-h-[280px]">
              <div className="relative flex-1 rounded-xl overflow-hidden border border-stone-200 bg-white">
                {modalPreviewRepeat ? (
                  <div className="grid grid-cols-2 grid-rows-2 w-full h-full min-h-[280px]">
                    {[0, 1, 2, 3].map((k) => (
                      <img
                        key={k}
                        src={selectedProduct.primaryImageUrl}
                        alt={selectedProduct.name}
                        className="w-full h-full object-cover border border-stone-200/60"
                      />
                    ))}
                  </div>
                ) : (
                  <TileImage
                    src={selectedProduct.primaryImageUrl}
                    alt={selectedProduct.name}
                    showBrandLogo
                    brandLogoSize="sm"
                    className="w-full h-full object-cover min-h-[280px]"
                  />
                )}
                <span className="absolute top-3 left-3 z-20 px-2.5 py-1 rounded-md bg-navy-950/90 text-white text-xs font-mono">
                  {selectedProduct.productCode}
                </span>
                {selectedProduct.isOutOfStock && (
                  <span className="absolute top-3 right-3 z-20 px-2.5 py-1 rounded-md bg-rose-600/95 text-white text-[10px] font-bold uppercase tracking-wider shadow-xs">
                    Out of Stock
                  </span>
                )}
              </div>

              <div className="mt-3 flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setModalPreviewRepeat(false)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                    !modalPreviewRepeat
                      ? "bg-navy-900 text-white border-navy-900"
                      : "bg-white text-navy-900 border-stone-200"
                  }`}
                >
                  Single Tile Swatch
                </button>
                <button
                  type="button"
                  onClick={() => setModalPreviewRepeat(true)}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                    modalPreviewRepeat
                      ? "bg-navy-900 text-white border-navy-900"
                      : "bg-white text-navy-900 border-stone-200"
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  2×2 Laid Wall View
                </button>
              </div>
            </div>

            {/* Right: Tile Specifications */}
            <div className="p-6 sm:p-7 flex flex-col justify-between overflow-y-auto">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-widest text-gold-600">
                        {selectedProduct.categoryName}
                      </span>
                      {selectedProduct.isOutOfStock ? (
                        <span className="px-2 py-0.5 rounded-full bg-rose-100 border border-rose-200 text-rose-700 text-[10px] font-bold uppercase">
                          Out of Stock
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-200 text-emerald-700 text-[10px] font-bold uppercase">
                          In Stock
                        </span>
                      )}
                    </div>
                    <h2 className="font-display text-3xl font-semibold text-navy-950 mt-0.5">
                      {selectedProduct.name}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(null)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-navy-950 hover:bg-stone-100"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                  {selectedProduct.description || selectedProduct.shortDescription}
                </p>

                <dl className="mt-5 grid grid-cols-2 gap-3 text-xs border-y border-stone-100 py-4">
                  <div>
                    <dt className="text-slate-400 uppercase tracking-wider">Size</dt>
                    <dd className="font-semibold text-navy-950 mt-0.5">{selectedProduct.dimensions}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400 uppercase tracking-wider">Thickness</dt>
                    <dd className="font-semibold text-navy-950 mt-0.5">{selectedProduct.thickness}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400 uppercase tracking-wider">Carton Coverage</dt>
                    <dd className="font-semibold text-navy-950 mt-0.5">{selectedProduct.cartonCoverage}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-400 uppercase tracking-wider">Finishes</dt>
                    <dd className="font-semibold text-navy-950 mt-0.5">
                      {selectedProduct.finishes.join(", ") || "Porcelain"}
                    </dd>
                  </div>
                </dl>

                {selectedProduct.applications.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {selectedProduct.applications.map((app) => (
                      <span
                        key={app}
                        className="px-2.5 py-1 rounded-full bg-stone-100 text-navy-900 text-[11px] font-semibold"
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
                    className="btn-showroom btn-showroom-360 flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-lg text-gold-400 text-xs font-bold uppercase tracking-wider"
                  >
                    <Box className="w-4 h-4" />
                    <span>360° Room View</span>
                  </Link>
                )}
                <Link
                  href={`/products/${selectedProduct.slug}`}
                  className="btn-showroom btn-showroom-navy flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-lg bg-navy-900 text-white text-xs font-bold uppercase tracking-wider hover:bg-navy-800"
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
        <div className="fixed inset-0 z-50 bg-navy-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl h-[86vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 bg-navy-900 text-white flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-widest text-gold-400">{previewPdf.edition}</p>
                <h3 className="font-display text-2xl font-semibold">{previewPdf.title}</h3>
              </div>
              <div className="flex items-center gap-3">
                <a
                  href={`/api/catalogs/${previewPdf.id}/download`}
                  download
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gold-500 text-navy-950 text-xs font-bold uppercase tracking-wider"
                >
                  <FileDown className="w-4 h-4" />
                  Download PDF
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewPdf(null)}
                  className="p-1.5 rounded-lg text-stone-300 hover:text-white hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <iframe
              src={`/api/catalogs/${previewPdf.id}/download`}
              title={previewPdf.title}
              className="flex-1 w-full bg-stone-100"
            />
          </div>
        </div>
      )}
    </div>
  );
}
