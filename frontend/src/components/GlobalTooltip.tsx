"use client";

import React, { useEffect, useRef, useState } from "react";

interface TooltipState {
  text: string;
  x: number;
  y: number;
  placement: "top" | "bottom";
  arrowOffset: number;
}

const SKIP_TAGS = new Set(["IFRAME", "FRAME", "OBJECT", "EMBED", "OPTION"]);

function findTooltipHost(target: EventTarget | null): HTMLElement | null {
  if (!(target instanceof Element)) return null;
  let el: Element | null = target;
  while (el && el !== document.body) {
    if (el instanceof HTMLElement && !SKIP_TAGS.has(el.tagName)) {
      const nativeTitle = el.getAttribute("title");
      if (nativeTitle && nativeTitle.trim().length > 0) {
        el.setAttribute("data-dt-tooltip", nativeTitle.trim());
        if (!el.getAttribute("aria-label") && !el.textContent?.trim()) {
          el.setAttribute("aria-label", nativeTitle.trim());
        }
        el.removeAttribute("title");
        return el;
      }
      const existing = el.getAttribute("data-dt-tooltip");
      if (existing && existing.trim().length > 0) {
        return el;
      }
    }
    el = el.parentElement;
  }
  return null;
}

export function GlobalTooltip() {
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const timerRef = useRef<number | null>(null);
  const activeHostRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const clearTimer = () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };

    const hide = () => {
      clearTimer();
      activeHostRef.current = null;
      setTooltip(null);
    };

    const showFor = (host: HTMLElement) => {
      const text = host.getAttribute("data-dt-tooltip")?.trim();
      if (!text) return;

      const rect = host.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return;

      const estWidth = Math.min(280, Math.max(84, text.length * 6.8 + 24));
      const pad = 10;
      const centerX = rect.left + rect.width / 2;
      const clampedCenterX = Math.max(
        pad + estWidth / 2,
        Math.min(window.innerWidth - pad - estWidth / 2, centerX)
      );
      const arrowOffset = Math.max(
        -estWidth / 2 + 12,
        Math.min(estWidth / 2 - 12, centerX - clampedCenterX)
      );

      const preferTop = rect.top > 52;
      setTooltip({
        text,
        x: clampedCenterX,
        y: preferTop ? rect.top - 9 : rect.bottom + 9,
        placement: preferTop ? "top" : "bottom",
        arrowOffset,
      });
    };

    const onPointerOver = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const host = findTooltipHost(e.target);
      if (!host) {
        hide();
        return;
      }
      if (host === activeHostRef.current) return;
      clearTimer();
      activeHostRef.current = host;
      timerRef.current = window.setTimeout(() => {
        if (activeHostRef.current === host) showFor(host);
      }, 140);
    };

    const onPointerOut = (e: PointerEvent) => {
      const host = activeHostRef.current;
      if (!host) return;
      const next = e.relatedTarget;
      if (next instanceof Node && host.contains(next)) return;
      hide();
    };

    const onFocusIn = (e: FocusEvent) => {
      const host = findTooltipHost(e.target);
      if (!host) return;
      clearTimer();
      activeHostRef.current = host;
      timerRef.current = window.setTimeout(() => {
        if (activeHostRef.current === host) showFor(host);
      }, 180);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") hide();
    };

    document.addEventListener("pointerover", onPointerOver, true);
    document.addEventListener("pointerout", onPointerOut, true);
    document.addEventListener("focusin", onFocusIn, true);
    document.addEventListener("focusout", hide, true);
    document.addEventListener("pointerdown", hide, true);
    document.addEventListener("scroll", hide, true);
    document.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("resize", hide);

    return () => {
      clearTimer();
      document.removeEventListener("pointerover", onPointerOver, true);
      document.removeEventListener("pointerout", onPointerOut, true);
      document.removeEventListener("focusin", onFocusIn, true);
      document.removeEventListener("focusout", hide, true);
      document.removeEventListener("pointerdown", hide, true);
      document.removeEventListener("scroll", hide, true);
      document.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("resize", hide);
    };
  }, []);

  if (!tooltip) return null;

  return (
    <div
      role="tooltip"
      className={`dt-tooltip ${tooltip.placement === "top" ? "dt-tooltip-top" : "dt-tooltip-bottom"}`}
      style={{
        left: `${tooltip.x}px`,
        top: `${tooltip.y}px`,
      }}
    >
      <span>{tooltip.text}</span>
      <span
        className="dt-tooltip-arrow"
        style={{ transform: `translateX(calc(-50% + ${tooltip.arrowOffset}px)) rotate(45deg)` }}
      />
    </div>
  );
}
