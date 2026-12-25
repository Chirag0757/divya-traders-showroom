import React from "react";
import Link from "next/link";
import { ArrowRight, Box, Compass, Eye } from "lucide-react";
import type { Product } from "@/lib/types";
import { TileImage } from "./TileImage";

export function ProductCard({ product }: { product: Product }) {
  return (
    <div className="group bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs hover:shadow-xl hover:border-gold-400/60 transition-all duration-300 flex flex-col">
      <Link href={`/products/${product.slug}`} className="relative aspect-[4/3] overflow-hidden bg-stone-100 block">
        <TileImage
          src={product.primaryImageUrl}
          alt={product.name}
          loading="lazy"
          showBrandLogo
          brandLogoSize="xs"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute top-3 left-3 z-20 flex flex-wrap items-center gap-1.5 max-w-[70%]">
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
        {product.isOutOfStock && (
          <span className="absolute top-3 right-3 z-20 px-2.5 py-1 rounded-md bg-rose-600/95 text-white text-[10px] font-bold uppercase tracking-wider shadow-sm backdrop-blur-xs">
            Out of Stock
          </span>
        )}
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
            className="group/btn btn-showroom btn-showroom-gold flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-gold-500 text-navy-950 text-xs font-bold uppercase tracking-wider hover:bg-gold-400 shadow-2xs"
          >
            <Eye className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover/btn:scale-110" />
            <span className="whitespace-nowrap">Product Details</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
          </Link>
          {product.show360View && (
            <Link
              href={`/products/${product.slug}/360`}
              title="Open 360° Room View"
              className="group/360 btn-showroom btn-showroom-360 inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-lg text-gold-600 text-xs font-bold shadow-2xs"
            >
              <Compass className="w-4 h-4 transition-transform duration-500 group-hover/360:rotate-180" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
