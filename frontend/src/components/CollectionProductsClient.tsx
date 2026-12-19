"use client";

import React, { useMemo, useState } from "react";
import { Box, Search, SlidersHorizontal, X } from "lucide-react";
import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

interface CollectionProductsClientProps {
  categoryName: string;
  products: Product[];
}

export function CollectionProductsClient({
  categoryName,
  products,
}: CollectionProductsClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFinish, setSelectedFinish] = useState<string>("all");
  const [selectedApplication, setSelectedApplication] = useState<string>("all");
  const [only360, setOnly360] = useState(false);

  const availableFinishes = useMemo(() => {
    const set = new Set<string>();
    for (const p of products) {
      for (const f of p.finishes) {
        if (f?.trim()) set.add(f.trim());
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [products]);

  const availableApplications = useMemo(() => {
    const set = new Set<string>();
    for (const p of products) {
      for (const a of p.applications) {
        if (a?.trim()) set.add(a.trim());
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [products]);

  const filteredProducts = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (only360 && !p.show360View) return false;
      if (
        selectedFinish !== "all" &&
        !p.finishes.some((f) => f.trim().toLowerCase() === selectedFinish.toLowerCase())
      ) {
        return false;
      }
      if (
        selectedApplication !== "all" &&
        !p.applications.some((a) => a.trim().toLowerCase() === selectedApplication.toLowerCase())
      ) {
        return false;
      }
      if (!term) return true;

      return (
        p.name.toLowerCase().includes(term) ||
        p.productCode.toLowerCase().includes(term) ||
        p.shortDescription.toLowerCase().includes(term) ||
        p.dimensions.toLowerCase().includes(term) ||
        p.colors.some((c) => c.toLowerCase().includes(term)) ||
        p.finishes.some((f) => f.toLowerCase().includes(term)) ||
        p.applications.some((a) => a.toLowerCase().includes(term))
      );
    });
  }, [products, searchQuery, selectedFinish, selectedApplication, only360]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedFinish !== "all" ||
    selectedApplication !== "all" ||
    only360;

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedFinish("all");
    setSelectedApplication("all");
    setOnly360(false);
  };

  if (products.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center">
        <p className="text-slate-600">
          No active tile designs are currently listed in this collection.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Search & Filter Toolbar */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
          {/* Search Input */}
          <div className="relative flex-1 max-w-xl">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${categoryName} by name, SKU (e.g. DT-MB-101), size, color...`}
              aria-label={`Search ${categoryName} products`}
              className="w-full pl-10 pr-10 py-2.5 text-sm bg-stone-50 border border-stone-200 rounded-xl text-navy-950 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-gold-500/50 focus:border-gold-500 focus:bg-white transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-navy-950 hover:bg-stone-200/70 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Dropdown & Toggle Filters */}
          <div className="flex flex-wrap items-center gap-2.5">
            {availableFinishes.length > 0 && (
              <div className="flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-gold-600 hidden sm:block" />
                <select
                  value={selectedFinish}
                  onChange={(e) => setSelectedFinish(e.target.value)}
                  aria-label="Filter by finish"
                  className="px-3 py-2 text-xs font-semibold bg-stone-50 border border-stone-200 rounded-xl text-navy-900 focus:outline-none focus:ring-2 focus:ring-gold-500/50 focus:border-gold-500 cursor-pointer"
                >
                  <option value="all">All Finishes</option>
                  {availableFinishes.map((finish) => (
                    <option key={finish} value={finish}>
                      {finish}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {availableApplications.length > 0 && (
              <select
                value={selectedApplication}
                onChange={(e) => setSelectedApplication(e.target.value)}
                aria-label="Filter by surface application"
                className="px-3 py-2 text-xs font-semibold bg-stone-50 border border-stone-200 rounded-xl text-navy-900 focus:outline-none focus:ring-2 focus:ring-gold-500/50 focus:border-gold-500 cursor-pointer"
              >
                <option value="all">All Applications</option>
                {availableApplications.map((app) => (
                  <option key={app} value={app}>
                    {app}
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              onClick={() => setOnly360((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all ${
                only360
                  ? "bg-navy-900 text-gold-400 border-navy-900 shadow-sm"
                  : "bg-stone-50 text-navy-900 border-stone-200 hover:bg-stone-100"
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              <span>360° Ready</span>
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-gold-600 hover:bg-gold-100/60 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Live Result Summary */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-100 text-xs text-slate-500">
          <p>
            Showing{" "}
            <span className="font-semibold text-navy-950">{filteredProducts.length}</span>{" "}
            of <span className="font-semibold text-navy-950">{products.length}</span>{" "}
            active designs in <span className="font-medium text-navy-900">{categoryName}</span>
          </p>
          {hasActiveFilters && (
            <span className="text-[11px] font-medium text-gold-600">
              Filtered view active
            </span>
          )}
        </div>
      </div>

      {/* Filtered Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center space-y-3">
          <p className="font-display text-2xl font-semibold text-navy-950">
            No matching tile designs found
          </p>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Try adjusting your search term or clearing the finish and application filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-navy-900 text-white text-xs font-bold uppercase tracking-wider hover:bg-navy-800 transition-colors"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
