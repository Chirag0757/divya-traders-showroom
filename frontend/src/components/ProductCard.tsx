import React from "react";
import Link from "next/link";
import { ArrowRight, Box, Eye } from "lucide-react";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  return (
    <div className="group bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs hover:shadow-xl hover:border-gold-400/60 transition-all duration-300 flex flex-col">
      <Link href={`/products/${product.slug}`} className="relative aspect-[4/3] overflow-hidden bg-stone-100 block">
        <img
          src={product.primaryImageUrl}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span className="px-2.5 py-1 rounded-md bg-navy-950/85 text-white text-[11px] font-mono tracking-wider backdrop-blur-xs">
            {product.productCode}
          </span>
          {product.show360View && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-gold-500 text-navy-950 text-[11px] font-bold uppercase tracking-wider shadow-xs">
              <Box className="w-3 h-3" />
              360°
            </span>
          )}
        </div>
      </Link>

      <div className="p-5 flex-1 flex flex-col">
        <div className="text-[11px] uppercase tracking-widest font-semibold text-gold-600 mb-1">
          {product.categoryName}
        </div>
        <Link href={`/products/${product.slug}`}>
          <h3 className="font-display text-xl font-semibold text-navy-950 group-hover:text-gold-600 transition-colors">
            {product.name}
          </h3>
        </Link>
        <p className="mt-1.5 text-sm text-slate-600 line-clamp-2 flex-1">
          {product.shortDescription}
        </p>

        <div className="mt-4 pt-3.5 border-t border-stone-100 flex items-center justify-between text-xs text-slate-500">
          <span>{product.dimensions.split("/")[0].trim()}</span>
          <span>{product.finishes[0] || "Porcelain"}</span>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <Link
            href={`/products/${product.slug}`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-navy-900 text-white text-xs font-semibold uppercase tracking-wider hover:bg-navy-800 transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            View Product Details
          </Link>
          {product.show360View && (
            <Link
              href={`/products/${product.slug}#visualizer-360`}
              title="Explore in 360°"
              className="inline-flex items-center justify-center p-2.5 rounded-lg border border-stone-200 text-navy-900 hover:border-gold-500 hover:text-gold-600 transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
