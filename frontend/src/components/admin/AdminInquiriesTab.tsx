"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { PagedResponse } from "@/lib/types";
import { apiFetchData } from "@/lib/api";
import { AdminPaginationBar } from "./AdminPaginationBar";
import { CustomSelect } from "@/components/CustomSelect";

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
  initialView?: "product" | "contact";
  onRefresh: () => Promise<void>;
}

const STATUS_BADGE: Record<string, string> = {
  New: "bg-amber-100 text-amber-800",
  "In Progress": "bg-gold-100 text-gold-600",
  Completed: "bg-emerald-100 text-emerald-800",
  Resolved: "bg-emerald-100 text-emerald-800",
};

const EMPTY_PAGED = <T,>(pageSize: number): PagedResponse<T> => ({
  items: [],
  pageNumber: 1,
  pageSize,
  totalRecords: 0,
  totalPages: 1,
  hasPreviousPage: false,
  hasNextPage: false,
});

export function AdminInquiriesTab({
  token,
  initialView = "product",
  onRefresh,
}: AdminInquiriesTabProps) {
  const [view, setView] = useState<"product" | "contact">(initialView);

  useEffect(() => {
    setView(initialView);
  }, [initialView]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [loading, setLoading] = useState(false);

  const [productPaged, setProductPaged] = useState<PagedResponse<ProductInquiryRecord>>(() => EMPTY_PAGED(10));
  const [contactPaged, setContactPaged] = useState<PagedResponse<ContactRequestRecord>>(() => EMPTY_PAGED(10));

  const [editingNoteKey, setEditingNoteKey] = useState<string | null>(null);
  const [noteText, setNoteText] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 250);
    return () => clearTimeout(t);
  }, [search]);

  const loadProductInquiries = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        pageNumber: String(page),
        pageSize: String(pageSize),
        sortBy: "CreatedAtUtc",
        sortDirection: "DESC",
      });
      if (statusFilter !== "All") params.set("status", statusFilter);
      if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());

      const data = await apiFetchData<PagedResponse<ProductInquiryRecord>>(
        `/api/inquiries/products?${params}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setProductPaged(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load product inquiries.");
    } finally {
      setLoading(false);
    }
  }, [token, page, pageSize, statusFilter, debouncedSearch]);

  const loadContactRequests = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        pageNumber: String(page),
        pageSize: String(pageSize),
        sortBy: "CreatedAtUtc",
        sortDirection: "DESC",
      });
      if (statusFilter !== "All") params.set("status", statusFilter);
      if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());

      const data = await apiFetchData<PagedResponse<ContactRequestRecord>>(
        `/api/inquiries/contacts?${params}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setContactPaged(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load contact requests.");
    } finally {
      setLoading(false);
    }
  }, [token, page, pageSize, statusFilter, debouncedSearch]);

  useEffect(() => {
    if (view === "product") {
      loadProductInquiries();
    } else {
      loadContactRequests();
    }
  }, [view, loadProductInquiries, loadContactRequests]);

  const updateStatus = async (kind: "products" | "contacts", id: number, status: string, adminNotes?: string) => {
    setError(null);
    try {
      await apiFetchData(`/api/inquiries/${kind}/${id}/status`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status, adminNotes }),
      });
      setEditingNoteKey(null);
      setNoteText("");
      await Promise.all([
        kind === "products" ? loadProductInquiries() : loadContactRequests(),
        onRefresh(),
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status.");
    }
  };

  const activePaged = view === "product" ? productPaged : contactPaged;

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
              setPage(1);
            }}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider ${
              view === "product" ? "bg-navy-900 text-white" : "text-slate-600"
            }`}
          >
            Product Inquiries ({productPaged.totalRecords})
          </button>
          <button
            type="button"
            onClick={() => {
              setView("contact");
              setStatusFilter("All");
              setPage(1);
            }}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider ${
              view === "contact" ? "bg-navy-900 text-white" : "text-slate-600"
            }`}
          >
            Contact Requests ({contactPaged.totalRecords})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 flex-1 justify-end min-w-[260px]">
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={view === "product" ? "Search ref, customer, tile..." : "Search ref, name, subject..."}
            className="flex-1 max-w-xs px-3.5 py-2 text-xs bg-white border border-stone-300 rounded-lg"
          />
          <CustomSelect
            size="sm"
            ariaLabel="Filter by status"
            value={statusFilter}
            onChange={(val) => {
              setStatusFilter(val);
              setPage(1);
            }}
            options={[
              { value: "All", label: "All Statuses" },
              { value: "New", label: "New" },
              { value: "In Progress", label: "In Progress" },
              view === "product"
                ? { value: "Completed", label: "Completed" }
                : { value: "Resolved", label: "Resolved" },
            ]}
            className="min-w-[140px]"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
        <div className={`p-5 ${loading ? "opacity-60" : ""}`}>
          {view === "product" ? (
            productPaged.items.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                {loading ? "Loading inquiries..." : "No matching product inquiries found."}
              </p>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {productPaged.items.map((inq) => {
                  const noteKey = `products:${inq.id}`;
                  return (
                    <div key={inq.id} className="bg-stone-50/50 rounded-2xl border border-stone-200 p-5 flex flex-col justify-between gap-3">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-xs text-slate-500">{inq.referenceNumber}</span>
                              <span className="px-2.5 py-0.5 rounded-full bg-gold-100 text-gold-600 text-[11px] font-bold uppercase">
                                {inq.inquiryType}
                              </span>
                              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${STATUS_BADGE[inq.status] || "bg-stone-100"}`}>
                                {inq.status}
                              </span>
                            </div>
                            <h4 className="font-display text-xl font-semibold text-navy-950 mt-1 truncate">
                              {inq.productNameSnapshot}{" "}
                              <span className="font-mono text-xs text-slate-400">({inq.productCodeSnapshot})</span>
                            </h4>
                            <p className="text-xs text-slate-600 mt-0.5 break-words">
                              {inq.customerName} · {inq.customerEmail} · {inq.customerPhone || "No phone"} ·{" "}
                              {inq.companyName || inq.projectType} {inq.estimatedAreaSqFt ? `(${inq.estimatedAreaSqFt})` : ""}
                            </p>
                          </div>

                          <CustomSelect
                            size="sm"
                            ariaLabel="Inquiry status"
                            value={inq.status}
                            onChange={(val) => updateStatus("products", inq.id, val)}
                            options={[
                              { value: "New", label: "New" },
                              { value: "In Progress", label: "In Progress" },
                              { value: "Completed", label: "Completed" },
                            ]}
                            className="w-[132px] shrink-0"
                          />
                        </div>

                        <p className="text-sm text-slate-700 bg-white p-3.5 rounded-xl border border-stone-100">
                          {inq.message || "No additional message provided."}
                        </p>
                      </div>

                      {editingNoteKey === noteKey ? (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <input
                            value={noteText}
                            onChange={(e) => setNoteText(e.target.value)}
                            placeholder="Internal showroom note..."
                            className="flex-1 min-w-[160px] px-3 py-1.5 text-xs bg-white border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500/40"
                          />
                          <button
                            type="button"
                            onClick={() => updateStatus("products", inq.id, inq.status, noteText)}
                            className="px-3 py-1.5 rounded-lg bg-navy-900 text-white text-xs font-semibold hover:bg-navy-800 transition-colors"
                          >
                            Save Note
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingNoteKey(null);
                              setNoteText("");
                            }}
                            className="px-3 py-1.5 rounded-lg bg-white border border-stone-300 text-slate-700 text-xs font-semibold hover:bg-stone-100 transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 pt-1">
                          <span className="truncate">Admin Note: {inq.adminNotes || "—"}</span>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingNoteKey(noteKey);
                              setNoteText(inq.adminNotes || "");
                            }}
                            className="text-navy-900 font-semibold hover:text-gold-600 shrink-0"
                          >
                            Edit Note
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )
          ) : contactPaged.items.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              {loading ? "Loading contact requests..." : "No matching contact requests found."}
            </p>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {contactPaged.items.map((c) => {
                const noteKey = `contacts:${c.id}`;
                return (
                  <div key={c.id} className="bg-stone-50/50 rounded-2xl border border-stone-200 p-5 flex flex-col justify-between gap-3">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs text-slate-500">{c.referenceNumber}</span>
                            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${STATUS_BADGE[c.status] || "bg-stone-100"}`}>
                              {c.status}
                            </span>
                          </div>
                          <h4 className="font-display text-xl font-semibold text-navy-950 mt-1 truncate">{c.subject}</h4>
                          <p className="text-xs text-slate-600 mt-0.5 break-words">
                            {c.name} · {c.email} · {c.phone || "No phone"} · {c.company || "Individual"}
                          </p>
                        </div>
                        <CustomSelect
                          size="sm"
                          ariaLabel="Contact request status"
                          value={c.status}
                          onChange={(val) => updateStatus("contacts", c.id, val)}
                          options={[
                            { value: "New", label: "New" },
                            { value: "In Progress", label: "In Progress" },
                            { value: "Resolved", label: "Resolved" },
                          ]}
                          className="w-[132px] shrink-0"
                        />
                      </div>
                      <p className="text-sm text-slate-700 bg-white p-3.5 rounded-xl border border-stone-100">
                        {c.message}
                      </p>
                    </div>

                    {editingNoteKey === noteKey ? (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <input
                          value={noteText}
                          onChange={(e) => setNoteText(e.target.value)}
                          placeholder="Internal showroom note..."
                          className="flex-1 min-w-[160px] px-3 py-1.5 text-xs bg-white border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500/40"
                        />
                        <button
                          type="button"
                          onClick={() => updateStatus("contacts", c.id, c.status, noteText)}
                          className="px-3 py-1.5 rounded-lg bg-navy-900 text-white text-xs font-semibold hover:bg-navy-800 transition-colors"
                        >
                          Save Note
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNoteKey(null);
                            setNoteText("");
                          }}
                          className="px-3 py-1.5 rounded-lg bg-white border border-stone-300 text-slate-700 text-xs font-semibold hover:bg-stone-100 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500 pt-1">
                        <span className="truncate">Admin Note: {c.adminNotes || "—"}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNoteKey(noteKey);
                            setNoteText(c.adminNotes || "");
                          }}
                          className="text-navy-900 font-semibold hover:text-gold-600 shrink-0"
                        >
                          Edit Note
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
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
    </div>
  );
}
