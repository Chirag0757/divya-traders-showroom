"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  ExternalLink,
  FileText,
  Layers,
  LogOut,
  Mail,
  ShieldAlert,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import type {
  AchievementStat,
  CatalogDocument,
  Category,
  DashboardStats,
  HeroBanner,
  PacardService,
  Product,
  SiteContentBlock,
  SurfaceApplication,
  TileFeature,
} from "@/lib/types";
import { AdminLoginGate, type AdminSession } from "@/components/admin/AdminLoginGate";
import { AdminDashboardTab } from "@/components/admin/AdminDashboardTab";
import { AdminCatalogManagerTab } from "@/components/admin/AdminCatalogManagerTab";
import {
  AdminInquiriesTab,
  type ContactRequestRecord,
  type ProductInquiryRecord,
} from "@/components/admin/AdminInquiriesTab";
import { AdminCmsTab } from "@/components/admin/AdminCmsTab";

type TabId = "dashboard" | "catalog-mgr" | "inquiries" | "cms" | "security";

interface AuditLogRecord {
  id: number;
  email: string;
  eventType: string;
  ipAddress: string;
  details: string;
  createdAtUtc: string;
}

interface OutboxRecord {
  id: number;
  recipientEmail: string;
  subject: string;
  jobType: string;
  status: string;
  createdAtUtc: string;
}

const STORAGE_KEY = "divya_admin_session_v1";

