"use client";

import React, { useState } from "react";
import { apiFetch } from "@/lib/api";

export interface ProductInquiryRecord {
  id: number;
  referenceNumber: string;
  productNameSnapshot: string;
  productCodeSnapshot: string;
  inquiryType: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  companyName: string;
  projectType: string;
  estimatedAreaSqFt: string;
  message: string;
  status: string;
  adminNotes: string;
  createdAtUtc: string;
}

export interface ContactRequestRecord {
  id: number;
  referenceNumber: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  subject: string;
  message: string;
  status: string;
  adminNotes: string;
  createdAtUtc: string;
}

interface AdminInquiriesTabProps {
  token: string;
  productInquiries: ProductInquiryRecord[];
  contactRequests: ContactRequestRecord[];
  onRefresh: () => Promise<void>;
}

const STATUS_BADGE: Record<string, string> = {
  New: "bg-amber-100 text-amber-800",
  "In Progress": "bg-sky-100 text-sky-800",
  Completed: "bg-emerald-100 text-emerald-800",
  Resolved: "bg-emerald-100 text-emerald-800",
};

export function AdminInquiriesTab({
  token,
  productInquiries,
  contactRequests,
  onRefresh,
}: AdminInquiriesTabProps) {
  const [view, setView] = useState<"product" | "contact">("product");
  const [statusFilter, setStatusFilter] = useState("All");
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null);
  const [noteText, setNoteText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const updateStatus = async (kind: "products" | "contacts", id: number, status: string, adminNotes?: string) => {
    setError(null);
    try {
      await apiFetch(`/api/admin/inquiries/${kind}/${id}/status`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status, adminNotes }),
      });
      setEditingNoteId(null);
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status.");
    }
  };

  const filteredProductInquiries = productInquiries.filter(
    (i) => statusFilter === "All" || i.status === statusFilter
  );
  const filteredContacts = contactRequests.filter(
    (c) => statusFilter === "All" || c.status === statusFilter
  );

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex rounded-xl bg-white border border-stone-200 p-1">
          <button
            type="button"
            onClick={() => {
              setView("product");
              setStatusFilter("All");
            }}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider ${
              view === "product" ? "bg-navy-900 text-white" : "text-slate-600"
            }`}
          >
            Product Inquiries ({productInquiries.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setView("contact");
              setStatusFilter("All");
            }}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider ${
              view === "contact" ? "bg-navy-900 text-white" : "text-slate-600"
            }`}
          >
            Contact Requests ({contactRequests.length})
          </button>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 text-xs font-semibold border border-stone-300 rounded-lg bg-white"
        >
          <option value="All">All Statuses</option>
          <option value="New">New</option>
          <option value="In Progress">In Progress</option>
          {view === "product" ? (
            <option value="Completed">Completed</option>
          ) : (
            <option value="Resolved">Resolved</option>
          )}
        </select>
      </div>

      {view === "product" ? (
        <div className="space-y-4">
          {filteredProductInquiries.map((inq) => (
            <div key={inq.id} className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-slate-500">{inq.referenceNumber}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-gold-100 text-gold-600 text-[11px] font-bold uppercase">
                      {inq.inquiryType}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${STATUS_BADGE[inq.status] || "bg-stone-100"}`}>
                      {inq.status}
                    </span>
                  </div>
                  <h4 className="font-display text-2xl font-semibold text-navy-950 mt-1">
                    {inq.productNameSnapshot}{" "}
                    <span className="font-mono text-sm text-slate-400">({inq.productCodeSnapshot})</span>
                  </h4>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {inq.customerName} · {inq.customerEmail} · {inq.customerPhone || "No phone"} ·{" "}
                    {inq.companyName || inq.projectType} {inq.estimatedAreaSqFt ? `(${inq.estimatedAreaSqFt})` : ""}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={inq.status}
                    onChange={(e) => updateStatus("products", inq.id, e.target.value)}
                    className="px-3 py-1.5 text-xs font-semibold border border-stone-300 rounded-lg bg-stone-50"
                  >
                    <option value="New">New</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <p className="text-sm text-slate-700 bg-stone-50 p-3.5 rounded-xl border border-stone-100">
                {inq.message || "No additional message provided."}
              </p>

              {editingNoteId === inq.id ? (
                <div className="flex gap-2">
                  <input
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Internal showroom note..."
                    className="flex-1 px-3 py-1.5 text-xs border border-stone-300 rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => updateStatus("products", inq.id, inq.status, noteText)}
                    className="px-3 py-1.5 rounded-lg bg-navy-900 text-white text-xs font-semibold"
                  >
                    Save Note
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Admin Note: {inq.adminNotes || "—"}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingNoteId(inq.id);
                      setNoteText(inq.adminNotes || "");
                    }}
                    className="text-navy-900 font-semibold hover:text-gold-600"
                  >
                    Edit Note
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredContacts.map((c) => (
            <div key={c.id} className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-slate-500">{c.referenceNumber}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${STATUS_BADGE[c.status] || "bg-stone-100"}`}>
                      {c.status}
                    </span>
                  </div>
                  <h4 className="font-display text-2xl font-semibold text-navy-950 mt-1">{c.subject}</h4>
                  <p className="text-xs text-slate-600">
                    {c.name} · {c.email} · {c.phone || "No phone"} · {c.company || "Individual"}
                  </p>
                </div>
                <select
                  value={c.status}
                  onChange={(e) => updateStatus("contacts", c.id, e.target.value)}
                  className="px-3 py-1.5 text-xs font-semibold border border-stone-300 rounded-lg bg-stone-50"
                >
                  <option value="New">New</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>
              <p className="text-sm text-slate-700 bg-stone-50 p-3.5 rounded-xl border border-stone-100">
                {c.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
