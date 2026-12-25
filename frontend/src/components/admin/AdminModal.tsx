"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";

interface AdminModalProps {
  title: string;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  submitLabel?: string;
  maxWidthClass?: string;
  error?: string | null;
  notice?: string | null;
  submitting?: boolean;
  children: React.ReactNode;
}

export function AdminModal({
  title,
  onClose,
  onSubmit,
  submitLabel = "Save",
  maxWidthClass = "max-w-5xl",
  error = null,
  notice = null,
  submitting = false,
  children,
}: AdminModalProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 bg-navy-950/70 backdrop-blur-[2px] flex items-center justify-center p-4">
      <form
        onSubmit={onSubmit}
        className={`bg-white rounded-2xl ${maxWidthClass} w-full shadow-2xl border border-stone-200 flex flex-col max-h-[90vh] overflow-hidden`}
      >
        {/* Sticky Top Header with Cancel button */}
        <div className="px-6 py-4 border-b border-stone-200 bg-stone-50/80 flex items-center justify-between gap-4 shrink-0">
          <h3 className="font-display text-2xl font-semibold text-navy-950 truncate">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-slate-700 text-xs font-semibold hover:bg-stone-100 hover:text-navy-950 transition-colors shrink-0"
          >
            <X className="w-3.5 h-3.5" />
            Cancel
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 space-y-4 overflow-y-auto flex-1">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}
          {notice && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
              {notice}
            </div>
          )}
          {children}
        </div>

        {/* Sticky Footer */}
        <div className="px-6 py-3.5 border-t border-stone-200 bg-stone-50/80 flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-stone-300 bg-white text-slate-700 text-xs font-semibold hover:bg-stone-100 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="btn-showroom btn-showroom-gold px-5 py-2.5 rounded-lg bg-gold-500 text-navy-950 text-xs font-bold uppercase tracking-wider hover:bg-gold-400 disabled:opacity-50 transition-colors"
          >
            {submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
}
