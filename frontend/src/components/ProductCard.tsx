import React from "react";
import Link from "next/link";
import { ArrowRight, Box, Compass, Eye } from "lucide-react";
import type { Product } from "@/lib/types";
import { TileImage } from "./TileImage";

export function ProductCard({ product }: { product: Product }) {
  return (
    <div className="group bg-white rounded-xl sm:rounded-2xl border border-stone-200 overflow-hidden shadow-xs hover:shadow-xl hover:border-gold-400/70 transition-all duration-300 flex flex-col">
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-square sm:aspect-[4/3] overflow-hidden bg-stone-100 block"
      >
        <TileImage
          src={product.primaryImageUrl}
          alt={product.name}
          loading="lazy"
          showBrandLogo
          brandLogoSize="xs"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute top-2 left-2 sm:top-3 sm:left-3 z-20 flex flex-wrap items-center gap-1 sm:gap-1.5 max-w-[78%]">
          <span className="px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded sm:rounded-md bg-navy-950/88 text-white text-[9px] sm:text-[11px] font-mono tracking-wider backdrop-blur-xs leading-tight">
            {product.productCode}
          </span>
          {product.show360View && (
            <span className="inline-flex items-center gap-0.5 sm:gap-1 px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded sm:rounded-md bg-gold-500 text-navy-950 text-[9px] sm:text-[11px] font-bold uppercase tracking-wider shadow-xs leading-tight">
              <Box className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
              360°
            </span>
          )}
        </div>
        {product.isOutOfStock && (
          <span className="absolute top-2 right-2 sm:top-3 sm:right-3 z-20 px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded sm:rounded-md bg-rose-600/95 text-white text-[8px] sm:text-[10px] font-bold uppercase tracking-wider shadow-sm backdrop-blur-xs">
            Out
            <span className="hidden sm:inline"> of Stock</span>
          </span>
        )}
      </Link>

      <div className="p-2.5 sm:p-5 flex-1 flex flex-col">
        <div className="text-[9px] sm:text-[11px] uppercase tracking-wider sm:tracking-widest font-semibold text-gold-600 mb-0.5 sm:mb-1 truncate">
          {product.categoryName}
        </div>
        <Link href={`/products/${product.slug}`}>
          <h3 className="font-display text-[14px] sm:text-xl font-semibold text-navy-950 group-hover:text-gold-600 transition-colors line-clamp-1 sm:line-clamp-none leading-snug">
            {product.name}
          </h3>
        </Link>
        <p className="mt-1 sm:mt-1.5 text-[11px] sm:text-sm text-slate-600 line-clamp-1 sm:line-clamp-2 flex-1 leading-snug sm:leading-relaxed">
          {product.shortDescription}
        </p>

        <div className="mt-2 sm:mt-4 pt-2 sm:pt-3.5 border-t border-stone-100 flex items-center justify-between gap-1 text-[10px] sm:text-xs text-slate-500">
          <span className="truncate">{product.dimensions.split("/")[0].trim()}</span>
          <span className="truncate hidden sm:inline">{product.finishes[0] || "Porcelain"}</span>
        </div>

        <div className="mt-2.5 sm:mt-4 flex items-center gap-1.5 sm:gap-2">
          <Link
            href={`/products/${product.slug}`}
            className="group/btn btn-showroom btn-showroom-gold flex-1 min-w-0 inline-flex items-center justify-center gap-1 sm:gap-1.5 py-2 sm:py-2.5 px-2 sm:px-3 rounded-lg text-[10px] sm:text-xs font-bold uppercase tracking-wider shadow-2xs"
          >
            <Eye className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 transition-transform duration-200 group-hover/btn:scale-110 hidden sm:block" />
            <span className="whitespace-nowrap sm:hidden">Details</span>
            <span className="whitespace-nowrap hidden sm:inline">Product Details</span>
            <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
          </Link>
          {product.show360View && (
            <Link
              href={`/products/${product.slug}/360`}
              title="Open 360° Room View"
              className="group/360 btn-showroom btn-showroom-360 inline-flex items-center justify-center px-2 sm:px-3 py-2 sm:py-2.5 rounded-lg text-xs font-bold shadow-2xs shrink-0"
            >
              <Compass className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-500 group-hover/360:rotate-180" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
