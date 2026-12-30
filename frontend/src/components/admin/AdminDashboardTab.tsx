"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BarChart3,
  ExternalLink,
  FolderKanban,
  Layers,
  Mail,
  MessageSquare,
  PieChart,
  TrendingUp,
} from "lucide-react";
import type { Category, DashboardStats, PagedResponse, Product } from "@/lib/types";
import { apiFetchData } from "@/lib/api";
import type { ContactRequestRecord, ProductInquiryRecord } from "./AdminInquiriesTab";

interface AdminDashboardTabProps {
  token: string;
  stats: DashboardStats | null;
  categories: Category[];
  onNavigateTab: (target: {
    tab: "catalog-mgr" | "inquiries";
    subTab?: "divisions" | "products" | "categories";
    inquiryView?: "product" | "contact";
  }) => void;
}

const STATUS_BADGE: Record<string, string> = {
  New: "bg-amber-50 text-amber-800 border-amber-200",
  "In Progress": "bg-gold-100 text-gold-600 border-gold-400/40",
  Completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Resolved: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

function formatShortDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  } catch {
    return "";
  }
}

export function AdminDashboardTab({
  token,
  stats,
  categories,
  onNavigateTab,
}: AdminDashboardTabProps) {
  const router = useRouter();
  const [recentInquiries, setRecentInquiries] = useState<ProductInquiryRecord[]>([]);
  const [recentContacts, setRecentContacts] = useState<ContactRequestRecord[]>([]);
  const [loadingFeeds, setLoadingFeeds] = useState(false);
  const [navigatingCode, setNavigatingCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadRecentFeeds = useCallback(async () => {
    setLoadingFeeds(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [inqData, contactData] = await Promise.all([
        apiFetchData<PagedResponse<ProductInquiryRecord>>(
          "/api/inquiries/products?pageNumber=1&pageSize=5&sortBy=CreatedAtUtc&sortDirection=DESC",
          { headers }
        ),
        apiFetchData<PagedResponse<ContactRequestRecord>>(
          "/api/inquiries/contacts?pageNumber=1&pageSize=5&sortBy=CreatedAtUtc&sortDirection=DESC",
          { headers }
        ),
      ]);
      setRecentInquiries(inqData.items);
      setRecentContacts(contactData.items);
    } catch {
      // Keep existing analytics visible if secondary feeds fail transiently
    } finally {
      setLoadingFeeds(false);
    }
  }, [token]);

  useEffect(() => {
    void loadRecentFeeds();
  }, [loadRecentFeeds]);

  const openProductPage = async (productCode: string, productId?: number) => {
    setNavigatingCode(productCode);
    setError(null);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      if (productId) {
        const prod = await apiFetchData<Product>(`/api/products/${productId}`, { headers });
        if (prod?.slug) {
          router.push(`/products/${prod.slug}`);
          return;
        }
      }
      const res = await apiFetchData<PagedResponse<Product>>(
        `/api/products?pageNumber=1&pageSize=1&search=${encodeURIComponent(productCode)}`,
        { headers }
      );
      const match =
        res.items.find((p) => p.productCode.toLowerCase() === productCode.toLowerCase()) ||
        res.items[0];
      if (match?.slug) {
        router.push(`/products/${match.slug}`);
      } else {
        setError(`Product "${productCode}" could not be found.`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to open product page.");
    } finally {
      setNavigatingCode(null);
    }
  };

  const sortedCategories = useMemo(
    () => [...categories].sort((a, b) => b.productCount - a.productCount),
    [categories]
  );

  const totalCategoryProducts = useMemo(
    () => sortedCategories.reduce((sum, c) => sum + c.productCount, 0) || 1,
    [sortedCategories]
  );

  if (!stats) {
    return (
      <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center text-slate-500 text-sm">
        Loading showroom analytics...
      </div>
    );
  }

  const maxMonthly = Math.max(
    1,
    ...stats.monthlyInquiryStats.map((m) => Math.max(m.productInquiries, m.contactRequests))
  );
  const pendingTotal = stats.newProductInquiries + stats.newContactRequests;
  const totalLeads = stats.totalProductInquiries + stats.totalContactRequests;
  const inactiveProducts = Math.max(0, stats.totalProducts - stats.activeProducts);

  return (
    <div className="space-y-6">
      {/* Compact Header Bar */}
      <div className="light-hero-band rounded-2xl border border-stone-200 px-6 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-600">
            Divya Traders · Executive Overview
          </p>
          <h2 className="font-display text-3xl font-semibold text-navy-950 mt-0.5">
            Showroom Dashboard
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            {totalLeads} total customer leads recorded ·{" "}
            <span className="font-semibold text-navy-900">{pendingTotal} awaiting review</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigateTab({ tab: "catalog-mgr", subTab: "products" })}
            className="btn-showroom btn-showroom-gold inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gold-500 text-navy-950 text-xs font-bold uppercase tracking-wider hover:bg-gold-400"
          >
            Manage Catalog
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Row 1: 4 Clickable KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <button
          type="button"
          onClick={() => onNavigateTab({ tab: "catalog-mgr", subTab: "products" })}
          className="group text-left bg-white p-5 rounded-2xl border border-stone-200 shadow-xs hover:border-gold-500 hover:shadow-md transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Total Products
            </span>
            <span className="w-9 h-9 rounded-xl bg-stone-100 border border-stone-200 flex items-center justify-center group-hover:bg-gold-100 group-hover:border-gold-400/40 transition-colors">
              <Layers className="w-4 h-4 text-navy-900 group-hover:text-gold-600" />
            </span>
          </div>
          <p className="font-display text-4xl font-semibold text-navy-950 mt-3 leading-none">
            {stats.totalProducts}
          </p>
          <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between text-xs">
            <span className="text-emerald-700 font-medium">
              {stats.activeProducts} active
              {inactiveProducts > 0 ? ` · ${inactiveProducts} hidden` : ""}
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-gold-600 group-hover:translate-x-0.5 transition-all" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab({ tab: "catalog-mgr", subTab: "categories" })}
          className="group text-left bg-white p-5 rounded-2xl border border-stone-200 shadow-xs hover:border-gold-500 hover:shadow-md transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Collections
            </span>
            <span className="w-9 h-9 rounded-xl bg-gold-100 border border-gold-400/30 flex items-center justify-center">
              <FolderKanban className="w-4 h-4 text-gold-600" />
            </span>
          </div>
          <p className="font-display text-4xl font-semibold text-navy-950 mt-3 leading-none">
            {stats.totalCategories}
          </p>
          <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between text-xs">
            <span className="text-slate-600 font-medium">{stats.activeCategories} live categories</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-gold-600 group-hover:translate-x-0.5 transition-all" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab({ tab: "inquiries", inquiryView: "product" })}
          className="group text-left bg-white p-5 rounded-2xl border border-stone-200 shadow-xs hover:border-gold-500 hover:shadow-md transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Product Inquiries
            </span>
            <span className="w-9 h-9 rounded-xl bg-stone-100 border border-stone-200 flex items-center justify-center group-hover:bg-gold-100 group-hover:border-gold-400/40 transition-colors">
              <Mail className="w-4 h-4 text-navy-900 group-hover:text-gold-600" />
            </span>
          </div>
          <p className="font-display text-4xl font-semibold text-navy-950 mt-3 leading-none">
            {stats.totalProductInquiries}
          </p>
          <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between text-xs">
            <span className="px-2 py-0.5 rounded-full bg-gold-100 text-gold-600 font-semibold">
              {stats.newProductInquiries} new
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-gold-600 group-hover:translate-x-0.5 transition-all" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab({ tab: "inquiries", inquiryView: "contact" })}
          className="group text-left bg-white p-5 rounded-2xl border border-stone-200 shadow-xs hover:border-gold-500 hover:shadow-md transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Contact Requests
            </span>
            <span className="w-9 h-9 rounded-xl bg-gold-100 border border-gold-400/30 flex items-center justify-center">
              <MessageSquare className="w-4 h-4 text-gold-600" />
            </span>
          </div>
          <p className="font-display text-4xl font-semibold text-navy-950 mt-3 leading-none">
            {stats.totalContactRequests}
          </p>
          <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between text-xs">
            <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-semibold">
              {stats.newContactRequests} unread
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-gold-600 group-hover:translate-x-0.5 transition-all" />
          </div>
        </button>
      </div>

      {/* Row 2: Monthly Trend Chart + Catalog Distribution by Collection */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Monthly Inquiry & Contact Trend */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-stone-200 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <h3 className="font-display text-2xl font-semibold text-navy-950 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-gold-600" />
                Monthly Inquiry &amp; Contact Trend
              </h3>
              <p className="text-xs text-slate-500">Last 6 months customer activity</p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-navy-900" /> Tile Inquiries
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-gold-500" /> Contacts
              </span>
            </div>
          </div>

          <div className="relative h-56 flex flex-col justify-end">
            {/* Subtle horizontal reference gridlines */}
            <div className="absolute inset-x-0 top-2 bottom-8 flex flex-col justify-between pointer-events-none">
              <div className="border-t border-dashed border-stone-200" />
              <div className="border-t border-dashed border-stone-200" />
              <div className="border-t border-dashed border-stone-200" />
            </div>

            <div className="relative grid grid-cols-6 gap-3 items-end h-48 border-b border-stone-200 pb-0.5">
              {stats.monthlyInquiryStats.map((m) => (
                <div key={m.month} className="flex flex-col items-center h-full justify-end">
                  <div className="flex items-end gap-1.5 w-full justify-center flex-1 pt-5">
                    <div className="flex flex-col items-center gap-1 h-full justify-end">
                      <span className="text-[10px] font-mono text-slate-500">
                        {m.productInquiries}
                      </span>
                      <div
                        title={`${m.month} — Product Inquiries: ${m.productInquiries}`}
                        className="w-4 sm:w-6 bg-navy-900 rounded-t-md hover:bg-navy-800 transition-all"
                        style={{
                          height: `${m.productInquiries === 0 ? 3 : Math.max(8, (m.productInquiries / maxMonthly) * 85)}%`,
                        }}
                      />
                    </div>
                    <div className="flex flex-col items-center gap-1 h-full justify-end">
                      <span className="text-[10px] font-mono text-gold-600">
                        {m.contactRequests}
                      </span>
                      <div
                        title={`${m.month} — Contact Requests: ${m.contactRequests}`}
                        className="w-4 sm:w-6 bg-gold-500 rounded-t-md hover:bg-gold-400 transition-all"
                        style={{
                          height: `${m.contactRequests === 0 ? 3 : Math.max(8, (m.contactRequests / maxMonthly) * 85)}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-6 gap-3 pt-2">
              {stats.monthlyInquiryStats.map((m) => (
                <span key={m.month} className="text-[11px] font-medium text-slate-600 text-center">
                  {m.month.split(" ")[0]}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Collection Mix */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-stone-200 shadow-xs flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-5">
            <div>
              <h3 className="font-display text-2xl font-semibold text-navy-950 flex items-center gap-2">
                <PieChart className="w-5 h-5 text-gold-600" />
                Catalog by Collection
              </h3>
              <p className="text-xs text-slate-500">Live tile share across categories</p>
            </div>
          </div>

          <div className="space-y-3.5 flex-1">
            {sortedCategories.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">No collections found.</p>
            ) : (
              sortedCategories.map((cat) => {
                const pct = Math.round((cat.productCount / totalCategoryProducts) * 100);
                return (
                  <Link
                    key={cat.id}
                    href={`/collections/${cat.slug}`}
                    className="group block space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="font-semibold text-navy-950 group-hover:text-gold-600 truncate transition-colors">
                        {cat.name}
                      </span>
                      <span className="font-mono text-slate-500 shrink-0">
                        <strong className="text-navy-950">{cat.productCount}</strong> · {pct}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-gold-500 to-navy-900 rounded-full transition-all duration-300 group-hover:opacity-90"
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Row 3: Recent Product Inquiries + Recent Contact Requests */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Product Inquiries */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden flex flex-col">
          <div className="px-6 py-4 bg-stone-50/70 border-b border-stone-200 flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-2xl font-semibold text-navy-950">
                Recent Product Inquiries
              </h3>
              <p className="text-xs text-slate-500">Latest 5 tile &amp; sample requests</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab({ tab: "inquiries", inquiryView: "product" })}
              className="text-xs font-bold uppercase tracking-wider text-gold-600 hover:text-navy-950 inline-flex items-center gap-1"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className={`divide-y divide-stone-100 flex-1 ${loadingFeeds ? "opacity-60" : ""}`}>
            {recentInquiries.length === 0 ? (
              <p className="p-8 text-center text-xs text-slate-500">
                {loadingFeeds ? "Loading inquiries..." : "No recent product inquiries."}
              </p>
            ) : (
              recentInquiries.map((inq) => (
                <div
                  key={inq.id}
                  onClick={() => onNavigateTab({ tab: "inquiries", inquiryView: "product" })}
                  className="px-6 py-3.5 hover:bg-stone-50/80 cursor-pointer flex items-center justify-between gap-3 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-navy-950 truncate">
                      {inq.productNameSnapshot}
                      <span className="ml-1.5 font-mono text-[11px] font-normal text-slate-400">
                        {inq.productCodeSnapshot}
                      </span>
                    </p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {inq.customerName} · {inq.inquiryType}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span
                      className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${
                        STATUS_BADGE[inq.status] || "bg-stone-100 text-slate-700 border-stone-200"
                      }`}
                    >
                      {inq.status}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {formatShortDate(inq.createdAtUtc)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Contact Requests */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden flex flex-col">
          <div className="px-6 py-4 bg-stone-50/70 border-b border-stone-200 flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-2xl font-semibold text-navy-950">
                Recent Contact Requests
              </h3>
              <p className="text-xs text-slate-500">Latest 5 showroom &amp; trade messages</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab({ tab: "inquiries", inquiryView: "contact" })}
              className="text-xs font-bold uppercase tracking-wider text-gold-600 hover:text-navy-950 inline-flex items-center gap-1"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className={`divide-y divide-stone-100 flex-1 ${loadingFeeds ? "opacity-60" : ""}`}>
            {recentContacts.length === 0 ? (
              <p className="p-8 text-center text-xs text-slate-500">
                {loadingFeeds ? "Loading messages..." : "No recent contact requests."}
              </p>
            ) : (
              recentContacts.map((c) => (
                <div
                  key={c.id}
                  onClick={() => onNavigateTab({ tab: "inquiries", inquiryView: "contact" })}
                  className="px-6 py-3.5 hover:bg-stone-50/80 cursor-pointer flex items-center justify-between gap-3 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-navy-950 truncate">{c.subject}</p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {c.name} · {c.email}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span
                      className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${
                        STATUS_BADGE[c.status] || "bg-stone-100 text-slate-700 border-stone-200"
                      }`}
                    >
                      {c.status}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {formatShortDate(c.createdAtUtc)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Row 4: Top Inquired Products Ranking (compact executive table, click -> live product page) */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
        <div className="px-6 py-4 bg-stone-50/70 border-b border-stone-200 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-2xl font-semibold text-navy-950 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-gold-600" />
              Top Inquired Products
            </h3>
            <p className="text-xs text-slate-500">Most requested tiles — click any row to view live product page</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-stone-50 text-xs uppercase tracking-wider text-slate-500 border-b border-stone-200">
              <tr>
                <th className="px-6 py-3 w-14">#</th>
                <th className="px-6 py-3">SKU</th>
                <th className="px-6 py-3">Product</th>
                <th className="px-6 py-3">Collection</th>
                <th className="px-6 py-3 text-right">Inquiries</th>
                <th className="px-6 py-3 text-right">Samples</th>
                <th className="px-6 py-3 text-right">Page</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {stats.topInquiredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-xs text-slate-500">
                    No product inquiries recorded yet.
                  </td>
                </tr>
              ) : (
                stats.topInquiredProducts.map((tp, idx) => (
                  <tr
                    key={tp.productId}
                    onClick={() => void openProductPage(tp.productCode, tp.productId)}
                    className="cursor-pointer hover:bg-gold-100/35 transition-colors"
                  >
                    <td className="px-6 py-3.5">
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-stone-100 text-xs font-bold text-navy-900">
                        {idx + 1}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 font-mono text-xs text-slate-500">{tp.productCode}</td>
                    <td className="px-6 py-3.5 font-semibold text-navy-950">{tp.productName}</td>
                    <td className="px-6 py-3.5 text-slate-600">{tp.categoryName}</td>
                    <td className="px-6 py-3.5 text-right font-bold text-navy-900">{tp.inquiryCount}</td>
                    <td className="px-6 py-3.5 text-right font-semibold text-gold-600">{tp.sampleRequests}</td>
                    <td className="px-6 py-3.5 text-right">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-gold-600">
                        {navigatingCode === tp.productCode ? "Opening..." : "View"}
                        <ExternalLink className="w-3.5 h-3.5" />
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
