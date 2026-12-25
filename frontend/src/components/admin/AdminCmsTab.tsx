"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Edit2, Plus, Trash2, Upload } from "lucide-react";
import type {
  AchievementStat,
  ApiResponse,
  CatalogDocument,
  HeroBanner,
  NavMenuItem,
  NavSubMenuItem,
  NavUtilityLink,
  PacardService,
  PagedResponse,
  SiteContentBlock,
  SiteNavigationConfig,
  SurfaceApplication,
  TileFeature,
} from "@/lib/types";
import { apiFetch } from "@/lib/api";
import { AdminModal } from "./AdminModal";
import { AdminPaginationBar } from "./AdminPaginationBar";
import { CustomSelect } from "@/components/CustomSelect";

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
  const [editingSurface, setEditingSurface] = useState<
    (Partial<SurfaceApplication> & { specsCsv?: string }) | null
  >(null);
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
      const payload = data.data ?? data;
      cb(payload.url);
      if (payload.originalBytes && payload.compressedBytes && payload.compressedBytes < payload.originalBytes) {
        const origKb = (payload.originalBytes / 1024).toFixed(0);
        const compKb = (payload.compressedBytes / 1024).toFixed(0);
        setMsg(`Uploaded & compressed (${origKb} KB → ${compKb} KB, -${payload.savedPercent}%).`);
      } else {
        setMsg("Uploaded asset successfully.");
      }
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
            {section === "surfaces" && (
              <button
                type="button"
                onClick={() => {
                  setErr(null);
                  setMsg(null);
                  setEditingSurface({
                    name: "",
                    slug: "",
                    tagline: "",
                    description: "",
                    imageUrl: "/images/surface-floor-lobby.jpg",
                    scene360Id: "living-room",
                    specsCsv: "",
                    displayOrder: surfacesPaged.totalRecords + 1,
                    isActive: true,
                  });
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gold-500 text-navy-950 text-xs font-bold uppercase hover:bg-gold-400 transition-colors"
              >
                <Plus className="w-4 h-4" /> Add Surface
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
                  <img
                    src={s.imageUrl}
                    alt={s.name}
                    onError={(e) => {
                      e.currentTarget.style.visibility = "hidden";
                    }}
                    className="w-32 object-cover bg-stone-100 shrink-0"
                  />
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-display text-2xl font-semibold text-navy-950">{s.name}</h4>
                        <button
                          type="button"
                          title={s.isActive ? "Visible on website — click to hide" : "Hidden from website — click to show"}
                          onClick={() => {
                            const payload = {
                              name: s.name,
                              slug: s.slug,
                              tagline: s.tagline,
                              description: s.description,
                              imageUrl: s.imageUrl,
                              recommendedSpecs: s.recommendedSpecs || [],
                              scene360Id: s.scene360Id || "living-room",
                              displayOrder: s.displayOrder,
                              isActive: !s.isActive,
                            };
                            runAction(
                              () =>
                                apiFetch(`/api/showroom/surfaces/${s.id}`, {
                                  method: "PUT",
                                  headers: authHeaders,
                                  body: JSON.stringify(payload),
                                }),
                              s.isActive ? `Surface "${s.name}" hidden from website.` : `Surface "${s.name}" is now visible on website.`
                            ).catch(() => {});
                          }}
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border transition-colors ${
                            s.isActive
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                              : "bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100"
                          }`}
                        >
                          {s.isActive ? "Active" : "Hidden · Show"}
                        </button>
                      </div>
                      <p className="text-xs text-slate-600 line-clamp-2">{s.tagline}</p>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-stone-200 text-xs">
                      <span className="font-mono text-slate-500">360° Scene: {s.scene360Id}</span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setErr(null);
                            setMsg(null);
                            setEditingSurface({
                              ...s,
                              specsCsv: (s.recommendedSpecs || []).join(", "),
                            });
                          }}
                          className="inline-flex items-center gap-1 text-navy-900 font-semibold hover:text-gold-600"
                        >
                          <Edit2 className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (!confirm(`Delete surface "${s.name}"?`)) return;
                            runAction(
                              () => apiFetch(`/api/showroom/surfaces/${s.id}`, { method: "DELETE", headers: authHeaders }),
                              `Surface "${s.name}" deleted.`
                            ).catch(() => {});
                          }}
                          className="inline-flex items-center gap-1 text-red-600 font-semibold hover:text-red-700"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {section === "catalogs" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {catalogsPaged.items.map((c) => (
                <div key={c.id} className="bg-stone-50/50 rounded-xl border border-stone-200 overflow-hidden flex flex-col">
                  <div className="h-36 bg-stone-100 border-b border-stone-200 overflow-hidden shrink-0">
                    {c.coverImageUrl ? (
                      <img
                        src={c.coverImageUrl}
                        alt={c.title}
                        onError={(e) => {
                          e.currentTarget.style.visibility = "hidden";
                        }}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                        No cover image
                      </div>
                    )}
                  </div>
                  <div className="p-5 space-y-2 flex-1 flex flex-col justify-between">
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold uppercase text-gold-600">{c.edition}</span>
                      <h4 className="font-display text-xl font-semibold text-navy-950">{c.title}</h4>
                      <p className="text-xs text-slate-600 line-clamp-2">{c.description}</p>
                    </div>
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
                </div>
              ))}
            </div>
          )}

          {section === "services" && (
            <div className="space-y-3">
              {servicesPaged.items.map((s) => (
                <div key={s.id} className="bg-stone-50/50 p-4 rounded-xl border border-stone-200 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0 flex-1">
                    <div className="w-28 h-20 rounded-lg overflow-hidden bg-stone-100 border border-stone-200 shrink-0">
                      {s.imageUrl ? (
                        <img
                          src={s.imageUrl}
                          alt={s.title}
                          onError={(e) => {
                            e.currentTarget.style.visibility = "hidden";
                          }}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] font-medium text-slate-400">
                          No image
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs text-slate-500">{s.serviceCode}</span>
                        <span className="text-xs font-semibold text-gold-600">{s.serviceType}</span>
                        <span className={`text-[11px] font-semibold ${s.isActive ? "text-emerald-700" : "text-slate-400"}`}>
                          {s.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>
                      <h4 className="font-display text-xl font-semibold text-navy-950 truncate">{s.title}</h4>
                      <p className="text-xs text-slate-600 line-clamp-2">{s.summary}</p>
                    </div>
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
              {contentPaged.items.map((b) => {
                let navLogoUrl = "";
                if (b.contentKey === "site-navigation") {
                  try {
                    const parsed = JSON.parse(b.contentJson || "{}") as { logoUrl?: string };
                    navLogoUrl = typeof parsed.logoUrl === "string" ? parsed.logoUrl : "";
                  } catch {
                    navLogoUrl = "";
                  }
                }
                return (
                  <div key={b.id} className="bg-stone-50/50 p-5 rounded-xl border border-stone-200 space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <span className="px-2.5 py-0.5 rounded bg-navy-900/10 text-navy-900 font-mono text-xs">
                        {b.contentKey}
                      </span>
                      {b.contentKey === "site-navigation" && navLogoUrl && (
                        <div className="bg-white border border-stone-200 rounded-md px-2 py-1">
                          <img src={navLogoUrl} alt="Company Logo" className="h-5 w-auto object-contain" />
                        </div>
                      )}
                    </div>
                    <h4 className="font-display text-xl font-semibold text-navy-950">{b.title}</h4>
                    <p className="text-xs text-slate-500">{b.subtitle}</p>
                    <div className="pt-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() => { setErr(null); setMsg(null); setEditingBlock({ ...b }); }}
                        className="text-xs font-bold uppercase tracking-wider text-navy-900 hover:text-gold-600"
                      >
                        {b.contentKey === "site-navigation"
                          ? "Edit Navbar & Logo →"
                          : "Edit Content JSON →"}
                      </button>
                    </div>
                  </div>
                );
              })}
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

      {/* SURFACE MODAL (Create & Edit) */}
      {editingSurface && (
        <AdminModal
          title={editingSurface.id ? `Edit Surface: ${editingSurface.name}` : "Add New Surface"}
          onClose={() => setEditingSurface(null)}
          onSubmit={(e) => {
            e.preventDefault();
            const payload = {
              name: editingSurface.name || "",
              slug: editingSurface.slug || null,
              tagline: editingSurface.tagline || "",
              description: editingSurface.description || "",
              imageUrl: editingSurface.imageUrl || "/images/surface-floor-lobby.jpg",
              recommendedSpecs: (editingSurface.specsCsv || "")
                .split(",")
                .map((x) => x.trim())
                .filter(Boolean),
              scene360Id: editingSurface.scene360Id || "living-room",
              displayOrder: Number(editingSurface.displayOrder ?? 1),
              isActive: editingSurface.isActive ?? true,
            };
            runAction(
              () =>
                editingSurface.id
                  ? apiFetch(`/api/showroom/surfaces/${editingSurface.id}`, {
                      method: "PUT",
                      headers: authHeaders,
                      body: JSON.stringify(payload),
                    })
                  : apiFetch("/api/showroom/surfaces", {
                      method: "POST",
                      headers: authHeaders,
                      body: JSON.stringify(payload),
                    }),
              editingSurface.id ? "Surface updated." : "Surface created."
            )
              .then(() => setEditingSurface(null))
              .catch(() => {});
          }}
          submitLabel={editingSurface.id ? "Save Surface" : "Create Surface"}
          maxWidthClass="max-w-4xl"
          error={err}
          notice={msg}
          submitting={saving}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Surface Name *</label>
              <input
                required
                value={editingSurface.name || ""}
                onChange={(e) => setEditingSurface({ ...editingSurface, name: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Slug (optional)</label>
              <input
                value={editingSurface.slug || ""}
                onChange={(e) => setEditingSurface({ ...editingSurface, slug: e.target.value })}
                placeholder="auto-generated"
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">360° Scene</label>
              <CustomSelect
                ariaLabel="360° Scene"
                value={editingSurface.scene360Id || "living-room"}
                onChange={(val) => setEditingSurface({ ...editingSurface, scene360Id: val })}
                options={[
                  { value: "living-room", label: "Living Room" },
                  { value: "hall", label: "Grand Hall" },
                  { value: "kitchen", label: "Kitchen & Island" },
                  { value: "bathroom", label: "Spa Bathroom" },
                  { value: "terrace", label: "Outdoor Terrace" },
                  { value: "garden", label: "Garden Courtyard" },
                  { value: "bedroom", label: "Master Bedroom" },
                ]}
                className="w-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Tagline *</label>
              <input
                required
                value={editingSurface.tagline || ""}
                onChange={(e) => setEditingSurface({ ...editingSurface, tagline: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Recommended Specs (comma-separated)</label>
              <input
                value={editingSurface.specsCsv || ""}
                onChange={(e) => setEditingSurface({ ...editingSurface, specsCsv: e.target.value })}
                placeholder="e.g. R11 Anti-Slip, 20mm Body"
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Display Order</label>
              <input
                type="number"
                value={editingSurface.displayOrder ?? 1}
                onChange={(e) => setEditingSurface({ ...editingSurface, displayOrder: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-navy-900 mb-1">Image URL or Upload</label>
              <div className="flex gap-2">
                <input
                  value={editingSurface.imageUrl || ""}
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
            <label className="flex items-center gap-2 text-sm font-medium pb-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editingSurface.isActive)}
                onChange={(e) => setEditingSurface({ ...editingSurface, isActive: e.target.checked })}
                className="w-4 h-4 accent-navy-900 rounded"
              />{" "}
              Active (Visible on Website)
            </label>
          </div>

          <div className="pt-2 border-t border-stone-100">
            <label className="block text-xs font-semibold text-navy-900 mb-1">Description</label>
            <textarea
              rows={3}
              value={editingSurface.description || ""}
              onChange={(e) => setEditingSurface({ ...editingSurface, description: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
            />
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
              <label className="block text-xs font-semibold text-navy-900 mb-1">Cover Image URL or Upload</label>
              <div className="flex items-center gap-2">
                {editingCatalog.coverImageUrl && (
                  <img
                    src={editingCatalog.coverImageUrl}
                    alt={editingCatalog.title || "Catalog cover preview"}
                    onError={(e) => {
                      e.currentTarget.style.visibility = "hidden";
                    }}
                    className="w-12 h-10 rounded-lg object-cover border border-stone-200 bg-stone-100 shrink-0"
                  />
                )}
                <input
                  value={editingCatalog.coverImageUrl || ""}
                  disabled
                  readOnly
                  placeholder="No cover image uploaded"
                  className="flex-1 min-w-0 px-3 py-2 text-sm border border-stone-300 rounded-lg bg-stone-100 text-slate-600 cursor-not-allowed"
                />
                <label className="px-3.5 py-2 bg-stone-100 border border-stone-300 rounded-lg text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 hover:bg-stone-200 shrink-0">
                  <Upload className="w-3.5 h-3.5" /> {uploading ? "Uploading..." : "Upload Image"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        uploadAsset(f, "catalogs", (u) =>
                          setEditingCatalog((prev) => (prev ? { ...prev, coverImageUrl: u } : prev))
                        );
                      }
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm font-medium pb-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editingCatalog.isActive)}
                onChange={(e) => setEditingCatalog({ ...editingCatalog, isActive: e.target.checked })}
                className="w-4 h-4 accent-navy-900 rounded"
              />{" "}
              Active (Visible on Website)
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">PDF URL or Upload (blank = auto-generated PDF)</label>
              <div className="flex gap-2">
                <input
                  value={editingCatalog.fileUrl || ""}
                  disabled
                  readOnly
                  placeholder="Auto-generated PDF"
                  className="flex-1 min-w-0 px-3 py-2 text-sm border border-stone-300 rounded-lg bg-stone-100 text-slate-600 cursor-not-allowed"
                />
                <label className="px-3.5 py-2 bg-stone-100 border border-stone-300 rounded-lg text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 hover:bg-stone-200 shrink-0">
                  <Upload className="w-3.5 h-3.5" /> {uploading ? "Uploading..." : "Upload PDF"}
                  <input
                    type="file"
                    accept=".pdf"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        uploadAsset(f, "catalogs", (u) =>
                          setEditingCatalog((prev) =>
                            prev ? { ...prev, fileUrl: u, fileSizeLabel: "Uploaded PDF" } : prev
                          )
                        );
                      }
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
            </div>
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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-navy-900 mb-1">Deliverables (comma-separated)</label>
              <input value={editingService.deliverablesCsv || ""} onChange={(e) => setEditingService({ ...editingService, deliverablesCsv: e.target.value })} className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Display Order</label>
              <input
                type="number"
                value={editingService.displayOrder ?? 1}
                onChange={(e) => setEditingService({ ...editingService, displayOrder: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-navy-900 mb-1">Service Image URL or Upload</label>
              <div className="flex items-center gap-2">
                {editingService.imageUrl && (
                  <img
                    src={editingService.imageUrl}
                    alt={editingService.title || "Service preview"}
                    onError={(e) => {
                      e.currentTarget.style.visibility = "hidden";
                    }}
                    className="w-12 h-10 rounded-lg object-cover border border-stone-200 bg-stone-100 shrink-0"
                  />
                )}
                <input
                  value={editingService.imageUrl || ""}
                  disabled
                  readOnly
                  className="flex-1 min-w-0 px-3 py-2 text-sm border border-stone-300 rounded-lg bg-stone-100 text-slate-600 cursor-not-allowed"
                />
                <label className="px-3.5 py-2 bg-stone-100 border border-stone-300 rounded-lg text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 hover:bg-stone-200 shrink-0">
                  <Upload className="w-3.5 h-3.5" /> {uploading ? "Uploading..." : "Upload"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        uploadAsset(f, "services", (u) =>
                          setEditingService((prev) => (prev ? { ...prev, imageUrl: u } : prev))
                        );
                      }
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm font-medium pb-2 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editingService.isActive)}
                onChange={(e) => setEditingService({ ...editingService, isActive: e.target.checked })}
                className="w-4 h-4 accent-navy-900 rounded"
              />{" "}
              Active (Visible on Website)
            </label>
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

          {editingBlock.contentKey === "site-navigation" && (() => {
            let navObj: Partial<SiteNavigationConfig> = {};
            let validJson = true;
            try {
              navObj = JSON.parse(editingBlock.contentJson || "{}") as Partial<SiteNavigationConfig>;
            } catch {
              validJson = false;
            }

            const companyNameVal = typeof navObj.companyName === "string" ? navObj.companyName : "";
            const logoUrlVal = typeof navObj.logoUrl === "string" ? navObj.logoUrl : "";
            const utilityTaglineVal =
              typeof navObj.utilityTagline === "string" ? navObj.utilityTagline : "";
            const searchPlaceholderVal =
              typeof navObj.searchPlaceholder === "string" ? navObj.searchPlaceholder : "";
            const utilityLinks: NavUtilityLink[] = Array.isArray(navObj.utilityLinks)
              ? navObj.utilityLinks.map((l) => ({
                  label: typeof l?.label === "string" ? l.label : "",
                  href: typeof l?.href === "string" ? l.href : "",
                  highlight: Boolean(l?.highlight),
                }))
              : [];
            const menuItems: NavMenuItem[] = Array.isArray(navObj.menuItems)
              ? navObj.menuItems.map((m) => ({
                  label: typeof m?.label === "string" ? m.label : "",
                  href: typeof m?.href === "string" ? m.href : "/",
                  type:
                    m?.type === "collections" || m?.type === "dropdown" ? m.type : "link",
                  isActive: m?.isActive !== false,
                  children: Array.isArray(m?.children)
                    ? m.children.map((c) => ({
                        label: typeof c?.label === "string" ? c.label : "",
                        href: typeof c?.href === "string" ? c.href : "/",
                        isActive: c?.isActive !== false,
                      }))
                    : [],
                }))
              : [];

            const patchNav = (patch: Partial<SiteNavigationConfig>) => {
              setEditingBlock((prev) => {
                if (!prev) return prev;
                try {
                  const current = JSON.parse(prev.contentJson || "{}");
                  return {
                    ...prev,
                    contentJson: JSON.stringify({ ...current, ...patch }, null, 2),
                  };
                } catch {
                  return prev;
                }
              });
            };

            const moveMenuItem = (idx: number, delta: -1 | 1) => {
              const target = idx + delta;
              if (target < 0 || target >= menuItems.length) return;
              const next = [...menuItems];
              const [moved] = next.splice(idx, 1);
              next.splice(target, 0, moved);
              patchNav({ menuItems: next });
            };

            const updateMenuItem = (idx: number, patch: Partial<NavMenuItem>) => {
              const next = menuItems.map((item, i) => (i === idx ? { ...item, ...patch } : item));
              patchNav({ menuItems: next });
            };

            const updateSubItem = (
              menuIdx: number,
              subIdx: number,
              patch: Partial<NavSubMenuItem>
            ) => {
              const next = menuItems.map((item, i) => {
                if (i !== menuIdx) return item;
                const children = (item.children ?? []).map((c, ci) =>
                  ci === subIdx ? { ...c, ...patch } : c
                );
                return { ...item, children };
              });
              patchNav({ menuItems: next });
            };

            if (!validJson) {
              return (
                <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                  Fix JSON syntax below to manage company logo and navbar items visually.
                </p>
              );
            }

            return (
              <div className="pt-3 border-t border-stone-200 space-y-5">
                {/* Company Logo & Branding */}
                <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-navy-900">
                    Company Branding &amp; Logo
                  </h4>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="w-28 h-16 rounded-lg bg-white border border-stone-200 flex items-center justify-center p-2 shrink-0">
                      {logoUrlVal ? (
                        <img
                          src={logoUrlVal}
                          alt={companyNameVal || "Company Logo"}
                          onError={(e) => {
                            e.currentTarget.style.visibility = "hidden";
                          }}
                          className="max-h-full max-w-full object-contain"
                        />
                      ) : (
                        <span className="text-[10px] text-slate-400">No Logo</span>
                      )}
                    </div>
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-navy-900 mb-1">
                          Company Name
                        </label>
                        <input
                          value={companyNameVal}
                          onChange={(e) => patchNav({ companyName: e.target.value })}
                          placeholder="Divya Traders"
                          className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg bg-white"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-[11px] font-semibold text-navy-900 mb-1">
                          Logo Path (read-only)
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            value={logoUrlVal}
                            disabled
                            readOnly
                            placeholder="Upload company logo..."
                            className="flex-1 min-w-0 px-3 py-2 text-xs border border-stone-300 rounded-lg bg-stone-100 text-slate-600 cursor-not-allowed"
                          />
                          <label className="px-3 py-2 bg-white border border-stone-300 rounded-lg text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 hover:bg-stone-100 shrink-0">
                            <Upload className="w-3.5 h-3.5" />
                            {uploading ? "Uploading..." : "Upload Logo"}
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) {
                                  uploadAsset(f, "branding", (u) => {
                                    patchNav({ logoUrl: u });
                                  });
                                }
                                e.target.value = "";
                              }}
                            />
                          </label>
                          {logoUrlVal && (
                            <button
                              type="button"
                              title="Remove logo"
                              onClick={() => patchNav({ logoUrl: "" })}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg border border-transparent hover:border-red-200 shrink-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Utility Bar & Search */}
                <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-navy-900">
                      Top Utility Bar &amp; Search
                    </h4>
                    <button
                      type="button"
                      onClick={() =>
                        patchNav({
                          utilityLinks: [
                            ...utilityLinks,
                            { label: "", href: "/", highlight: false },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-stone-300 text-[11px] font-semibold text-navy-900 hover:bg-stone-100"
                    >
                      <Plus className="w-3 h-3" /> Add Utility Link
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="md:col-span-2">
                      <label className="block text-[11px] font-semibold text-navy-900 mb-1">
                        Utility Tagline
                      </label>
                      <input
                        value={utilityTaglineVal}
                        onChange={(e) => patchNav({ utilityTagline: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-navy-900 mb-1">
                        Search Placeholder
                      </label>
                      <input
                        value={searchPlaceholderVal}
                        onChange={(e) => patchNav({ searchPlaceholder: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg bg-white"
                      />
                    </div>
                  </div>
                  {utilityLinks.length > 0 && (
                    <div className="space-y-2 pt-1">
                      {utilityLinks.map((link, lIdx) => (
                        <div
                          key={lIdx}
                          className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-white p-2.5 rounded-lg border border-stone-200"
                        >
                          <input
                            value={link.label}
                            onChange={(e) =>
                              patchNav({
                                utilityLinks: utilityLinks.map((u, i) =>
                                  i === lIdx ? { ...u, label: e.target.value } : u
                                ),
                              })
                            }
                            placeholder="Label"
                            className="sm:col-span-4 px-2.5 py-1.5 text-xs border border-stone-300 rounded-md"
                          />
                          <input
                            value={link.href}
                            onChange={(e) =>
                              patchNav({
                                utilityLinks: utilityLinks.map((u, i) =>
                                  i === lIdx ? { ...u, href: e.target.value } : u
                                ),
                              })
                            }
                            placeholder="/path"
                            className="sm:col-span-5 px-2.5 py-1.5 text-xs border border-stone-300 rounded-md font-mono"
                          />
                          <label className="sm:col-span-2 inline-flex items-center gap-1.5 text-[11px] text-slate-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(link.highlight)}
                              onChange={(e) =>
                                patchNav({
                                  utilityLinks: utilityLinks.map((u, i) =>
                                    i === lIdx ? { ...u, highlight: e.target.checked } : u
                                  ),
                                })
                              }
                            />
                            Accent
                          </label>
                          <button
                            type="button"
                            title="Remove utility link"
                            onClick={() =>
                              patchNav({
                                utilityLinks: utilityLinks.filter((_, i) => i !== lIdx),
                              })
                            }
                            className="sm:col-span-1 justify-self-end p-1.5 text-red-600 hover:bg-red-50 rounded-md"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Navbar Menu Items */}
                <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-navy-900">
                        Navigation Menu Items ({menuItems.length})
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        Controls desktop and mobile navigation links, order, visibility, and dropdown sub-items.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        patchNav({
                          menuItems: [
                            ...menuItems,
                            { label: "New Link", href: "/", type: "link", isActive: true, children: [] },
                          ],
                        })
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gold-500 text-navy-950 text-xs font-bold hover:bg-gold-400 shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Menu Item
                    </button>
                  </div>

                  <div className="space-y-3">
                    {menuItems.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-white border border-stone-200 space-y-2.5"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-end">
                          <div className="md:col-span-3">
                            <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                              Label
                            </label>
                            <input
                              value={item.label}
                              onChange={(e) => updateMenuItem(idx, { label: e.target.value })}
                              placeholder="Menu label"
                              className="w-full px-2.5 py-2 text-xs border border-stone-300 rounded-lg"
                            />
                          </div>
                          <div className="md:col-span-3">
                            <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                              Link Path
                            </label>
                            <input
                              value={item.href}
                              onChange={(e) => updateMenuItem(idx, { href: e.target.value })}
                              placeholder="/collections"
                              className="w-full px-2.5 py-2 text-xs border border-stone-300 rounded-lg font-mono"
                            />
                          </div>
                          <div className="md:col-span-3">
                            <label className="block text-[10px] font-semibold uppercase text-slate-500 mb-1">
                              Type
                            </label>
                            <CustomSelect
                              value={item.type}
                              onChange={(val) =>
                                updateMenuItem(idx, {
                                  type: val as NavMenuItem["type"],
                                  children:
                                    val === "dropdown" ? item.children ?? [] : item.children,
                                })
                              }
                              options={[
                                { value: "link", label: "Standard Link" },
                                { value: "collections", label: "Collections Dropdown" },
                                { value: "dropdown", label: "Custom Dropdown" },
                              ]}
                              size="sm"
                            />
                          </div>
                          <div className="md:col-span-3 flex items-center justify-between md:justify-end gap-1.5 pb-0.5">
                            <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer mr-1">
                              <input
                                type="checkbox"
                                checked={item.isActive !== false}
                                onChange={(e) =>
                                  updateMenuItem(idx, { isActive: e.target.checked })
                                }
                              />
                              Active
                            </label>
                            <button
                              type="button"
                              title="Move up"
                              disabled={idx === 0}
                              onClick={() => moveMenuItem(idx, -1)}
                              className="p-1.5 rounded-md border border-stone-200 hover:bg-stone-100 disabled:opacity-35"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              title="Move down"
                              disabled={idx === menuItems.length - 1}
                              onClick={() => moveMenuItem(idx, 1)}
                              className="p-1.5 rounded-md border border-stone-200 hover:bg-stone-100 disabled:opacity-35"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              title="Remove menu item"
                              onClick={() =>
                                patchNav({
                                  menuItems: menuItems.filter((_, i) => i !== idx),
                                })
                              }
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded-md"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {item.type === "dropdown" && (
                          <div className="pl-3 ml-1 border-l-2 border-gold-500/40 space-y-2 pt-1">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                Dropdown Sub-Items
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateMenuItem(idx, {
                                    children: [
                                      ...(item.children ?? []),
                                      { label: "New Sub-Link", href: "/", isActive: true },
                                    ],
                                  })
                                }
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-stone-100 border border-stone-300 text-[10px] font-semibold text-navy-900 hover:bg-stone-200"
                              >
                                <Plus className="w-3 h-3" /> Add Sub-Item
                              </button>
                            </div>
                            {(item.children ?? []).map((child, cIdx) => (
                              <div
                                key={cIdx}
                                className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                              >
                                <input
                                  value={child.label}
                                  onChange={(e) =>
                                    updateSubItem(idx, cIdx, { label: e.target.value })
                                  }
                                  placeholder="Sub-item label"
                                  className="sm:col-span-5 px-2.5 py-1.5 text-xs border border-stone-300 rounded-md"
                                />
                                <input
                                  value={child.href}
                                  onChange={(e) =>
                                    updateSubItem(idx, cIdx, { href: e.target.value })
                                  }
                                  placeholder="/path"
                                  className="sm:col-span-4 px-2.5 py-1.5 text-xs border border-stone-300 rounded-md font-mono"
                                />
                                <label className="sm:col-span-2 inline-flex items-center gap-1 text-[11px] text-slate-700 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={child.isActive !== false}
                                    onChange={(e) =>
                                      updateSubItem(idx, cIdx, { isActive: e.target.checked })
                                    }
                                  />
                                  Active
                                </label>
                                <button
                                  type="button"
                                  title="Remove sub-item"
                                  onClick={() =>
                                    updateMenuItem(idx, {
                                      children: (item.children ?? []).filter((_, ci) => ci !== cIdx),
                                    })
                                  }
                                  className="sm:col-span-1 justify-self-end p-1 text-red-600 hover:bg-red-50 rounded-md"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })()}

          {editingBlock.contentKey === "company-intro" && (() => {
            let parsedObj: Record<string, unknown> = {};
            let validJson = true;
            try {
              parsedObj = JSON.parse(editingBlock.contentJson || "{}");
            } catch {
              validJson = false;
            }
            const rawImages = Array.isArray(parsedObj.images)
              ? (parsedObj.images as Array<{ url?: string; alt?: string }>)
              : [];

            const updateIntroImages = (nextImages: Array<{ url: string; alt: string }>) => {
              setEditingBlock((prev) => {
                if (!prev) return prev;
                try {
                  const current = JSON.parse(prev.contentJson || "{}");
                  return {
                    ...prev,
                    contentJson: JSON.stringify({ ...current, images: nextImages }, null, 2),
                  };
                } catch {
                  return prev;
                }
              });
            };

            const normalized = rawImages.map((img) => ({
              url: typeof img?.url === "string" ? img.url : "",
              alt: typeof img?.alt === "string" ? img.alt : "",
            }));

            return (
              <div className="pt-3 border-t border-stone-200 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-navy-900">
                      Showcase Images (Home Page Intro)
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Upload images directly — they compress automatically and update the Content JSON below.
                    </p>
                  </div>
                  {validJson && (
                    <button
                      type="button"
                      onClick={() => updateIntroImages([...normalized, { url: "", alt: "" }])}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-stone-100 border border-stone-300 text-xs font-semibold text-navy-900 hover:bg-stone-200 shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Image
                    </button>
                  )}
                </div>

                {!validJson ? (
                  <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                    Fix JSON syntax below to manage showcase image uploads.
                  </p>
                ) : normalized.length === 0 ? (
                  <p className="text-xs text-slate-500 bg-stone-50 border border-stone-200 rounded-lg px-3 py-3">
                    No showcase images configured. Click &ldquo;Add Image&rdquo; to upload one.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {normalized.map((img, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-stone-50 border border-stone-200 flex flex-col sm:flex-row sm:items-center gap-3"
                      >
                        <div className="w-16 h-16 rounded-lg overflow-hidden bg-stone-100 border border-stone-200 shrink-0">
                          {img.url ? (
                            <img
                              src={img.url}
                              alt={img.alt || `Showcase image ${idx + 1}`}
                              onError={(e) => {
                                e.currentTarget.style.visibility = "hidden";
                              }}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-400">
                              Empty
                            </div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0 grid grid-cols-1 md:grid-cols-3 gap-2">
                          <input
                            value={img.url}
                            disabled
                            readOnly
                            placeholder="Upload an image..."
                            className="md:col-span-2 px-3 py-2 text-xs border border-stone-300 rounded-lg bg-stone-100 text-slate-600 cursor-not-allowed"
                          />
                          <input
                            value={img.alt}
                            onChange={(e) => {
                              const next = normalized.map((item, i) =>
                                i === idx ? { ...item, alt: e.target.value } : item
                              );
                              updateIntroImages(next);
                            }}
                            placeholder="Alt label (e.g. Floor)"
                            className="px-3 py-2 text-xs border border-stone-300 rounded-lg bg-white"
                          />
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <label className="px-3 py-2 bg-white border border-stone-300 rounded-lg text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 hover:bg-stone-100">
                            <Upload className="w-3.5 h-3.5" /> {uploading ? "Uploading..." : "Upload"}
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) {
                                  uploadAsset(f, "content", (u) => {
                                    setEditingBlock((prev) => {
                                      if (!prev) return prev;
                                      try {
                                        const current = JSON.parse(prev.contentJson || "{}");
                                        const imgs = Array.isArray(current.images)
                                          ? [...current.images]
                                          : [];
                                        while (imgs.length <= idx) imgs.push({ url: "", alt: "" });
                                        imgs[idx] = {
                                          url: u,
                                          alt:
                                            typeof imgs[idx]?.alt === "string"
                                              ? imgs[idx].alt
                                              : "",
                                        };
                                        return {
                                          ...prev,
                                          contentJson: JSON.stringify(
                                            { ...current, images: imgs },
                                            null,
                                            2
                                          ),
                                        };
                                      } catch {
                                        return prev;
                                      }
                                    });
                                  });
                                }
                                e.target.value = "";
                              }}
                            />
                          </label>
                          <button
                            type="button"
                            title="Remove image"
                            onClick={() => updateIntroImages(normalized.filter((_, i) => i !== idx))}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg border border-transparent hover:border-red-200"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}

          <div className="pt-2 border-t border-stone-100">
            <label className="block text-xs font-semibold text-navy-900 mb-1">Content JSON</label>
            <textarea rows={10} value={editingBlock.contentJson} onChange={(e) => setEditingBlock({ ...editingBlock, contentJson: e.target.value })} className="w-full px-3 py-2 text-xs font-mono border border-stone-300 rounded-lg" />
          </div>
        </AdminModal>
      )}
    </div>
  );
}
