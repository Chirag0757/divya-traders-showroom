"use client";

import React, { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  size?: "md" | "sm";
  disabled?: boolean;
  ariaLabel?: string;
  placeholder?: string;
  className?: string;
  buttonClassName?: string;
}

interface MenuCoords {
  left: number;
  width: number;
  top?: number;
  bottom?: number;
  maxHeight: number;
  placement: "top" | "bottom";
}

export function CustomSelect({
  value,
  onChange,
  options,
  size = "md",
  disabled = false,
  ariaLabel,
  placeholder = "Select...",
  className = "",
  buttonClassName = "",
}: CustomSelectProps) {
  const listboxId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<MenuCoords | null>(null);
  const [highlightIdx, setHighlightIdx] = useState(-1);

  const selectedIndex = useMemo(
    () => options.findIndex((o) => o.value === value),
    [options, value]
  );
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : null;

  const updateCoords = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const gap = 6;
    const margin = 10;
    const spaceBelow = window.innerHeight - rect.bottom - gap - margin;
    const spaceAbove = rect.top - gap - margin;
    const desiredHeight = Math.min(260, options.length * 38 + 12);

    const openUp = spaceBelow < Math.min(desiredHeight, 180) && spaceAbove > spaceBelow;
    const maxHeight = Math.max(120, Math.min(260, openUp ? spaceAbove : spaceBelow));

    const minMenuWidth = Math.max(rect.width, size === "sm" ? 110 : 160);
    const width = Math.min(minMenuWidth, window.innerWidth - margin * 2);
    const left = Math.max(margin, Math.min(window.innerWidth - margin - width, rect.left));

    setCoords({
      left,
      width,
      maxHeight,
      placement: openUp ? "top" : "bottom",
      ...(openUp ? { bottom: window.innerHeight - rect.top + gap } : { top: rect.bottom + gap }),
    });
  }, [options.length, size]);

  useLayoutEffect(() => {
    if (!open) return;
    updateCoords();
    setHighlightIdx(selectedIndex >= 0 ? selectedIndex : 0);
  }, [open, selectedIndex, updateCoords]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onScrollOrResize = (e: Event) => {
      if (e.type === "scroll" && menuRef.current?.contains(e.target as Node)) return;
      updateCoords();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("scroll", onScrollOrResize, true);
    window.addEventListener("resize", onScrollOrResize);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("scroll", onScrollOrResize, true);
      window.removeEventListener("resize", onScrollOrResize);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, updateCoords]);

  useEffect(() => {
    if (!open || highlightIdx < 0 || !menuRef.current) return;
    const optEl = menuRef.current.querySelector<HTMLElement>(`[data-opt-idx="${highlightIdx}"]`);
    optEl?.scrollIntoView({ block: "nearest" });
  }, [open, highlightIdx]);

  const commit = (idx: number) => {
    const opt = options[idx];
    if (!opt || opt.disabled) return;
    onChange(opt.value);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightIdx((i) => Math.min(options.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightIdx((i) => Math.max(0, i - 1));
    } else if (e.key === "Home") {
      e.preventDefault();
      setHighlightIdx(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setHighlightIdx(Math.max(0, options.length - 1));
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (highlightIdx >= 0) commit(highlightIdx);
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };

  const isSm = size === "sm";

  return (
    <div className={`relative inline-block ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={open ? listboxId : undefined}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={() => !disabled && setOpen((v) => !v)}
        onKeyDown={handleKeyDown}
        className={`w-full inline-flex items-center justify-between gap-2 text-left transition-all ${
          isSm
            ? "px-3 py-1.5 rounded-lg text-xs font-semibold min-h-[32px]"
            : "px-3.5 py-2 rounded-xl text-[13px] font-medium min-h-[38px]"
        } bg-white text-navy-950 border shadow-xs ${
          open
            ? "border-gold-500 ring-2 ring-gold-500/25"
            : "border-stone-300 hover:border-gold-500 hover:bg-[#fffdf9]"
        } disabled:bg-stone-100 disabled:text-stone-400 disabled:cursor-not-allowed disabled:hover:border-stone-300 focus:outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-500/25 ${buttonClassName}`}
      >
        <span className={`truncate ${selectedOption ? "text-navy-950" : "text-slate-400"}`}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`${isSm ? "w-3.5 h-3.5" : "w-4 h-4"} shrink-0 transition-transform duration-200 ${
            open ? "rotate-180 text-gold-600" : "text-navy-800"
          }`}
        />
      </button>

      {open &&
        coords &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            id={listboxId}
            role="listbox"
            className={`fixed z-[9990] bg-white rounded-xl border border-stone-200 shadow-2xl shadow-navy-950/15 p-1.5 overflow-y-auto dt-select-menu ${
              coords.placement === "top" ? "dt-select-menu-top" : "dt-select-menu-bottom"
            }`}
            style={{
              left: `${coords.left}px`,
              width: `${coords.width}px`,
              maxHeight: `${coords.maxHeight}px`,
              ...(coords.top !== undefined ? { top: `${coords.top}px` } : {}),
              ...(coords.bottom !== undefined ? { bottom: `${coords.bottom}px` } : {}),
            }}
          >
            {options.length === 0 ? (
              <div className="px-3 py-2 text-xs text-slate-400">No options</div>
            ) : (
              options.map((opt, idx) => {
                const isSelected = opt.value === value;
                const isHighlighted = idx === highlightIdx;
                return (
                  <button
                    key={`${opt.value}-${idx}`}
                    data-opt-idx={idx}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    disabled={opt.disabled}
                    onMouseEnter={() => setHighlightIdx(idx)}
                    onClick={() => commit(idx)}
                    className={`w-full flex items-center justify-between gap-2 text-left rounded-lg transition-colors ${
                      isSm ? "px-2.5 py-1.5 text-xs" : "px-3 py-2 text-[13px]"
                    } ${
                      isSelected
                        ? "bg-navy-900 text-white font-semibold"
                        : isHighlighted
                        ? "bg-gold-50 text-navy-950 font-medium"
                        : "text-navy-900 hover:bg-gold-50"
                    } disabled:opacity-40 disabled:cursor-not-allowed`}
                  >
                    <span className="truncate">{opt.label}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-gold-400 shrink-0" />}
                  </button>
                );
              })
            )}
          </div>,
          document.body
        )}
    </div>
  );
}
