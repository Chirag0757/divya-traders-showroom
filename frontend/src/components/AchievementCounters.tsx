"use client";

import React, { useEffect, useRef, useState } from "react";
import { Award, Building2, Factory, Layers, Users } from "lucide-react";
import type { AchievementStat } from "@/lib/types";

function renderIcon(name: string) {
  const cls = "w-4 h-4 sm:w-6 sm:h-6 text-gold-400";
  switch (name) {
    case "layers": return <Layers className={cls} />;
    case "building": return <Building2 className={cls} />;
    case "users": return <Users className={cls} />;
    case "factory": return <Factory className={cls} />;
    default: return <Award className={cls} />;
  }
}

function CountUp({ target, active }: { target: number; active: boolean }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!active) return;
    const duration = 1200;
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(Math.round(eased * target));
      if (progress < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, active]);

  return <span>{val.toLocaleString()}</span>;
}

export function AchievementCounters({ stats }: { stats: AchievementStat[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} className="bg-navy-950 text-white py-10 sm:py-16 border-y border-gold-500/25 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-25 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(193,153,62,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(193,153,62,0.12) 1px, transparent 1px)",
          backgroundSize: "52px 52px",
        }}
      />
      <div className="relative max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-5 lg:gap-6">
          {stats.map((item) => (
            <div
              key={item.id}
              className="p-3.5 sm:p-6 rounded-xl sm:rounded-2xl bg-navy-900/80 backdrop-blur-xs border border-gold-500/25 shadow-sm hover:border-gold-400/70 hover:bg-navy-900 transition-all"
            >
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-lg sm:rounded-xl bg-gold-500/15 border border-gold-400/35 flex items-center justify-center mb-2.5 sm:mb-4">
                {renderIcon(item.iconName)}
              </div>
              <div className="font-display text-2xl sm:text-4xl font-semibold text-white tracking-tight">
                <CountUp target={item.numericValue} active={visible} />
                <span className="text-gold-400 ml-0.5">{item.suffix}</span>
              </div>
              <p className="mt-1 sm:mt-1.5 text-xs sm:text-sm font-semibold text-gold-100 leading-snug">{item.label}</p>
              <p className="mt-0.5 sm:mt-1 text-[10px] sm:text-xs text-stone-300/85 leading-snug sm:leading-relaxed line-clamp-2 sm:line-clamp-none">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
