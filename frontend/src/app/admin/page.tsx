"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  ExternalLink,
  FileText,
  Layers,
  LogOut,
  Mail,
  ShieldAlert,
  UserCog,
} from "lucide-react";
import { apiFetchData } from "@/lib/api";
import type { BusinessDivision, Category, DashboardStats, PagedResponse } from "@/lib/types";
import { AdminLoginGate, type AdminSession } from "@/components/admin/AdminLoginGate";
import { AdminPaginationBar } from "@/components/admin/AdminPaginationBar";
import { CenterTileLoader } from "@/components/CenterTileLoader";

const tabFallback = () => (
  <div className="py-16 flex justify-center">
    <CenterTileLoader compact label="Loading section..." />
  </div>
);

const AdminDashboardTab = dynamic(
  () => import("@/components/admin/AdminDashboardTab").then((m) => m.AdminDashboardTab),
  { ssr: false, loading: tabFallback }
);
const AdminCatalogManagerTab = dynamic(
  () => import("@/components/admin/AdminCatalogManagerTab").then((m) => m.AdminCatalogManagerTab),
  { ssr: false, loading: tabFallback }
);
const AdminInquiriesTab = dynamic(
  () => import("@/components/admin/AdminInquiriesTab").then((m) => m.AdminInquiriesTab),
  { ssr: false, loading: tabFallback }
);
const AdminCmsTab = dynamic(
  () => import("@/components/admin/AdminCmsTab").then((m) => m.AdminCmsTab),
  { ssr: false, loading: tabFallback }
);
const AdminProfileTab = dynamic(
  () => import("@/components/admin/AdminProfileTab").then((m) => m.AdminProfileTab),
  { ssr: false, loading: tabFallback }
);

type TabId = "dashboard" | "catalog-mgr" | "inquiries" | "cms" | "security" | "profile";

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

const EMPTY_PAGED = <T,>(pageSize: number): PagedResponse<T> => ({
  items: [],
  pageNumber: 1,
  pageSize,
  totalRecords: 0,
  totalPages: 1,
  hasPreviousPage: false,
  hasNextPage: false,
});

