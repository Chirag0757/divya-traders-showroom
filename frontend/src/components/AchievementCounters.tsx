"use client";

import React, { useEffect, useRef, useState } from "react";
import { Award, Building2, Factory, Layers, Users } from "lucide-react";
import type { AchievementStat } from "@/lib/types";

function renderIcon(name: string) {
  const cls = "w-6 h-6 text-gold-600";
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
    <section ref={ref} className="bg-[#f4efe7] text-navy-950 py-16 border-y border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-6">
          {stats.map((item) => (
            <div
              key={item.id}
              className="p-6 rounded-2xl bg-white border border-stone-200 shadow-xs hover:border-gold-400/70 hover:shadow-md transition-all"
            >
              <div className="w-11 h-11 rounded-xl bg-gold-100 border border-gold-400/30 flex items-center justify-center mb-4">
                {renderIcon(item.iconName)}
              </div>
              <div className="font-display text-3xl sm:text-4xl font-semibold text-navy-950 tracking-tight">
                <CountUp target={item.numericValue} active={visible} />
                <span className="text-gold-600 ml-0.5">{item.suffix}</span>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-navy-900">{item.label}</p>
              <p className="mt-1 text-xs text-slate-500 leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
