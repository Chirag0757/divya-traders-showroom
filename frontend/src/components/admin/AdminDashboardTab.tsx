"use client";

import React from "react";
import { BarChart3, FolderKanban, Layers, Mail, MessageSquare, TrendingUp } from "lucide-react";
import type { DashboardStats } from "@/lib/types";

export function AdminDashboardTab({ stats }: { stats: DashboardStats | null }) {
  if (!stats) {
    return <div className="p-8 text-center text-slate-500">Loading showroom analytics...</div>;
  }

  const maxMonthly = Math.max(
    1,
    ...stats.monthlyInquiryStats.map((m) => Math.max(m.productInquiries, m.contactRequests))
  );
  const maxByProduct = Math.max(1, ...stats.inquiriesByProduct.map((p) => p.count));

  return (
    <div className="space-y-8">
      {/* KPI Totals */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Products</span>
            <Layers className="w-5 h-5 text-navy-900" />
          </div>
          <p className="font-display text-4xl font-semibold text-navy-950 mt-2">{stats.totalProducts}</p>
          <p className="text-xs text-emerald-700 mt-1 font-medium">{stats.activeProducts} active on showroom</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Categories</span>
            <FolderKanban className="w-5 h-5 text-gold-600" />
          </div>
          <p className="font-display text-4xl font-semibold text-navy-950 mt-2">{stats.totalCategories}</p>
          <p className="text-xs text-slate-500 mt-1">{stats.activeCategories} active collections</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Product Inquiries</span>
            <Mail className="w-5 h-5 text-navy-900" />
          </div>
          <p className="font-display text-4xl font-semibold text-navy-950 mt-2">{stats.totalProductInquiries}</p>
          <p className="text-xs text-amber-700 mt-1 font-semibold">{stats.newProductInquiries} new awaiting review</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Contact Requests</span>
            <MessageSquare className="w-5 h-5 text-gold-600" />
          </div>
          <p className="font-display text-4xl font-semibold text-navy-950 mt-2">{stats.totalContactRequests}</p>
          <p className="text-xs text-amber-700 mt-1 font-semibold">{stats.newContactRequests} new messages</p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Monthly Inquiry Stats */}
        <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-display text-2xl font-semibold text-navy-950 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-gold-600" />
                Monthly Inquiry &amp; Contact Volume
              </h3>
              <p className="text-xs text-slate-500">Last 6 months trend</p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-navy-900" /> Tile Inquiries
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-gold-500" /> Contacts
              </span>
            </div>
          </div>

          <div className="grid grid-cols-6 gap-3 items-end h-52 pt-4 border-b border-stone-200 pb-2">
            {stats.monthlyInquiryStats.map((m) => (
              <div key={m.month} className="flex flex-col items-center h-full justify-end gap-2">
                <div className="flex items-end gap-1.5 w-full justify-center flex-1">
                  <div
                    title={`Product Inquiries: ${m.productInquiries}`}
                    className="w-4 sm:w-5 bg-navy-900 rounded-t-md transition-all"
                    style={{ height: `${Math.max(8, (m.productInquiries / maxMonthly) * 100)}%` }}
                  />
                  <div
                    title={`Contact Requests: ${m.contactRequests}`}
                    className="w-4 sm:w-5 bg-gold-500 rounded-t-md transition-all"
                    style={{ height: `${Math.max(8, (m.contactRequests / maxMonthly) * 100)}%` }}
                  />
                </div>
                <span className="text-[11px] font-medium text-slate-600 text-center">
                  {m.month.split(" ")[0]}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Inquiries by Product Chart */}
        <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-stone-200 shadow-xs">
          <div className="mb-6">
            <h3 className="font-display text-2xl font-semibold text-navy-950 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-gold-600" />
              Inquiries by Tile Product
            </h3>
            <p className="text-xs text-slate-500">Breakdown of sample requests &amp; tile inquiries</p>
          </div>

          <div className="space-y-3.5">
            {stats.inquiriesByProduct.map((item) => (
              <div key={item.productCode} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-navy-950 truncate pr-2">
                    {item.productName}{" "}
                    <span className="font-mono text-slate-400 font-normal">({item.productCode})</span>
                  </span>
                  <span className="font-bold text-navy-900">{item.count}</span>
                </div>
                <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-navy-900 to-gold-500 rounded-full"
                    style={{ width: `${Math.max(10, (item.count / maxByProduct) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Inquired Products Table */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
          <h3 className="font-display text-2xl font-semibold text-navy-950">Top Inquired Products</h3>
          <span className="text-xs text-slate-500">Ranked by total inquiries &amp; sample requests</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-stone-50 text-xs uppercase tracking-wider text-slate-500 border-b border-stone-200">
              <tr>
                <th className="px-6 py-3">SKU</th>
                <th className="px-6 py-3">Product</th>
                <th className="px-6 py-3">Collection</th>
                <th className="px-6 py-3 text-right">Total Inquiries</th>
                <th className="px-6 py-3 text-right">Sample Requests</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {stats.topInquiredProducts.map((tp) => (
                <tr key={tp.productId} className="hover:bg-stone-50/70">
                  <td className="px-6 py-3.5 font-mono text-xs text-slate-500">{tp.productCode}</td>
                  <td className="px-6 py-3.5 font-semibold text-navy-950">{tp.productName}</td>
                  <td className="px-6 py-3.5 text-slate-600">{tp.categoryName}</td>
                  <td className="px-6 py-3.5 text-right font-bold text-navy-900">{tp.inquiryCount}</td>
                  <td className="px-6 py-3.5 text-right font-semibold text-gold-600">{tp.sampleRequests}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