export default function AdminPage() {
  const [session, setSession] = useState<AdminSession | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [tab, setTab] = useState<TabId>("dashboard");

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [productInquiries, setProductInquiries] = useState<ProductInquiryRecord[]>([]);
  const [contactRequests, setContactRequests] = useState<ContactRequestRecord[]>([]);
  const [banners, setBanners] = useState<HeroBanner[]>([]);
  const [achievements, setAchievements] = useState<AchievementStat[]>([]);
  const [features, setFeatures] = useState<TileFeature[]>([]);
  const [surfaces, setSurfaces] = useState<SurfaceApplication[]>([]);
  const [catalogs, setCatalogs] = useState<CatalogDocument[]>([]);
  const [services, setServices] = useState<PacardService[]>([]);
  const [contentBlocks, setContentBlocks] = useState<SiteContentBlock[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [outbox, setOutbox] = useState<OutboxRecord[]>([]);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: AdminSession = JSON.parse(saved);
        if (new Date(parsed.expiresAtUtc).getTime() > Date.now()) {
          setSession(parsed);
        } else {
          sessionStorage.removeItem(STORAGE_KEY);
        }
      }
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
  }, []);

  const loadAll = useCallback(async () => {
    if (!session?.token) return;
    const headers = { Authorization: `Bearer ${session.token}` };
    try {
      const [
        dStats,
        dCats,
        dProds,
        dPi,
        dCr,
        dBanners,
        dAch,
        dFeat,
        dSurf,
        dCatDocs,
        dSvcs,
        dBlocks,
        dAudit,
        dOutbox,
      ] = await Promise.all([
        apiFetch<DashboardStats>("/api/admin/dashboard", { headers }),
        apiFetch<Category[]>("/api/admin/categories", { headers }),
        apiFetch<Product[]>("/api/admin/products", { headers }),
        apiFetch<ProductInquiryRecord[]>("/api/admin/inquiries/products", { headers }),
        apiFetch<ContactRequestRecord[]>("/api/admin/inquiries/contacts", { headers }),
        apiFetch<HeroBanner[]>("/api/admin/banners", { headers }),
        apiFetch<AchievementStat[]>("/api/admin/achievements", { headers }),
        apiFetch<TileFeature[]>("/api/admin/features", { headers }),
        apiFetch<SurfaceApplication[]>("/api/admin/surfaces", { headers }),
        apiFetch<CatalogDocument[]>("/api/admin/catalogs", { headers }),
        apiFetch<PacardService[]>("/api/admin/services", { headers }),
        apiFetch<SiteContentBlock[]>("/api/admin/content", { headers }),
        apiFetch<AuditLogRecord[]>("/api/admin/audit-logs", { headers }),
        apiFetch<OutboxRecord[]>("/api/admin/email-outbox", { headers }),
      ]);
      setStats(dStats);
      setCategories(dCats);
      setProducts(dProds);
      setProductInquiries(dPi);
      setContactRequests(dCr);
      setBanners(dBanners);
      setAchievements(dAch);
      setFeatures(dFeat);
      setSurfaces(dSurf);
      setCatalogs(dCatDocs);
      setServices(dSvcs);
      setContentBlocks(dBlocks);
      setAuditLogs(dAudit);
      setOutbox(dOutbox);
    } catch {
      sessionStorage.removeItem(STORAGE_KEY);
      setSession(null);
    }
  }, [session?.token]);

  useEffect(() => {
    if (session?.token) {
      loadAll();
    }
  }, [session?.token, loadAll]);

  const handleAuthenticated = (nextSession: AdminSession) => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
  };

  const handleLogout = () => {
    sessionStorage.removeItem(STORAGE_KEY);
    setSession(null);
  };

  if (!hydrated) return null;
  if (!session) {
    return <AdminLoginGate onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="min-h-screen bg-stone-100 flex flex-col">
      {/* Top Admin Header */}
      <header className="bg-navy-950 text-white border-b border-navy-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-white px-2.5 py-1 rounded-md">
              <img src="/images/divya-traders-logo.png" alt="Divya Traders" className="h-7 w-auto" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-gold-400 block">
                Showroom Management
              </span>
              <span className="text-sm font-semibold">{session.fullName}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/20 text-xs hover:border-gold-400 hover:text-gold-400 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              View Website
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 text-xs font-semibold hover:bg-red-500/80 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-navy-900 border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-1 overflow-x-auto py-1.5">
            {(
              [
                ["dashboard", "Dashboard", BarChart3],
                ["catalog-mgr", "Categories & Products", Layers],
                ["inquiries", "Inquiries & Contacts", Mail],
                ["cms", "CMS & PACARD Content", FileText],
                ["security", "2FA Logs & Email Queue", ShieldAlert],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  tab === id
                    ? "bg-gold-500 text-navy-950 font-bold"
                    : "text-stone-300 hover:text-white hover:bg-white/10"
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {tab === "dashboard" && <AdminDashboardTab stats={stats} />}
        {tab === "catalog-mgr" && (
          <AdminCatalogManagerTab
            token={session.token}
            categories={categories}
            products={products}
            onRefresh={loadAll}
          />
        )}
        {tab === "inquiries" && (
          <AdminInquiriesTab
            token={session.token}
            productInquiries={productInquiries}
            contactRequests={contactRequests}
            onRefresh={loadAll}
          />
        )}
        {tab === "cms" && (
          <AdminCmsTab
            token={session.token}
            banners={banners}
            achievements={achievements}
            features={features}
            surfaces={surfaces}
            catalogs={catalogs}
            services={services}
            contentBlocks={contentBlocks}
            onRefresh={loadAll}
          />
        )}
        {tab === "security" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs">
              <div className="px-5 py-4 border-b border-stone-200 font-display text-2xl font-semibold text-navy-950">
                2FA &amp; Auth Audit Log
              </div>
              <div className="divide-y divide-stone-100 max-h-[520px] overflow-y-auto">
                {auditLogs.map((l) => (
                  <div key={l.id} className="p-4 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-navy-900">{l.eventType}</span>
                      <span className="text-slate-400">{new Date(l.createdAtUtc).toLocaleString()}</span>
                    </div>
                    <p className="text-slate-600">{l.details}</p>
                    <p className="font-mono text-[11px] text-slate-400">{l.email} · IP {l.ipAddress}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs">
              <div className="px-5 py-4 border-b border-stone-200 font-display text-2xl font-semibold text-navy-950">
                Background Email Outbox
              </div>
              <div className="divide-y divide-stone-100 max-h-[520px] overflow-y-auto">
                {outbox.map((e) => (
                  <div key={e.id} className="p-4 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded bg-stone-100 font-semibold text-navy-900">{e.jobType}</span>
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 font-semibold">{e.status}</span>
                    </div>
                    <p className="font-semibold text-navy-950">{e.subject}</p>
                    <p className="text-slate-500">To: {e.recipientEmail} · {new Date(e.createdAtUtc).toLocaleString()}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