export default function AdminPage() {
  const router = useRouter();
  const [session, setSession] = useState<AdminSession | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [tab, setTab] = useState<TabId>("dashboard");
  const [catalogSubTab, setCatalogSubTab] = useState<"divisions" | "categories" | "products">("products");
  const [inquiryView, setInquiryView] = useState<"product" | "contact">("product");

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [divisions, setDivisions] = useState<BusinessDivision[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  // Security Audit Log server-side pagination state
  const [auditSearch, setAuditSearch] = useState("");
  const [debouncedAuditSearch, setDebouncedAuditSearch] = useState("");
  const [auditPage, setAuditPage] = useState(1);
  const [auditPageSize, setAuditPageSize] = useState(10);
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditPaged, setAuditPaged] = useState<PagedResponse<AuditLogRecord>>(() => EMPTY_PAGED(10));

  // Email Outbox server-side pagination state
  const [outboxSearch, setOutboxSearch] = useState("");
  const [debouncedOutboxSearch, setDebouncedOutboxSearch] = useState("");
  const [outboxPage, setOutboxPage] = useState(1);
  const [outboxPageSize, setOutboxPageSize] = useState(10);
  const [outboxLoading, setOutboxLoading] = useState(false);
  const [outboxPaged, setOutboxPaged] = useState<PagedResponse<OutboxRecord>>(() => EMPTY_PAGED(10));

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

  useEffect(() => {
    const t = setTimeout(() => setDebouncedAuditSearch(auditSearch), 250);
    return () => clearTimeout(t);
  }, [auditSearch]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedOutboxSearch(outboxSearch), 250);
    return () => clearTimeout(t);
  }, [outboxSearch]);

  const loadSummary = useCallback(async () => {
    if (!session?.token) return;
    const headers = { Authorization: `Bearer ${session.token}` };
    try {
      const [dStats, dDivsPage, dCatsPage] = await Promise.all([
        apiFetchData<DashboardStats>("/api/admin/dashboard", { headers }),
        apiFetchData<PagedResponse<BusinessDivision>>(
          "/api/divisions?pageNumber=1&pageSize=100&sortBy=DisplayOrder&sortDirection=ASC",
          { headers }
        ),
        apiFetchData<PagedResponse<Category>>(
          "/api/categories?pageNumber=1&pageSize=100&sortBy=DisplayOrder&sortDirection=ASC",
          { headers }
        ),
      ]);
      setStats(dStats);
      setDivisions(dDivsPage.items);
      setCategories(dCatsPage.items);
    } catch {
      sessionStorage.removeItem(STORAGE_KEY);
      setSession(null);
    }
  }, [session?.token]);

  const refreshAfterMutation = useCallback(async () => {
    await fetch("/revalidate-showroom", { method: "POST" }).catch(() => {});
    router.refresh();
    await loadSummary();
  }, [loadSummary, router]);

  const loadAuditLogs = useCallback(async () => {
    if (!session?.token) return;
    setAuditLoading(true);
    try {
      const params = new URLSearchParams({
        pageNumber: String(auditPage),
        pageSize: String(auditPageSize),
        sortBy: "CreatedAtUtc",
        sortDirection: "DESC",
      });
      if (debouncedAuditSearch.trim()) params.set("search", debouncedAuditSearch.trim());

      const data = await apiFetchData<PagedResponse<AuditLogRecord>>(
        `/api/admin/audit-logs?${params}`,
        { headers: { Authorization: `Bearer ${session.token}` } }
      );
      setAuditPaged(data);
    } finally {
      setAuditLoading(false);
    }
  }, [session?.token, auditPage, auditPageSize, debouncedAuditSearch]);

  const loadOutbox = useCallback(async () => {
    if (!session?.token) return;
    setOutboxLoading(true);
    try {
      const params = new URLSearchParams({
        pageNumber: String(outboxPage),
        pageSize: String(outboxPageSize),
        sortBy: "CreatedAtUtc",
        sortDirection: "DESC",
      });
      if (debouncedOutboxSearch.trim()) params.set("search", debouncedOutboxSearch.trim());

      const data = await apiFetchData<PagedResponse<OutboxRecord>>(
        `/api/admin/email-outbox?${params}`,
        { headers: { Authorization: `Bearer ${session.token}` } }
      );
      setOutboxPaged(data);
    } finally {
      setOutboxLoading(false);
    }
  }, [session?.token, outboxPage, outboxPageSize, debouncedOutboxSearch]);

  useEffect(() => {
    if (session?.token) {
      void loadSummary();
    }
  }, [session?.token, loadSummary]);

  useEffect(() => {
    if (session?.token && tab === "dashboard") {
      void loadSummary();
    }
  }, [session?.token, tab, loadSummary]);

  useEffect(() => {
    if (session?.token && tab === "security") {
      loadAuditLogs();
    }
  }, [session?.token, tab, loadAuditLogs]);

  useEffect(() => {
    if (session?.token && tab === "dashboard") {
      void loadSummary();
    }
  }, [session?.token, tab, loadSummary]);

  useEffect(() => {
    if (session?.token && tab === "security") {
      loadOutbox();
    }
  }, [session?.token, tab, loadOutbox]);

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
      <header className="bg-white text-navy-950 border-b border-stone-200 sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-stone-50 border border-stone-200 px-2.5 py-1 rounded-md">
              <img src="/images/divya-traders-logo.png" alt="Divya Traders" className="h-7 w-auto" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-gold-600 block">
                Showroom Management
              </span>
              <span className="text-sm font-semibold text-navy-950">{session.fullName}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-navy-900 text-xs font-medium hover:border-gold-500 hover:text-gold-600 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              View Website
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-100 border border-stone-200 text-navy-900 text-xs font-semibold hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-[#f4efe7] border-t border-stone-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-1 overflow-x-auto py-1.5">
            {(
              [
                ["dashboard", "Dashboard", BarChart3],
                ["catalog-mgr", "Categories & Products", Layers],
                ["inquiries", "Inquiries & Contacts", Mail],
                ["cms", "CMS & PACARD Content", FileText],
                ["security", "2FA Logs & Email Queue", ShieldAlert],
                ["profile", "Profile & Password", UserCog],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  tab === id
                    ? "bg-gold-500 text-navy-950 font-bold shadow-2xs"
                    : "text-slate-600 hover:text-navy-950 hover:bg-white/80"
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
        {tab === "dashboard" && (
          <AdminDashboardTab
            token={session.token}
            stats={stats}
            categories={categories}
            onNavigateTab={({ tab: nextTab, subTab, inquiryView: nextView }) => {
              if (subTab) setCatalogSubTab(subTab);
              if (nextView) setInquiryView(nextView);
              setTab(nextTab);
            }}
          />
        )}
        {tab === "catalog-mgr" && (
          <AdminCatalogManagerTab
            token={session.token}
            divisions={divisions}
            categories={categories}
            totalProductsCount={stats?.totalProducts ?? 0}
            initialSubTab={catalogSubTab}
            onRefresh={refreshAfterMutation}
          />
        )}
        {tab === "inquiries" && (
          <AdminInquiriesTab
            token={session.token}
            initialView={inquiryView}
            onRefresh={refreshAfterMutation}
          />
        )}
        {tab === "cms" && (
          <AdminCmsTab token={session.token} onRefresh={refreshAfterMutation} />
        )}
        {tab === "profile" && (
          <AdminProfileTab session={session} onSessionUpdated={handleAuthenticated} />
        )}
        {tab === "security" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs flex flex-col">
              <div className="px-5 py-4 border-b border-stone-200 space-y-3 bg-stone-50/70">
                <h3 className="font-display text-2xl font-semibold text-navy-950">
                  2FA &amp; Auth Audit Log
                </h3>
                <input
                  type="search"
                  value={auditSearch}
                  onChange={(e) => {
                    setAuditSearch(e.target.value);
                    setAuditPage(1);
                  }}
                  placeholder="Search email, event, IP..."
                  className="w-full px-3 py-1.5 text-xs bg-white border border-stone-300 rounded-lg"
                />
              </div>
              <div className={`divide-y divide-stone-100 max-h-[520px] overflow-y-auto flex-1 ${auditLoading ? "opacity-60" : ""}`}>
                {auditPaged.items.length === 0 ? (
                  <p className="p-6 text-center text-xs text-slate-500">
                    {auditLoading ? "Loading audit logs..." : "No matching audit logs."}
                  </p>
                ) : (
                  auditPaged.items.map((l) => (
                    <div key={l.id} className="p-4 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-navy-900">{l.eventType}</span>
                        <span className="text-slate-400">{new Date(l.createdAtUtc).toLocaleString()}</span>
                      </div>
                      <p className="text-slate-600">{l.details}</p>
                      <p className="font-mono text-[11px] text-slate-400">{l.email} · IP {l.ipAddress}</p>
                    </div>
                  ))
                )}
              </div>
              <AdminPaginationBar
                pageNumber={auditPaged.pageNumber}
                pageSize={auditPageSize}
                totalRecords={auditPaged.totalRecords}
                totalPages={auditPaged.totalPages}
                hasPreviousPage={auditPaged.hasPreviousPage}
                hasNextPage={auditPaged.hasNextPage}
                loading={auditLoading}
                onPageChange={setAuditPage}
                onPageSizeChange={(size) => {
                  setAuditPageSize(size);
                  setAuditPage(1);
                }}
              />
            </div>

            <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs flex flex-col">
              <div className="px-5 py-4 border-b border-stone-200 space-y-3 bg-stone-50/70">
                <h3 className="font-display text-2xl font-semibold text-navy-950">
                  Background Email Outbox
                </h3>
                <input
                  type="search"
                  value={outboxSearch}
                  onChange={(e) => {
                    setOutboxSearch(e.target.value);
                    setOutboxPage(1);
                  }}
                  placeholder="Search recipient, subject, status..."
                  className="w-full px-3 py-1.5 text-xs bg-white border border-stone-300 rounded-lg"
                />
              </div>
              <div className={`divide-y divide-stone-100 max-h-[520px] overflow-y-auto flex-1 ${outboxLoading ? "opacity-60" : ""}`}>
                {outboxPaged.items.length === 0 ? (
                  <p className="p-6 text-center text-xs text-slate-500">
                    {outboxLoading ? "Loading outbox..." : "No matching email records."}
                  </p>
                ) : (
                  outboxPaged.items.map((e) => (
                    <div key={e.id} className="p-4 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="px-2 py-0.5 rounded bg-stone-100 font-semibold text-navy-900">{e.jobType}</span>
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 font-semibold">{e.status}</span>
                      </div>
                      <p className="font-semibold text-navy-950">{e.subject}</p>
                      <p className="text-slate-500">To: {e.recipientEmail} · {new Date(e.createdAtUtc).toLocaleString()}</p>
                    </div>
                  ))
                )}
              </div>
              <AdminPaginationBar
                pageNumber={outboxPaged.pageNumber}
                pageSize={outboxPageSize}
                totalRecords={outboxPaged.totalRecords}
                totalPages={outboxPaged.totalPages}
                hasPreviousPage={outboxPaged.hasPreviousPage}
                hasNextPage={outboxPaged.hasNextPage}
                loading={outboxLoading}
                onPageChange={setOutboxPage}
                onPageSizeChange={(size) => {
                  setOutboxPageSize(size);
                  setOutboxPage(1);
                }}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
