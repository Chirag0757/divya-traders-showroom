"use client";

import React, { useEffect, useRef, useState } from "react";
import { ImageOff } from "lucide-react";
import { CenterTileLoader } from "./CenterTileLoader";
import { useBranding } from "./BrandingContext";

export function ProductBrandBadge({
  size = "sm",
  className = "",
}: {
  size?: "xs" | "sm" | "md";
  className?: string;
}) {
  const { logoUrl, companyName } = useBranding();
  if (!logoUrl) return null;

  const sizeClasses =
    size === "md"
      ? "bottom-3 left-3 sm:bottom-3.5 sm:left-3.5 px-2.5 py-1.5 rounded-lg"
      : size === "xs"
      ? "bottom-2 left-2 px-1.5 py-1 rounded-md"
      : "bottom-2.5 left-2.5 px-2 py-1 rounded-md";

  const imgClasses =
    size === "md"
      ? "h-6 sm:h-7 w-auto"
      : size === "xs"
      ? "h-4 w-auto"
      : "h-5 sm:h-[22px] w-auto";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none absolute z-20 inline-flex items-center bg-white/92 backdrop-blur-xs border border-stone-200/80 shadow-sm ${sizeClasses} ${className}`}
    >
      <img
        src={logoUrl}
        alt={companyName}
        className={`${imgClasses} object-contain`}
      />
    </div>
  );
}

interface TileImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  wrapperClassName?: string;
  showBrandLogo?: boolean;
  brandLogoSize?: "xs" | "sm" | "md";
}

export function TileImage({
  src,
  alt,
  className = "",
  wrapperClassName = "relative w-full h-full overflow-hidden",
  showBrandLogo = false,
  brandLogoSize = "sm",
  ...rest
}: TileImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const trimmedSrc = src?.trim() || "";
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(!trimmedSrc);

  useEffect(() => {
    const nextEmpty = !trimmedSrc;
    setErrored(nextEmpty);
    setLoaded(false);
    if (!nextEmpty && imgRef.current && imgRef.current.complete) {
      if (imgRef.current.naturalWidth > 0) {
        setLoaded(true);
      } else {
        setErrored(true);
      }
    }
  }, [trimmedSrc]);

  return (
    <div className={wrapperClassName}>
      {!loaded && !errored && (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-10 flex items-center justify-center bg-stone-100/70 pointer-events-none"
        >
          <CenterTileLoader compact />
        </div>
      )}

      {errored ? (
        <div
          role="img"
          aria-label={alt || "Tile image unavailable"}
          className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-stone-100 via-stone-50 to-stone-200/80 text-slate-400 p-4 text-center"
        >
          <div className="w-10 h-10 rounded-xl bg-white/80 border border-stone-200 flex items-center justify-center shadow-xs">
            <ImageOff className="w-5 h-5 text-slate-400" />
          </div>
          <span className="text-[11px] font-medium text-slate-500 line-clamp-1 max-w-[90%]">
            Image Preview Unavailable
          </span>
        </div>
      ) : (
        <img
          ref={imgRef}
          src={trimmedSrc}
          alt={alt}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => {
            setErrored(true);
            setLoaded(true);
          }}
          className={`${className} transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"}`}
          {...rest}
        />
      )}

      {showBrandLogo && <ProductBrandBadge size={brandLogoSize} />}
    </div>
  );
}
