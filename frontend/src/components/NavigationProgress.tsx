"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { CenterTileLoader } from "./CenterTileLoader";

export function triggerNavigationLoader() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("divya:nav-start"));
  }
}

function NavigationProgressInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [visible, setVisible] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<number | null>(null);
  const overlayDelayRef = useRef<number | null>(null);
  const safetyRef = useRef<number | null>(null);
  const hasMountedRef = useRef(false);

  const searchKey = searchParams?.toString() ?? "";

  useEffect(() => {
    if (typeof window !== "undefined") {
      const win = window as Window & { __dtSpaDepth?: number };
      if (!hasMountedRef.current) {
        hasMountedRef.current = true;
        win.__dtSpaDepth = win.__dtSpaDepth ?? 0;
      } else {
        win.__dtSpaDepth = (win.__dtSpaDepth ?? 0) + 1;
      }
    }
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (overlayDelayRef.current) {
      window.clearTimeout(overlayDelayRef.current);
      overlayDelayRef.current = null;
    }
    if (safetyRef.current) {
      window.clearTimeout(safetyRef.current);
      safetyRef.current = null;
    }
    setProgress(100);
    setShowOverlay(false);
    const hideTimer = window.setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, 120);
    return () => window.clearTimeout(hideTimer);
  }, [pathname, searchKey]);

  useEffect(() => {
    const startLoader = () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (overlayDelayRef.current) window.clearTimeout(overlayDelayRef.current);
      if (safetyRef.current) window.clearTimeout(safetyRef.current);

      setVisible(true);
      setShowOverlay(false);
      setProgress(28);
      timerRef.current = window.setInterval(() => {
        setProgress((prev) => (prev < 92 ? prev + Math.max(2, (92 - prev) * 0.2) : prev));
      }, 100);

      // Show the centered branded loader immediately for real loads without flashing on instant cached routes
      overlayDelayRef.current = window.setTimeout(() => {
        setShowOverlay(true);
      }, 120);

      safetyRef.current = window.setTimeout(() => {
        if (timerRef.current) window.clearInterval(timerRef.current);
        if (overlayDelayRef.current) window.clearTimeout(overlayDelayRef.current);
        setVisible(false);
        setShowOverlay(false);
        setProgress(0);
      }, 12000);
    };

    const handleClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const anchor = (e.target as HTMLElement | null)?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) {
        return;
      }

      let nextUrl: URL;
      try {
        nextUrl = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (nextUrl.origin !== window.location.origin) return;
      if (nextUrl.pathname === window.location.pathname && nextUrl.search === window.location.search) {
        return;
      }

      startLoader();
    };

    const handleCustomStart = () => startLoader();

    document.addEventListener("click", handleClick, true);
    window.addEventListener("divya:nav-start", handleCustomStart);
    return () => {
      document.removeEventListener("click", handleClick, true);
      window.removeEventListener("divya:nav-start", handleCustomStart);
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (overlayDelayRef.current) window.clearTimeout(overlayDelayRef.current);
      if (safetyRef.current) window.clearTimeout(safetyRef.current);
    };
  }, []);

  if (!visible) return null;

  return (
    <>
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-[100] h-[3px] bg-transparent pointer-events-none"
      >
        <div
          className="h-full bg-gradient-to-r from-gold-400 via-gold-500 to-amber-300 shadow-[0_0_8px_rgba(197,155,56,0.7)] transition-all duration-150 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
      {showOverlay && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-navy-950/28 backdrop-blur-sm pointer-events-none transition-opacity duration-150">
          <CenterTileLoader label="Loading..." />
        </div>
      )}
    </>
  );
}

export function NavigationProgress() {
  return (
    <Suspense fallback={null}>
      <NavigationProgressInner />
    </Suspense>
  );
}
