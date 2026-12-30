"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ImageOff } from "lucide-react";

/** Build an optimized HD WebP/AVIF URL for local or uploaded images while keeping external URLs intact. */
export function buildHdImageUrl(rawSrc: string, width = 1200, quality = 85): string {
  const trimmed = (rawSrc || "").trim();
  if (!trimmed) return "";
  if (
    trimmed.startsWith("/images/tiles/") ||
    trimmed.startsWith("/images/power/") ||
    trimmed.startsWith("/images/services/") ||
    trimmed.startsWith("/uploads/") ||
    trimmed.startsWith("/images/hero-") ||
    trimmed.startsWith("/images/surface-")
  ) {
    return `/api/hd-image?src=${encodeURIComponent(trimmed)}&w=${width}&q=${quality}`;
  }
  return trimmed;
}

export function ProductBrandBadge({
  size = "sm",
  className = "",
}: {
  size?: "xs" | "sm" | "md";
  className?: string;
}) {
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
        src="/images/divya-traders-logo.png"
        alt="Divya Traders"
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
  hdWidth?: number;
  priority?: boolean;
}

export function TileImage({
  src,
  alt,
  className = "",
  wrapperClassName = "relative w-full h-full overflow-hidden",
  showBrandLogo = false,
  brandLogoSize = "sm",
  hdWidth = 1080,
  priority = false,
  loading,
  ...rest
}: TileImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const trimmedSrc = src?.trim() || "";
  const optimizedSrc = useMemo(
    () => buildHdImageUrl(trimmedSrc, hdWidth, 86),
    [trimmedSrc, hdWidth]
  );

  const [activeSrc, setActiveSrc] = useState(optimizedSrc || trimmedSrc);
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(!trimmedSrc);

  useEffect(() => {
    const nextUrl = optimizedSrc || trimmedSrc;
    setActiveSrc(nextUrl);
    setErrored(!trimmedSrc);
    setLoaded(false);
    if (trimmedSrc && imgRef.current && imgRef.current.complete) {
      if (imgRef.current.naturalWidth > 0) {
        setLoaded(true);
      }
    }
  }, [optimizedSrc, trimmedSrc]);

  return (
    <div className={wrapperClassName}>
      {!loaded && !errored && (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-10 bg-gradient-to-br from-stone-200/70 via-stone-100 to-stone-200/70 animate-pulse pointer-events-none"
        />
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
          src={activeSrc}
          alt={alt}
          decoding="async"
          loading={priority ? "eager" : loading ?? "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          onLoad={() => setLoaded(true)}
          onError={() => {
            // Automatic fallback from /api/hd-image to raw source URL before marking errored
            if (activeSrc !== trimmedSrc && trimmedSrc) {
              setActiveSrc(trimmedSrc);
              return;
            }
            setErrored(true);
            setLoaded(true);
          }}
          className={`${className} transition-opacity duration-200 ${loaded ? "opacity-100" : "opacity-0"}`}
          {...rest}
        />
      )}

      {showBrandLogo && <ProductBrandBadge size={brandLogoSize} />}
    </div>
  );
}
