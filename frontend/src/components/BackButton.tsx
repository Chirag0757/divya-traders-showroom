"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { triggerNavigationLoader } from "./NavigationProgress";

interface BackButtonProps {
  fallbackHref?: string;
  label?: string;
  variant?: "outline" | "light" | "subtle";
  className?: string;
}

export function BackButton({
  fallbackHref = "/",
  label = "Back",
  variant = "outline",
  className = "",
}: BackButtonProps) {
  const router = useRouter();

  const handleBack = () => {
    triggerNavigationLoader();
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(fallbackHref);
    }
  };

  const styles =
    variant === "light"
      ? "group btn-showroom btn-showroom-outline inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-stone-300 bg-white/90 text-navy-950 text-xs font-semibold uppercase tracking-wider shadow-xs backdrop-blur-xs"
      : variant === "subtle"
        ? "group inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold-600 hover:text-navy-950 transition-colors"
        : "group btn-showroom btn-showroom-outline inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-stone-300 bg-white text-navy-900 text-xs font-bold uppercase tracking-wider shadow-xs";

  return (
    <button type="button" onClick={handleBack} className={`${styles} ${className}`}>
      <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-300 group-hover:-translate-x-1" />
      <span>{label}</span>
    </button>
  );
}
