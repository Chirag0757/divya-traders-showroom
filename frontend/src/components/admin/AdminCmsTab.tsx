"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Edit2, Plus, Trash2, Upload } from "lucide-react";
import type {
  AchievementStat,
  ApiResponse,
  CatalogDocument,
  HeroBanner,
  PacardService,
  PagedResponse,
  SiteContentBlock,
  SurfaceApplication,
  TileFeature,
} from "@/lib/types";
import { apiFetch } from "@/lib/api";
import { AdminModal } from "./AdminModal";
import { AdminPaginationBar } from "./AdminPaginationBar";

type CmsSection =
  | "banners"
  | "achievements"
  | "features"
  | "surfaces"
  | "catalogs"
  | "services"
  | "pages";

interface AdminCmsTabProps {
  token: string;
  onRefresh: () => Promise<void>;
}

const EMPTY_PAGED = <T,>(pageSize: number): PagedResponse<T> => ({
  items: [],
  pageNumber: 1,
  pageSize,
  totalRecords: 0,
  totalPages: 1,
  hasPreviousPage: false,
  hasNextPage: false,
});

export function AdminCmsTab({ token, onRefresh }: AdminCmsTabProps) {
  const [section, setSection] = useState<CmsSection>("banners");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const [bannersPaged, setBannersPaged] = useState<PagedResponse<HeroBanner>>(() => EMPTY_PAGED(10));
  const [achievementsPaged, setAchievementsPaged] = useState<PagedResponse<AchievementStat>>(() => EMPTY_PAGED(10));
  const [featuresPaged, setFeaturesPaged] = useState<PagedResponse<TileFeature>>(() => EMPTY_PAGED(10));
  const [surfacesPaged, setSurfacesPaged] = useState<PagedResponse<SurfaceApplication>>(() => EMPTY_PAGED(10));
  const [catalogsPaged, setCatalogsPaged] = useState<PagedResponse<CatalogDocument>>(() => EMPTY_PAGED(10));
  const [servicesPaged, setServicesPaged] = useState<PagedResponse<PacardService>>(() => EMPTY_PAGED(10));
  const [contentPaged, setContentPaged] = useState<PagedResponse<SiteContentBlock>>(() => EMPTY_PAGED(10));

  // Modal state
  const [editingBanner, setEditingBanner] = useState<Partial<HeroBanner> | null>(null);
  const [editingAchievement, setEditingAchievement] = useState<Partial<AchievementStat> | null>(null);
  const [editingFeature, setEditingFeature] = useState<Partial<TileFeature> | null>(null);
  const [editingSurface, setEditingSurface] = useState<SurfaceApplication | null>(null);
  const [editingCatalog, setEditingCatalog] = useState<Partial<CatalogDocument> | null>(null);
  const [editingService, setEditingService] = useState<
    (Partial<PacardService> & { deliverablesCsv?: string }) | null
  >(null);
  const [editingBlock, setEditingBlock] = useState<SiteContentBlock | null>(null);

  const authHeaders = { Authorization: `Bearer ${token}` };
  const hasModalOpen = Boolean(
    editingBanner ||
      editingAchievement ||
      editingFeature ||
      editingSurface ||
      editingCatalog ||
      editingService ||
      editingBlock
  );

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 250);
    return () => clearTimeout(t);
  }, [search]);

  const loadSection = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const params = new URLSearchParams({
        pageNumber: String(page),
        pageSize: String(pageSize),
        sortDirection: "ASC",
      });
      if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());

      const qs = params.toString();
      const opts = { headers: { Authorization: `Bearer ${token}` } };

      switch (section) {
        case "banners": {
          const res = await apiFetch<ApiResponse<PagedResponse<HeroBanner>>>(`/api/showroom/banners?${qs}`, opts);
          setBannersPaged(res.data);
          break;
        }
        case "achievements": {
          const res = await apiFetch<ApiResponse<PagedResponse<AchievementStat>>>(`/api/showroom/achievements?${qs}`, opts);
          setAchievementsPaged(res.data);
          break;
        }
        case "features": {
          const res = await apiFetch<ApiResponse<PagedResponse<TileFeature>>>(`/api/showroom/features?${qs}`, opts);
          setFeaturesPaged(res.data);
          break;
        }
        case "surfaces": {
          const res = await apiFetch<ApiResponse<PagedResponse<SurfaceApplication>>>(`/api/showroom/surfaces?${qs}`, opts);
          setSurfacesPaged(res.data);
          break;
        }
        case "catalogs": {
          const res = await apiFetch<ApiResponse<PagedResponse<CatalogDocument>>>(`/api/catalogs?${qs}`, opts);
          setCatalogsPaged(res.data);
          break;
        }
        case "services": {
          const res = await apiFetch<ApiResponse<PagedResponse<PacardService>>>(`/api/services?${qs}`, opts);
          setServicesPaged(res.data);
          break;
        }
        case "pages": {
          const res = await apiFetch<ApiResponse<PagedResponse<SiteContentBlock>>>(`/api/showroom/content?${qs}`, opts);
          setContentPaged(res.data);
          break;
        }
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed to load CMS records.");
    } finally {
      setLoading(false);
    }
  }, [token, section, page, pageSize, debouncedSearch]);

  useEffect(() => {
    loadSection();
  }, [loadSection]);

  const switchSection = (next: CmsSection) => {
    setSection(next);
    setPage(1);
    setSearch("");
    setDebouncedSearch("");
    setErr(null);
    setMsg(null);
  };

  const uploadAsset = async (file: File, folder: string, cb: (url: string) => void) => {
    setUploading(true);
    setErr(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch(`/api/admin/uploads?folder=${encodeURIComponent(folder)}`, {
        method: "POST",
        headers: authHeaders,
        body: fd,
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.message || "Upload failed");
      }
      const data = await res.json();
      cb(data.data?.url ?? data.url);
      setMsg("Uploaded asset successfully.");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const runAction = async (fn: () => Promise<void>, successText: string) => {
    setErr(null);
    setMsg(null);
    setSaving(true);
    try {
      await fn();
      setMsg(successText);
      await Promise.all([loadSection(), onRefresh()]);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Operation failed.");
      throw e;
    } finally {
      setSaving(false);
    }
  };

  const activePaged: PagedResponse<unknown> =
    section === "banners"
      ? bannersPaged
      : section === "achievements"
      ? achievementsPaged
      : section === "features"
      ? featuresPaged
      : section === "surfaces"
      ? surfacesPaged
      : section === "catalogs"
      ? catalogsPaged
      : section === "services"
      ? servicesPaged
      : contentPaged;

  return (
    <div className="space-y-6">
      {err && !hasModalOpen && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{err}</div>
      )}
      {msg && !hasModalOpen && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">{msg}</div>
      )}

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
            onClick={() => switchSection(key)}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors ${
              section === key ? "bg-navy-900 text-white" : "text-slate-600 hover:bg-stone-100"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
        {/* Shared Toolbar */}
        <div className="p-4 border-b border-stone-200 bg-stone-50/70 flex flex-wrap items-center justify-between gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={`Search ${section}...`}
            className="flex-1 min-w-[200px] max-w-md px-3.5 py-2 text-sm bg-white border border-stone-300 rounded-lg"
          />

          <div className="flex items-center gap-3">
            {section === "banners" && (
              <button
                type="button"
                onClick={() => {
                  setErr(null);
                  setMsg(null);
                  setEditingBanner({
                    title: "",
                    subtitle: "DIVYA TRADERS SHOWROOM",
                    description: "",
                    imageUrl: "/images/hero-marble-living.jpg",
                    primaryCtaText: "Explore Collections",
                    primaryCtaLink: "/collections",
                    secondaryCtaText: "Discover More",
                    secondaryCtaLink: "/about",
                    displayOrder: bannersPaged.totalRecords + 1,
                    isActive: true,
                  });
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gold-500 text-navy-950 text-xs font-bold uppercase"
              >
                <Plus className="w-4 h-4" /> Add Banner
              </button>
            )}
            {section === "achievements" && (
              <button
                type="button"
                onClick={() => {
                  setErr(null);
                  setMsg(null);
                  setEditingAchievement({
                    label: "",
                    numericValue: 100,
                    suffix: "+",
                    description: "",
                    iconName: "award",
                    displayOrder: achievementsPaged.totalRecords + 1,
                    isActive: true,
                  });
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gold-500 text-navy-950 text-xs font-bold uppercase"
              >
                <Plus className="w-4 h-4" /> Add Stat
              </button>
            )}
            {section === "features" && (
              <button
                type="button"
                onClick={() => {
                  setErr(null);
                  setMsg(null);
                  setEditingFeature({
                    title: "",
                    description: "",
                    technicalNote: "",
                    iconName: "shield",
                    displayOrder: featuresPaged.totalRecords + 1,
                    isActive: true,
                  });
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gold-500 text-navy-950 text-xs font-bold uppercase"
              >
                <Plus className="w-4 h-4" /> Add Feature
              </button>
            )}
            {section === "catalogs" && (
              <button
                type="button"
                onClick={() => {
                  setErr(null);
                  setMsg(null);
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
                    displayOrder: catalogsPaged.totalRecords + 1,
                  });
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gold-500 text-navy-950 text-xs font-bold uppercase"
              >
                <Plus className="w-4 h-4" /> Add Catalog
              </button>
            )}
            {section === "services" && (
              <button
                type="button"
                onClick={() => {
                  setErr(null);
                  setMsg(null);
                  setEditingService({
                    title: "",
                    serviceCode: `PAC-0${servicesPaged.totalRecords + 1}`,
                    serviceType: "PACARD Advisory",
                    summary: "",
                    description: "",
                    deliverablesCsv: "Specification Report, Technical Audit",
                    imageUrl: "/images/surface-floor-lobby.jpg",
                    isActive: true,
                    displayOrder: servicesPaged.totalRecords + 1,
                  });
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gold-500 text-navy-950 text-xs font-bold uppercase"
              >
                <Plus className="w-4 h-4" /> Add PACARD Service
              </button>
            )}
          </div>
        </div>

        {/* Section Content */}
        <div className={`p-5 ${loading ? "opacity-60" : ""}`}>
          {section === "banners" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {bannersPaged.items.map((b) => (
                <div key={b.id} className="bg-stone-50/50 rounded-xl border border-stone-200 overflow-hidden flex flex-col">
                  <img src={b.imageUrl} alt={b.title} className="h-40 w-full object-cover" />
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-gold-600">{b.subtitle}</span>
                      <h4 className="font-display text-xl font-semibold text-navy-950">{b.title}</h4>
                      <p className="text-xs text-slate-600 line-clamp-2 mt-1">{b.description}</p>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-stone-200 text-xs">
                      <span className={b.isActive ? "text-emerald-700 font-semibold" : "text-slate-400"}>
                        {b.isActive ? "Active" : "Inactive"} · Order {b.displayOrder}
                      </span>
                      <div className="space-x-2">
                        <button type="button" onClick={() => { setErr(null); setMsg(null); setEditingBanner(b); }} className="text-navy-900 font-semibold">
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            runAction(
                              () => apiFetch(`/api/showroom/banners/${b.id}`, { method: "DELETE", headers: authHeaders }),
                              "Banner deleted."
                            ).catch(() => {})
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
          )}

          {section === "achievements" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {achievementsPaged.items.map((a) => (
                <div key={a.id} className="bg-stone-50/50 p-5 rounded-xl border border-stone-200 space-y-2">
                  <p className="font-display text-3xl font-semibold text-navy-950">
                    {a.numericValue}
                    <span className="text-gold-600">{a.suffix}</span>
                  </p>
                  <p className="font-semibold text-sm text-navy-900">{a.label}</p>
                  <p className="text-xs text-slate-500">{a.description}</p>
                  <div className="flex justify-between pt-2 border-t border-stone-200 text-xs">
                    <span>{a.isActive ? "Active" : "Hidden"}</span>
                    <div className="space-x-2">
                      <button type="button" onClick={() => { setErr(null); setMsg(null); setEditingAchievement(a); }} className="text-navy-900 font-semibold">
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          runAction(
                            () => apiFetch(`/api/showroom/achievements/${a.id}`, { method: "DELETE", headers: authHeaders }),
                            "Achievement removed."
                          ).catch(() => {})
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
          )}

          {section === "features" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {featuresPaged.items.map((f) => (
                <div key={f.id} className="bg-stone-50/50 p-5 rounded-xl border border-stone-200 space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <h4 className="font-display text-xl font-semibold text-navy-950">{f.title}</h4>
                    <span className="text-xs font-mono text-slate-400">{f.technicalNote}</span>
                  </div>
                  <p className="text-xs text-slate-600">{f.description}</p>
                  <div className="flex justify-between pt-2 border-t border-stone-200 text-xs">
                    <span>{f.isActive ? "Active" : "Hidden"}</span>
                    <div className="space-x-2">
                      <button type="button" onClick={() => { setErr(null); setMsg(null); setEditingFeature(f); }} className="text-navy-900 font-semibold">
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          runAction(
                            () => apiFetch(`/api/showroom/features/${f.id}`, { method: "DELETE", headers: authHeaders }),
                            "Feature removed."
                          ).catch(() => {})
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
          )}

          {section === "surfaces" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {surfacesPaged.items.map((s) => (
                <div key={s.id} className="bg-stone-50/50 rounded-xl border border-stone-200 overflow-hidden flex">
                  <img src={s.imageUrl} alt={s.name} className="w-32 object-cover shrink-0" />
                  <div className="p-4 flex-1 space-y-2">
                    <h4 className="font-display text-2xl font-semibold text-navy-950">{s.name}</h4>
                    <p className="text-xs text-slate-600 line-clamp-2">{s.tagline}</p>
                    <div className="flex items-center justify-between pt-2 text-xs">
                      <span className="font-mono text-slate-500">360° Scene: {s.scene360Id}</span>
                      <button
                        type="button"
                        onClick={() => { setErr(null); setMsg(null); setEditingSurface(s); }}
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

          {section === "catalogs" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {catalogsPaged.items.map((c) => (
                <div key={c.id} className="bg-stone-50/50 p-5 rounded-xl border border-stone-200 space-y-2">
                  <span className="text-[10px] font-bold uppercase text-gold-600">{c.edition}</span>
                  <h4 className="font-display text-xl font-semibold text-navy-950">{c.title}</h4>
                  <p className="text-xs text-slate-600 line-clamp-2">{c.description}</p>
                  <div className="flex justify-between pt-3 border-t border-stone-200 text-xs">
                    <a href={`/api/catalogs/${c.id}/download`} target="_blank" rel="noreferrer" className="text-gold-600 font-semibold">
                      Test PDF
                    </a>
                    <div className="space-x-2">
                      <button type="button" onClick={() => { setErr(null); setMsg(null); setEditingCatalog(c); }} className="text-navy-900 font-semibold">
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          runAction(
                            () => apiFetch(`/api/catalogs/${c.id}`, { method: "DELETE", headers: authHeaders }),
                            "Catalog removed."
                          ).catch(() => {})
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
          )}

          {section === "services" && (
            <div className="space-y-3">
              {servicesPaged.items.map((s) => (
                <div key={s.id} className="bg-stone-50/50 p-5 rounded-xl border border-stone-200 flex items-center justify-between gap-4">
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
                      onClick={() => { setErr(null); setMsg(null); setEditingService({ ...s, deliverablesCsv: s.deliverables.join(", ") }); }}
                      className="p-2 text-navy-900 hover:bg-stone-200 rounded-lg"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        runAction(
                          () => apiFetch(`/api/services/${s.id}`, { method: "DELETE", headers: authHeaders }),
                          "Service deleted."
                        ).catch(() => {})
                      }
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {section === "pages" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {contentPaged.items.map((b) => (
                <div key={b.id} className="bg-stone-50/50 p-5 rounded-xl border border-stone-200 space-y-2">
                  <span className="px-2.5 py-0.5 rounded bg-navy-900/10 text-navy-900 font-mono text-xs">
                    {b.contentKey}
                  </span>
                  <h4 className="font-display text-xl font-semibold text-navy-950">{b.title}</h4>
                  <p className="text-xs text-slate-500">{b.subtitle}</p>
                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() => { setErr(null); setMsg(null); setEditingBlock({ ...b }); }}
                      className="text-xs font-bold uppercase tracking-wider text-navy-900 hover:text-gold-600"
                    >
                      Edit Content JSON →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activePaged.items.length === 0 && (
            <p className="py-8 text-center text-sm text-slate-500">
              {loading ? "Loading..." : "No matching records found."}
            </p>
          )}
        </div>

        <AdminPaginationBar
          pageNumber={activePaged.pageNumber}
          pageSize={pageSize}
          totalRecords={activePaged.totalRecords}
          totalPages={activePaged.totalPages}
          hasPreviousPage={activePaged.hasPreviousPage}
          hasNextPage={activePaged.hasNextPage}
          loading={loading}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
          }}
        />
      </div>

      {/* HERO BANNER MODAL */}
      {editingBanner && (
        <AdminModal
          title={editingBanner.id ? "Edit Hero Banner" : "Add Hero Banner"}
          onClose={() => setEditingBanner(null)}
          onSubmit={(e) => {
            e.preventDefault();
            runAction(
              () =>
                editingBanner.id
                  ? apiFetch(`/api/showroom/banners/${editingBanner.id}`, {
                      method: "PUT",
                      headers: authHeaders,
                      body: JSON.stringify(editingBanner),
                    })
                  : apiFetch("/api/showroom/banners", {
                      method: "POST",
                      headers: authHeaders,
                      body: JSON.stringify(editingBanner),
                    }),
              "Hero banner saved."
            )
              .then(() => setEditingBanner(null))
              .catch(() => {});
          }}
          submitLabel="Save Banner"
          maxWidthClass="max-w-4xl"
          error={err}
          notice={msg}
          submitting={saving}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Headline *</label>
              <input required value={editingBanner.title || ""} onChange={(e) => setEditingBanner({ ...editingBanner, title: e.target.value })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Subtitle</label>
              <input value={editingBanner.subtitle || ""} onChange={(e) => setEditingBanner({ ...editingBanner, subtitle: e.target.value })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Display Order</label>
              <input type="number" value={editingBanner.displayOrder ?? 1} onChange={(e) => setEditingBanner({ ...editingBanner, displayOrder: Number(e.target.value) })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Primary CTA Text</label>
              <input value={editingBanner.primaryCtaText || ""} onChange={(e) => setEditingBanner({ ...editingBanner, primaryCtaText: e.target.value })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Primary CTA Link</label>
              <input value={editingBanner.primaryCtaLink || ""} onChange={(e) => setEditingBanner({ ...editingBanner, primaryCtaLink: e.target.value })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Secondary CTA Link</label>
              <input value={editingBanner.secondaryCtaLink || ""} onChange={(e) => setEditingBanner({ ...editingBanner, secondaryCtaLink: e.target.value })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-navy-900 mb-1">Image URL or Upload</label>
              <div className="flex gap-2">
                <input
                  value={editingBanner.imageUrl || ""}
                  disabled
                  readOnly
                  className="flex-1 px-3 py-2 text-sm border border-stone-300 rounded-lg bg-stone-100 text-slate-600 cursor-not-allowed"
                />
                <label className="px-3.5 py-2 bg-stone-100 border border-stone-300 rounded-lg text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 hover:bg-stone-200 shrink-0">
                  <Upload className="w-3.5 h-3.5" /> {uploading ? "Uploading..." : "Upload"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) uploadAsset(f, "banners", (u) => setEditingBanner({ ...editingBanner, imageUrl: u }));
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm font-medium pb-2">
              <input type="checkbox" checked={Boolean(editingBanner.isActive)} onChange={(e) => setEditingBanner({ ...editingBanner, isActive: e.target.checked })} /> Active
            </label>
          </div>

          <div className="pt-2 border-t border-stone-100">
            <label className="block text-xs font-semibold text-navy-900 mb-1">Description</label>
            <textarea rows={3} value={editingBanner.description || ""} onChange={(e) => setEditingBanner({ ...editingBanner, description: e.target.value })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
          </div>
        </AdminModal>
      )}

      {/* ACHIEVEMENT MODAL */}
      {editingAchievement && (
        <AdminModal
          title={editingAchievement.id ? "Edit Achievement Counter" : "Add Achievement Counter"}
          onClose={() => setEditingAchievement(null)}
          onSubmit={(e) => {
            e.preventDefault();
            runAction(
              () =>
                editingAchievement.id
                  ? apiFetch(`/api/showroom/achievements/${editingAchievement.id}`, { method: "PUT", headers: authHeaders, body: JSON.stringify(editingAchievement) })
                  : apiFetch("/api/showroom/achievements", { method: "POST", headers: authHeaders, body: JSON.stringify(editingAchievement) }),
              "Achievement saved."
            )
              .then(() => setEditingAchievement(null))
              .catch(() => {});
          }}
          submitLabel="Save Achievement"
          maxWidthClass="max-w-4xl"
          error={err}
          notice={msg}
          submitting={saving}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Label *</label>
              <input required value={editingAchievement.label || ""} onChange={(e) => setEditingAchievement({ ...editingAchievement, label: e.target.value })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Numeric Value *</label>
              <input type="number" required value={editingAchievement.numericValue ?? 0} onChange={(e) => setEditingAchievement({ ...editingAchievement, numericValue: Number(e.target.value) })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Suffix (e.g. +, M sq.ft)</label>
              <input value={editingAchievement.suffix || ""} onChange={(e) => setEditingAchievement({ ...editingAchievement, suffix: e.target.value })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Icon Name</label>
              <input value={editingAchievement.iconName || ""} onChange={(e) => setEditingAchievement({ ...editingAchievement, iconName: e.target.value })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Display Order</label>
              <input type="number" value={editingAchievement.displayOrder ?? 1} onChange={(e) => setEditingAchievement({ ...editingAchievement, displayOrder: Number(e.target.value) })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <label className="flex items-center gap-2 text-sm font-medium pb-2">
              <input type="checkbox" checked={Boolean(editingAchievement.isActive)} onChange={(e) => setEditingAchievement({ ...editingAchievement, isActive: e.target.checked })} /> Active
            </label>
          </div>

          <div className="pt-2 border-t border-stone-100">
            <label className="block text-xs font-semibold text-navy-900 mb-1">Description</label>
            <textarea rows={3} value={editingAchievement.description || ""} onChange={(e) => setEditingAchievement({ ...editingAchievement, description: e.target.value })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
          </div>
        </AdminModal>
      )}

      {/* TILE FEATURE MODAL */}
      {editingFeature && (
        <AdminModal
          title={editingFeature.id ? "Edit Tile Feature" : "Add Tile Feature"}
          onClose={() => setEditingFeature(null)}
          onSubmit={(e) => {
            e.preventDefault();
            runAction(
              () =>
                editingFeature.id
                  ? apiFetch(`/api/showroom/features/${editingFeature.id}`, { method: "PUT", headers: authHeaders, body: JSON.stringify(editingFeature) })
                  : apiFetch("/api/showroom/features", { method: "POST", headers: authHeaders, body: JSON.stringify(editingFeature) }),
              "Tile feature saved."
            )
              .then(() => setEditingFeature(null))
              .catch(() => {});
          }}
          submitLabel="Save Feature"
          maxWidthClass="max-w-4xl"
          error={err}
          notice={msg}
          submitting={saving}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Title *</label>
              <input required value={editingFeature.title || ""} onChange={(e) => setEditingFeature({ ...editingFeature, title: e.target.value })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Technical Note</label>
              <input value={editingFeature.technicalNote || ""} onChange={(e) => setEditingFeature({ ...editingFeature, technicalNote: e.target.value })} placeholder="e.g. ISO 10545" className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Icon Name</label>
              <input value={editingFeature.iconName || ""} onChange={(e) => setEditingFeature({ ...editingFeature, iconName: e.target.value })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Display Order</label>
              <input type="number" value={editingFeature.displayOrder ?? 1} onChange={(e) => setEditingFeature({ ...editingFeature, displayOrder: Number(e.target.value) })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <label className="flex items-center gap-2 text-sm font-medium pb-2">
              <input type="checkbox" checked={Boolean(editingFeature.isActive)} onChange={(e) => setEditingFeature({ ...editingFeature, isActive: e.target.checked })} /> Active
            </label>
          </div>

          <div className="pt-2 border-t border-stone-100">
            <label className="block text-xs font-semibold text-navy-900 mb-1">Description</label>
            <textarea rows={3} value={editingFeature.description || ""} onChange={(e) => setEditingFeature({ ...editingFeature, description: e.target.value })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
          </div>
        </AdminModal>
      )}

      {/* SURFACE MODAL */}
      {editingSurface && (
        <AdminModal
          title={`Edit Surface: ${editingSurface.name}`}
          onClose={() => setEditingSurface(null)}
          onSubmit={(e) => {
            e.preventDefault();
            runAction(
              () =>
                apiFetch(`/api/showroom/surfaces/${editingSurface.id}`, {
                  method: "PUT",
                  headers: authHeaders,
                  body: JSON.stringify(editingSurface),
                }),
              "Surface updated."
            )
              .then(() => setEditingSurface(null))
              .catch(() => {});
          }}
          submitLabel="Save Surface"
          maxWidthClass="max-w-4xl"
          error={err}
          notice={msg}
          submitting={saving}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Surface Name *</label>
              <input required value={editingSurface.name} onChange={(e) => setEditingSurface({ ...editingSurface, name: e.target.value })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Tagline *</label>
              <input required value={editingSurface.tagline} onChange={(e) => setEditingSurface({ ...editingSurface, tagline: e.target.value })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">360° Scene ID</label>
              <input value={editingSurface.scene360Id} onChange={(e) => setEditingSurface({ ...editingSurface, scene360Id: e.target.value })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg font-mono" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-navy-900 mb-1">Image URL or Upload</label>
              <div className="flex gap-2">
                <input
                  value={editingSurface.imageUrl}
                  disabled
                  readOnly
                  className="flex-1 px-3 py-2 text-sm border border-stone-300 rounded-lg bg-stone-100 text-slate-600 cursor-not-allowed"
                />
                <label className="px-3.5 py-2 bg-stone-100 border border-stone-300 rounded-lg text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 hover:bg-stone-200 shrink-0">
                  <Upload className="w-3.5 h-3.5" /> {uploading ? "Uploading..." : "Upload"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) uploadAsset(f, "surfaces", (u) => setEditingSurface({ ...editingSurface, imageUrl: u }));
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm font-medium pb-2">
              <input type="checkbox" checked={editingSurface.isActive} onChange={(e) => setEditingSurface({ ...editingSurface, isActive: e.target.checked })} /> Active
            </label>
          </div>

          <div className="pt-2 border-t border-stone-100">
            <label className="block text-xs font-semibold text-navy-900 mb-1">Description</label>
            <textarea rows={3} value={editingSurface.description} onChange={(e) => setEditingSurface({ ...editingSurface, description: e.target.value })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
          </div>
        </AdminModal>
      )}

      {/* CATALOG MODAL */}
      {editingCatalog && (
        <AdminModal
          title={editingCatalog.id ? "Edit Catalog Document" : "Add Catalog Document"}
          onClose={() => setEditingCatalog(null)}
          onSubmit={(e) => {
            e.preventDefault();
            runAction(
              () =>
                editingCatalog.id
                  ? apiFetch(`/api/catalogs/${editingCatalog.id}`, { method: "PUT", headers: authHeaders, body: JSON.stringify(editingCatalog) })
                  : apiFetch("/api/catalogs", { method: "POST", headers: authHeaders, body: JSON.stringify(editingCatalog) }),
              "Catalog saved."
            )
              .then(() => setEditingCatalog(null))
              .catch(() => {});
          }}
          submitLabel="Save Catalog"
          maxWidthClass="max-w-4xl"
          error={err}
          notice={msg}
          submitting={saving}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Title *</label>
              <input required value={editingCatalog.title || ""} onChange={(e) => setEditingCatalog({ ...editingCatalog, title: e.target.value })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Edition</label>
              <input value={editingCatalog.edition || ""} onChange={(e) => setEditingCatalog({ ...editingCatalog, edition: e.target.value })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Category Tag</label>
              <input value={editingCatalog.categoryTag || ""} onChange={(e) => setEditingCatalog({ ...editingCatalog, categoryTag: e.target.value })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Page Count</label>
              <input type="number" value={editingCatalog.pageCount ?? 24} onChange={(e) => setEditingCatalog({ ...editingCatalog, pageCount: Number(e.target.value) })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">File Size Label</label>
              <input value={editingCatalog.fileSizeLabel || ""} onChange={(e) => setEditingCatalog({ ...editingCatalog, fileSizeLabel: e.target.value })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Display Order</label>
              <input type="number" value={editingCatalog.displayOrder ?? 1} onChange={(e) => setEditingCatalog({ ...editingCatalog, displayOrder: Number(e.target.value) })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-navy-900 mb-1">PDF URL or Upload (blank = auto-generated PDF)</label>
              <div className="flex gap-2">
                <input
                  value={editingCatalog.fileUrl || ""}
                  disabled
                  readOnly
                  placeholder="Auto-generated PDF"
                  className="flex-1 px-3 py-2 text-sm border border-stone-300 rounded-lg bg-stone-100 text-slate-600 cursor-not-allowed"
                />
                <label className="px-3.5 py-2 bg-stone-100 border border-stone-300 rounded-lg text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 hover:bg-stone-200 shrink-0">
                  <Upload className="w-3.5 h-3.5" /> {uploading ? "Uploading..." : "Upload PDF"}
                  <input
                    type="file"
                    accept=".pdf"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) uploadAsset(f, "catalogs", (u) => setEditingCatalog({ ...editingCatalog, fileUrl: u, fileSizeLabel: "Uploaded PDF" }));
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm font-medium pb-2">
              <input type="checkbox" checked={Boolean(editingCatalog.isActive)} onChange={(e) => setEditingCatalog({ ...editingCatalog, isActive: e.target.checked })} /> Active
            </label>
          </div>

          <div className="pt-2 border-t border-stone-100">
            <label className="block text-xs font-semibold text-navy-900 mb-1">Description</label>
            <textarea rows={3} value={editingCatalog.description || ""} onChange={(e) => setEditingCatalog({ ...editingCatalog, description: e.target.value })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
          </div>
        </AdminModal>
      )}

      {/* PACARD SERVICE MODAL */}
      {editingService && (
        <AdminModal
          title={editingService.id ? "Edit PACARD Service" : "Add PACARD Service"}
          onClose={() => setEditingService(null)}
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
                  ? apiFetch(`/api/services/${editingService.id}`, { method: "PUT", headers: authHeaders, body: JSON.stringify(payload) })
                  : apiFetch("/api/services", { method: "POST", headers: authHeaders, body: JSON.stringify(payload) }),
              "PACARD service saved."
            )
              .then(() => setEditingService(null))
              .catch(() => {});
          }}
          submitLabel="Save Service"
          maxWidthClass="max-w-4xl"
          error={err}
          notice={msg}
          submitting={saving}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Service Title *</label>
              <input required value={editingService.title || ""} onChange={(e) => setEditingService({ ...editingService, title: e.target.value })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Code (e.g. PAC-06) *</label>
              <input required value={editingService.serviceCode || ""} onChange={(e) => setEditingService({ ...editingService, serviceCode: e.target.value })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg font-mono" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Service Type</label>
              <input value={editingService.serviceType || ""} onChange={(e) => setEditingService({ ...editingService, serviceType: e.target.value })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-navy-900 mb-1">Deliverables (comma-separated)</label>
              <input value={editingService.deliverablesCsv || ""} onChange={(e) => setEditingService({ ...editingService, deliverablesCsv: e.target.value })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div className="flex items-center gap-4 pb-2">
              <label className="flex items-center gap-2 text-sm font-medium">
                <input type="checkbox" checked={Boolean(editingService.isActive)} onChange={(e) => setEditingService({ ...editingService, isActive: e.target.checked })} /> Active
              </label>
            </div>
          </div>

          {/* Bottom Row: Short Summary | Full Description (2 fields in 1 row) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-stone-200">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Short Summary</label>
              <textarea rows={3} value={editingService.summary || ""} onChange={(e) => setEditingService({ ...editingService, summary: e.target.value })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Full Description</label>
              <textarea rows={3} value={editingService.description || ""} onChange={(e) => setEditingService({ ...editingService, description: e.target.value })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
          </div>
        </AdminModal>
      )}

      {/* PAGE CONTENT BLOCK MODAL */}
      {editingBlock && (
        <AdminModal
          title={`Edit Page Block: ${editingBlock.contentKey}`}
          onClose={() => setEditingBlock(null)}
          onSubmit={(e) => {
            e.preventDefault();
            runAction(
              () =>
                apiFetch(`/api/showroom/content/${editingBlock.contentKey}`, {
                  method: "PUT",
                  headers: authHeaders,
                  body: JSON.stringify(editingBlock),
                }),
              `Content block '${editingBlock.contentKey}' updated.`
            )
              .then(() => setEditingBlock(null))
              .catch(() => {});
          }}
          submitLabel="Save Content Block"
          maxWidthClass="max-w-4xl"
          error={err}
          notice={msg}
          submitting={saving}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Content Key</label>
              <input value={editingBlock.contentKey} disabled readOnly className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg bg-stone-100 text-slate-600 font-mono cursor-not-allowed" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Title *</label>
              <input required value={editingBlock.title} onChange={(e) => setEditingBlock({ ...editingBlock, title: e.target.value })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Subtitle</label>
              <input value={editingBlock.subtitle} onChange={(e) => setEditingBlock({ ...editingBlock, subtitle: e.target.value })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
          </div>

          <div className="pt-2 border-t border-stone-100">
            <label className="block text-xs font-semibold text-navy-900 mb-1">Content JSON</label>
            <textarea rows={10} value={editingBlock.contentJson} onChange={(e) => setEditingBlock({ ...editingBlock, contentJson: e.target.value })} className="w-full px-3 py-2 text-xs font-mono border border-stone-300 rounded-lg" />
          </div>
        </AdminModal>
      )}
    </div>
  );
}
