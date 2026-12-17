"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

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
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push(fallbackHref);
    }
  };

  const styles =
    variant === "light"
      ? "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-white/25 bg-white/10 text-white text-xs font-semibold uppercase tracking-wider hover:bg-gold-500 hover:text-navy-950 hover:border-gold-500 transition-colors backdrop-blur-xs"
      : variant === "subtle"
        ? "inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold-400 hover:text-gold-300 transition-colors"
        : "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-stone-300 bg-white text-navy-900 text-xs font-bold uppercase tracking-wider hover:border-navy-900 hover:bg-navy-900 hover:text-white transition-colors shadow-xs";

  return (
    <button type="button" onClick={handleBack} className={`${styles} ${className}`}>
      <ArrowLeft className="w-3.5 h-3.5" />
      {label}
    </button>
  );
}
