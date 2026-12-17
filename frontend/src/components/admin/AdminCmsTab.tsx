"use client";

import React, { useState } from "react";
import { Edit2, Plus, Trash2, Upload } from "lucide-react";
import type {
  AchievementStat,
  CatalogDocument,
  HeroBanner,
  PacardService,
  SiteContentBlock,
  SurfaceApplication,
  TileFeature,
} from "@/lib/types";
import { apiFetch } from "@/lib/api";

interface AdminCmsTabProps {
  token: string;
  banners: HeroBanner[];
  achievements: AchievementStat[];
  features: TileFeature[];
  surfaces: SurfaceApplication[];
  catalogs: CatalogDocument[];
  services: PacardService[];
  contentBlocks: SiteContentBlock[];
  onRefresh: () => Promise<void>;
}

export function AdminCmsTab({
  token,
  banners,
  achievements,
  features,
  surfaces,
  catalogs,
  services,
  contentBlocks,
  onRefresh,
}: AdminCmsTabProps) {
  const [section, setSection] = useState<
    "banners" | "achievements" | "features" | "surfaces" | "catalogs" | "services" | "pages"
  >("banners");
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  // Quick editor modal state
  const [editingBanner, setEditingBanner] = useState<Partial<HeroBanner> | null>(null);
  const [editingAchievement, setEditingAchievement] = useState<Partial<AchievementStat> | null>(null);
  const [editingFeature, setEditingFeature] = useState<Partial<TileFeature> | null>(null);
  const [editingSurface, setEditingSurface] = useState<SurfaceApplication | null>(null);
  const [editingCatalog, setEditingCatalog] = useState<Partial<CatalogDocument> | null>(null);
  const [editingService, setEditingService] = useState<Partial<PacardService> & { deliverablesCsv?: string } | null>(null);
  const [editingBlock, setEditingBlock] = useState<SiteContentBlock | null>(null);

  const authHeaders = { Authorization: `Bearer ${token}` };

  const uploadAsset = async (file: File, folder: string, cb: (url: string) => void) => {
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch(`/api/admin/uploads?folder=${encodeURIComponent(folder)}`, {
        method: "POST",
        headers: authHeaders,
        body: fd,
      });
      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      cb(data.url);
      setMsg("Uploaded asset successfully.");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Upload failed.");
    }
  };

  const runAction = async (fn: () => Promise<void>, successText: string) => {
    setErr(null);
    setMsg(null);
    try {
      await fn();
      setMsg(successText);
      await onRefresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Operation failed.");
    }
  };

  return (
    <div className="space-y-6">
      {err && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{err}</div>}
      {msg && <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">{msg}</div>}

      <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-stone-200">
        {(
          [
            ["banners", "Hero Banners"],
            ["achievements", "Achievements"],
            ["features", "Tile Features"],
            ["surfaces", "Surfaces"],
            ["catalogs", "Catalogs (PDF)"],
            ["services", "PACARD Services"],
            ["pages", "Pages & Policies"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setSection(key)}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors ${
              section === key ? "bg-navy-900 text-white" : "text-slate-600 hover:bg-stone-100"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* HERO BANNERS */}
      {section === "banners" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-display text-2xl font-semibold text-navy-950">Homepage Hero Banners</h3>
            <button
              type="button"
              onClick={() =>
                setEditingBanner({
                  title: "",
                  subtitle: "DIVYA TRADERS SHOWROOM",
                  description: "",
                  imageUrl: "/images/hero-marble-living.jpg",
                  primaryCtaText: "Explore Collections",
                  primaryCtaLink: "/collections",
                  secondaryCtaText: "Discover More",
                  secondaryCtaLink: "/about",
                  displayOrder: banners.length + 1,
                  isActive: true,
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gold-500 text-navy-950 text-xs font-bold uppercase"
            >
              <Plus className="w-4 h-4" /> Add Banner
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {banners.map((b) => (
              <div key={b.id} className="bg-white rounded-xl border border-stone-200 overflow-hidden flex flex-col">
                <img src={b.imageUrl} alt={b.title} className="h-40 w-full object-cover" />
                <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-gold-600">{b.subtitle}</span>
                    <h4 className="font-display text-xl font-semibold text-navy-950">{b.title}</h4>
                    <p className="text-xs text-slate-600 line-clamp-2 mt-1">{b.description}</p>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-stone-100 text-xs">
                    <span className={b.isActive ? "text-emerald-700 font-semibold" : "text-slate-400"}>
                      {b.isActive ? "Active" : "Inactive"} · Order {b.displayOrder}
                    </span>
                    <div className="space-x-2">
                      <button type="button" onClick={() => setEditingBanner(b)} className="text-navy-900 font-semibold">
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          runAction(
                            () => apiFetch(`/api/admin/banners/${b.id}`, { method: "DELETE", headers: authHeaders }),
                            "Banner deleted."
                          )
                        }
                        className="text-red-600 font-semibold"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ACHIEVEMENTS */}
      {section === "achievements" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-display text-2xl font-semibold text-navy-950">Company Achievements</h3>
            <button
              type="button"
              onClick={() =>
                setEditingAchievement({
                  label: "",
                  numericValue: 100,
                  suffix: "+",
                  description: "",
                  iconName: "award",
                  displayOrder: achievements.length + 1,
                  isActive: true,
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gold-500 text-navy-950 text-xs font-bold uppercase"
            >
              <Plus className="w-4 h-4" /> Add Stat
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {achievements.map((a) => (
              <div key={a.id} className="bg-white p-5 rounded-xl border border-stone-200 space-y-2">
                <p className="font-display text-3xl font-semibold text-navy-950">
                  {a.numericValue}
                  <span className="text-gold-600">{a.suffix}</span>
                </p>
                <p className="font-semibold text-sm text-navy-900">{a.label}</p>
                <p className="text-xs text-slate-500">{a.description}</p>
                <div className="flex justify-between pt-2 border-t border-stone-100 text-xs">
                  <span>{a.isActive ? "Active" : "Hidden"}</span>
                  <div className="space-x-2">
                    <button type="button" onClick={() => setEditingAchievement(a)} className="text-navy-900 font-semibold">
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        runAction(
                          () => apiFetch(`/api/admin/achievements/${a.id}`, { method: "DELETE", headers: authHeaders }),
                          "Achievement removed."
                        )
                      }
                      className="text-red-600 font-semibold"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TILE FEATURES */}
      {section === "features" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-display text-2xl font-semibold text-navy-950">Tile Features &amp; Benefits</h3>
            <button
              type="button"
              onClick={() =>
                setEditingFeature({
                  title: "",
                  description: "",
                  technicalNote: "",
                  iconName: "shield",
                  displayOrder: features.length + 1,
                  isActive: true,
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gold-500 text-navy-950 text-xs font-bold uppercase"
            >
              <Plus className="w-4 h-4" /> Add Feature
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {features.map((f) => (
              <div key={f.id} className="bg-white p-5 rounded-xl border border-stone-200 space-y-2">
                <div className="flex justify-between items-start">
                  <h4 className="font-display text-xl font-semibold text-navy-950">{f.title}</h4>
                  <span className="text-xs font-mono text-slate-400">{f.technicalNote}</span>
                </div>
                <p className="text-xs text-slate-600">{f.description}</p>
                <div className="flex justify-between pt-2 border-t border-stone-100 text-xs">
                  <span>{f.isActive ? "Active" : "Hidden"}</span>
                  <div className="space-x-2">
                    <button type="button" onClick={() => setEditingFeature(f)} className="text-navy-900 font-semibold">
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        runAction(
                          () => apiFetch(`/api/admin/features/${f.id}`, { method: "DELETE", headers: authHeaders }),
                          "Feature removed."
                        )
                      }
                      className="text-red-600 font-semibold"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SURFACES */}
      {section === "surfaces" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {surfaces.map((s) => (
            <div key={s.id} className="bg-white rounded-xl border border-stone-200 overflow-hidden flex">
              <img src={s.imageUrl} alt={s.name} className="w-32 object-cover shrink-0" />
              <div className="p-4 flex-1 space-y-2">
                <h4 className="font-display text-2xl font-semibold text-navy-950">{s.name}</h4>
                <p className="text-xs text-slate-600 line-clamp-2">{s.tagline}</p>
                <div className="flex items-center justify-between pt-2 text-xs">
                  <span className="font-mono text-slate-500">360° Scene: {s.scene360Id}</span>
                  <button
                    type="button"
                    onClick={() => setEditingSurface(s)}
                    className="inline-flex items-center gap-1 text-navy-900 font-semibold"
                  >
                    <Edit2 className="w-3.5 h-3.5" /> Edit
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CATALOGS */}
      {section === "catalogs" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-display text-2xl font-semibold text-navy-950">Digital Catalogs (PDF)</h3>
            <button
              type="button"
              onClick={() =>
                setEditingCatalog({
                  title: "",
                  edition: "2026 Edition",
                  description: "",
                  categoryTag: "Collections",
                  fileUrl: "",
                  coverImageUrl: "/images/hero-marble-living.jpg",
                  pageCount: 24,
                  fileSizeLabel: "Generated Live PDF",
                  isActive: true,
                  displayOrder: catalogs.length + 1,
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gold-500 text-navy-950 text-xs font-bold uppercase"
            >
              <Plus className="w-4 h-4" /> Add Catalog
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {catalogs.map((c) => (
              <div key={c.id} className="bg-white p-5 rounded-xl border border-stone-200 space-y-2">
                <span className="text-[10px] font-bold uppercase text-gold-600">{c.edition}</span>
                <h4 className="font-display text-xl font-semibold text-navy-950">{c.title}</h4>
                <p className="text-xs text-slate-600 line-clamp-2">{c.description}</p>
                <div className="flex justify-between pt-3 border-t border-stone-100 text-xs">
                  <a href={`/api/catalogs/${c.id}/download`} target="_blank" rel="noreferrer" className="text-gold-600 font-semibold">
                    Test PDF
                  </a>
                  <div className="space-x-2">
                    <button type="button" onClick={() => setEditingCatalog(c)} className="text-navy-900 font-semibold">
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        runAction(
                          () => apiFetch(`/api/admin/catalogs/${c.id}`, { method: "DELETE", headers: authHeaders }),
                          "Catalog removed."
                        )
                      }
                      className="text-red-600 font-semibold"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PACARD SERVICES */}
      {section === "services" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-display text-2xl font-semibold text-navy-950">PACARD Services (Searchable)</h3>
            <button
              type="button"
              onClick={() =>
                setEditingService({
                  title: "",
                  serviceCode: `PAC-0${services.length + 1}`,
                  serviceType: "PACARD Advisory",
                  summary: "",
                  description: "",
                  deliverablesCsv: "Specification Report, Technical Audit",
                  imageUrl: "/images/surface-floor-lobby.jpg",
                  isActive: true,
                  displayOrder: services.length + 1,
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gold-500 text-navy-950 text-xs font-bold uppercase"
            >
              <Plus className="w-4 h-4" /> Add PACARD Service
            </button>
          </div>
          <div className="space-y-3">
            {services.map((s) => (
              <div key={s.id} className="bg-white p-5 rounded-xl border border-stone-200 flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-slate-500">{s.serviceCode}</span>
                    <span className="text-xs font-semibold text-gold-600">{s.serviceType}</span>
                    <span className={`text-[11px] font-semibold ${s.isActive ? "text-emerald-700" : "text-slate-400"}`}>
                      {s.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <h4 className="font-display text-xl font-semibold text-navy-950">{s.title}</h4>
                  <p className="text-xs text-slate-600">{s.summary}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditingService({ ...s, deliverablesCsv: s.deliverables.join(", ") })}
                    className="p-2 text-navy-900 hover:bg-stone-100 rounded-lg"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      runAction(
                        () => apiFetch(`/api/admin/services/${s.id}`, { method: "DELETE", headers: authHeaders }),
                        "Service deleted."
                      )
                    }
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SITE CONTENT BLOCKS (About, Warranty, Installation Guide, Contact Info, Intro) */}
      {section === "pages" && (
        <div className="space-y-4">
          <h3 className="font-display text-2xl font-semibold text-navy-950">
            Warranty, Guides, About &amp; Contact Content Blocks
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {contentBlocks.map((b) => (
              <div key={b.id} className="bg-white p-5 rounded-xl border border-stone-200 space-y-2">
                <span className="px-2.5 py-0.5 rounded bg-navy-900/10 text-navy-900 font-mono text-xs">
                  {b.contentKey}
                </span>
                <h4 className="font-display text-xl font-semibold text-navy-950">{b.title}</h4>
                <p className="text-xs text-slate-500">{b.subtitle}</p>
                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setEditingBlock({ ...b })}
                    className="text-xs font-bold uppercase tracking-wider text-navy-900 hover:text-gold-600"
                  >
                    Edit Content JSON →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODALS */}
      {editingBanner && (
        <div className="fixed inset-0 z-50 bg-navy-950/70 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runAction(
                () =>
                  editingBanner.id
                    ? apiFetch(`/api/admin/banners/${editingBanner.id}`, {
                        method: "PUT",
                        headers: authHeaders,
                        body: JSON.stringify(editingBanner),
                      })
                    : apiFetch("/api/admin/banners", {
                        method: "POST",
                        headers: authHeaders,
                        body: JSON.stringify(editingBanner),
                      }),
                "Hero banner saved."
              ).then(() => setEditingBanner(null));
            }}
            className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-3"
          >
            <h3 className="font-display text-2xl font-semibold">Hero Banner</h3>
            <input required placeholder="Headline" value={editingBanner.title || ""} onChange={(e) => setEditingBanner({ ...editingBanner, title: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" />
            <input placeholder="Subtitle" value={editingBanner.subtitle || ""} onChange={(e) => setEditingBanner({ ...editingBanner, subtitle: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" />
            <textarea rows={2} placeholder="Description" value={editingBanner.description || ""} onChange={(e) => setEditingBanner({ ...editingBanner, description: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" />
            <div className="flex gap-2">
              <input placeholder="Image URL" value={editingBanner.imageUrl || ""} onChange={(e) => setEditingBanner({ ...editingBanner, imageUrl: e.target.value })} className="flex-1 px-3 py-2 text-sm border rounded-lg" />
              <label className="px-3 py-2 bg-stone-100 rounded-lg text-xs font-semibold cursor-pointer inline-flex items-center gap-1">
                <Upload className="w-3.5 h-3.5" /> Upload
                <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadAsset(e.target.files[0], "banners", (u) => setEditingBanner({ ...editingBanner, imageUrl: u }))} />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input placeholder="Primary CTA Link" value={editingBanner.primaryCtaLink || ""} onChange={(e) => setEditingBanner({ ...editingBanner, primaryCtaLink: e.target.value })} className="px-3 py-2 text-sm border rounded-lg" />
              <input type="number" placeholder="Order" value={editingBanner.displayOrder || 1} onChange={(e) => setEditingBanner({ ...editingBanner, displayOrder: Number(e.target.value) })} className="px-3 py-2 text-sm border rounded-lg" />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={Boolean(editingBanner.isActive)} onChange={(e) => setEditingBanner({ ...editingBanner, isActive: e.target.checked })} /> Active
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingBanner(null)} className="px-4 py-2 text-sm">Cancel</button>
              <button type="submit" className="px-5 py-2 bg-navy-900 text-white rounded-lg text-xs font-bold uppercase">Save</button>
            </div>
          </form>
        </div>
      )}

      {editingAchievement && (
        <div className="fixed inset-0 z-50 bg-navy-950/70 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runAction(
                () =>
                  editingAchievement.id
                    ? apiFetch(`/api/admin/achievements/${editingAchievement.id}`, { method: "PUT", headers: authHeaders, body: JSON.stringify(editingAchievement) })
                    : apiFetch("/api/admin/achievements", { method: "POST", headers: authHeaders, body: JSON.stringify(editingAchievement) }),
                "Achievement saved."
              ).then(() => setEditingAchievement(null));
            }}
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3"
          >
            <h3 className="font-display text-2xl font-semibold">Achievement Counter</h3>
            <input required placeholder="Label" value={editingAchievement.label || ""} onChange={(e) => setEditingAchievement({ ...editingAchievement, label: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" />
            <div className="grid grid-cols-2 gap-2">
              <input type="number" required placeholder="Numeric Value" value={editingAchievement.numericValue ?? 0} onChange={(e) => setEditingAchievement({ ...editingAchievement, numericValue: Number(e.target.value) })} className="px-3 py-2 text-sm border rounded-lg" />
              <input placeholder="Suffix (e.g. +, M sq.ft)" value={editingAchievement.suffix || ""} onChange={(e) => setEditingAchievement({ ...editingAchievement, suffix: e.target.value })} className="px-3 py-2 text-sm border rounded-lg" />
            </div>
            <input placeholder="Description" value={editingAchievement.description || ""} onChange={(e) => setEditingAchievement({ ...editingAchievement, description: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={Boolean(editingAchievement.isActive)} onChange={(e) => setEditingAchievement({ ...editingAchievement, isActive: e.target.checked })} /> Active
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingAchievement(null)} className="px-4 py-2 text-sm">Cancel</button>
              <button type="submit" className="px-5 py-2 bg-navy-900 text-white rounded-lg text-xs font-bold uppercase">Save</button>
            </div>
          </form>
        </div>
      )}

      {editingFeature && (
        <div className="fixed inset-0 z-50 bg-navy-950/70 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runAction(
                () =>
                  editingFeature.id
                    ? apiFetch(`/api/admin/features/${editingFeature.id}`, { method: "PUT", headers: authHeaders, body: JSON.stringify(editingFeature) })
                    : apiFetch("/api/admin/features", { method: "POST", headers: authHeaders, body: JSON.stringify(editingFeature) }),
                "Tile feature saved."
              ).then(() => setEditingFeature(null));
            }}
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3"
          >
            <h3 className="font-display text-2xl font-semibold">Tile Feature</h3>
            <input required placeholder="Title" value={editingFeature.title || ""} onChange={(e) => setEditingFeature({ ...editingFeature, title: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" />
            <textarea rows={3} placeholder="Description" value={editingFeature.description || ""} onChange={(e) => setEditingFeature({ ...editingFeature, description: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" />
            <input placeholder="Technical Note (e.g. ISO 10545)" value={editingFeature.technicalNote || ""} onChange={(e) => setEditingFeature({ ...editingFeature, technicalNote: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={Boolean(editingFeature.isActive)} onChange={(e) => setEditingFeature({ ...editingFeature, isActive: e.target.checked })} /> Active
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingFeature(null)} className="px-4 py-2 text-sm">Cancel</button>
              <button type="submit" className="px-5 py-2 bg-navy-900 text-white rounded-lg text-xs font-bold uppercase">Save</button>
            </div>
          </form>
        </div>
      )}

      {editingSurface && (
        <div className="fixed inset-0 z-50 bg-navy-950/70 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runAction(
                () =>
                  apiFetch(`/api/admin/surfaces/${editingSurface.id}`, {
                    method: "PUT",
                    headers: authHeaders,
                    body: JSON.stringify(editingSurface),
                  }),
                "Surface updated."
              ).then(() => setEditingSurface(null));
            }}
            className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-3"
          >
            <h3 className="font-display text-2xl font-semibold">Edit Surface: {editingSurface.name}</h3>
            <input required value={editingSurface.tagline} onChange={(e) => setEditingSurface({ ...editingSurface, tagline: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" />
            <textarea rows={3} value={editingSurface.description} onChange={(e) => setEditingSurface({ ...editingSurface, description: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" />
            <input value={editingSurface.imageUrl} onChange={(e) => setEditingSurface({ ...editingSurface, imageUrl: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingSurface(null)} className="px-4 py-2 text-sm">Cancel</button>
              <button type="submit" className="px-5 py-2 bg-navy-900 text-white rounded-lg text-xs font-bold uppercase">Save</button>
            </div>
          </form>
        </div>
      )}

      {editingCatalog && (
        <div className="fixed inset-0 z-50 bg-navy-950/70 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runAction(
                () =>
                  editingCatalog.id
                    ? apiFetch(`/api/admin/catalogs/${editingCatalog.id}`, { method: "PUT", headers: authHeaders, body: JSON.stringify(editingCatalog) })
                    : apiFetch("/api/admin/catalogs", { method: "POST", headers: authHeaders, body: JSON.stringify(editingCatalog) }),
                "Catalog saved."
              ).then(() => setEditingCatalog(null));
            }}
            className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-3"
          >
            <h3 className="font-display text-2xl font-semibold">Catalog Document</h3>
            <input required placeholder="Title" value={editingCatalog.title || ""} onChange={(e) => setEditingCatalog({ ...editingCatalog, title: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" />
            <input placeholder="Edition" value={editingCatalog.edition || ""} onChange={(e) => setEditingCatalog({ ...editingCatalog, edition: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" />
            <textarea rows={2} placeholder="Description" value={editingCatalog.description || ""} onChange={(e) => setEditingCatalog({ ...editingCatalog, description: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" />
            <div className="flex gap-2">
              <input placeholder="PDF URL (leave blank for auto-generated PDF)" value={editingCatalog.fileUrl || ""} onChange={(e) => setEditingCatalog({ ...editingCatalog, fileUrl: e.target.value })} className="flex-1 px-3 py-2 text-sm border rounded-lg" />
              <label className="px-3 py-2 bg-stone-100 rounded-lg text-xs font-semibold cursor-pointer inline-flex items-center gap-1">
                <Upload className="w-3.5 h-3.5" /> Upload PDF
                <input type="file" accept=".pdf" className="hidden" onChange={(e) => e.target.files?.[0] && uploadAsset(e.target.files[0], "catalogs", (u) => setEditingCatalog({ ...editingCatalog, fileUrl: u, fileSizeLabel: "Uploaded PDF" }))} />
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingCatalog(null)} className="px-4 py-2 text-sm">Cancel</button>
              <button type="submit" className="px-5 py-2 bg-navy-900 text-white rounded-lg text-xs font-bold uppercase">Save</button>
            </div>
          </form>
        </div>
      )}

      {editingService && (
        <div className="fixed inset-0 z-50 bg-navy-950/70 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const payload = {
                title: editingService.title || "",
                slug: editingService.slug || null,
                serviceCode: editingService.serviceCode || "PAC-NEW",
                serviceType: editingService.serviceType || "PACARD Advisory",
                summary: editingService.summary || "",
                description: editingService.description || "",
                deliverables: (editingService.deliverablesCsv || "").split(",").map((s) => s.trim()).filter(Boolean),
                imageUrl: editingService.imageUrl || "/images/surface-floor-lobby.jpg",
                isActive: editingService.isActive ?? true,
                displayOrder: editingService.displayOrder ?? 1,
              };
              runAction(
                () =>
                  editingService.id
                    ? apiFetch(`/api/admin/services/${editingService.id}`, { method: "PUT", headers: authHeaders, body: JSON.stringify(payload) })
                    : apiFetch("/api/admin/services", { method: "POST", headers: authHeaders, body: JSON.stringify(payload) }),
                "PACARD service saved."
              ).then(() => setEditingService(null));
            }}
            className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-3"
          >
            <h3 className="font-display text-2xl font-semibold">PACARD Service</h3>
            <input required placeholder="Service Title" value={editingService.title || ""} onChange={(e) => setEditingService({ ...editingService, title: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" />
            <div className="grid grid-cols-2 gap-2">
              <input required placeholder="Code (e.g. PAC-06)" value={editingService.serviceCode || ""} onChange={(e) => setEditingService({ ...editingService, serviceCode: e.target.value })} className="px-3 py-2 text-sm border rounded-lg font-mono" />
              <input placeholder="Type" value={editingService.serviceType || ""} onChange={(e) => setEditingService({ ...editingService, serviceType: e.target.value })} className="px-3 py-2 text-sm border rounded-lg" />
            </div>
            <input placeholder="Short Summary" value={editingService.summary || ""} onChange={(e) => setEditingService({ ...editingService, summary: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" />
            <textarea rows={3} placeholder="Full Description" value={editingService.description || ""} onChange={(e) => setEditingService({ ...editingService, description: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" />
            <input placeholder="Deliverables (comma-separated)" value={editingService.deliverablesCsv || ""} onChange={(e) => setEditingService({ ...editingService, deliverablesCsv: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={Boolean(editingService.isActive)} onChange={(e) => setEditingService({ ...editingService, isActive: e.target.checked })} /> Active
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingService(null)} className="px-4 py-2 text-sm">Cancel</button>
              <button type="submit" className="px-5 py-2 bg-navy-900 text-white rounded-lg text-xs font-bold uppercase">Save</button>
            </div>
          </form>
        </div>
      )}

      {editingBlock && (
        <div className="fixed inset-0 z-50 bg-navy-950/70 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runAction(
                () =>
                  apiFetch(`/api/admin/content/${editingBlock.contentKey}`, {
                    method: "PUT",
                    headers: authHeaders,
                    body: JSON.stringify(editingBlock),
                  }),
                `Content block '${editingBlock.contentKey}' updated.`
              ).then(() => setEditingBlock(null));
            }}
            className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-3"
          >
            <h3 className="font-display text-2xl font-semibold">Edit Page Block: {editingBlock.contentKey}</h3>
            <input required value={editingBlock.title} onChange={(e) => setEditingBlock({ ...editingBlock, title: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" />
            <input value={editingBlock.subtitle} onChange={(e) => setEditingBlock({ ...editingBlock, subtitle: e.target.value })} className="w-full px-3 py-2 text-sm border rounded-lg" />
            <textarea rows={10} value={editingBlock.contentJson} onChange={(e) => setEditingBlock({ ...editingBlock, contentJson: e.target.value })} className="w-full px-3 py-2 text-xs font-mono border rounded-lg" />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingBlock(null)} className="px-4 py-2 text-sm">Cancel</button>
              <button type="submit" className="px-5 py-2 bg-navy-900 text-white rounded-lg text-xs font-bold uppercase">Save Block</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
