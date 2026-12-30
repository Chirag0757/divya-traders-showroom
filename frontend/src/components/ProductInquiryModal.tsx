"use client";

import React, { useState } from "react";
import { CheckCircle2, Send, X } from "lucide-react";
import { apiFetchData } from "@/lib/api";
import { CustomSelect } from "./CustomSelect";

interface ProductInquiryModalProps {
  open: boolean;
  onClose: () => void;
  productId: number;
  productName: string;
  productCode: string;
  defaultType?: "Request a Sample" | "Enquire About This Tile";
}

export function ProductInquiryModal({
  open,
  onClose,
  productId,
  productName,
  productCode,
  defaultType = "Enquire About This Tile",
}: ProductInquiryModalProps) {
  const [inquiryType, setInquiryType] = useState(defaultType);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [projectType, setProjectType] = useState("Residential");
  const [estimatedAreaSqFt, setEstimatedAreaSqFt] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{ referenceNumber: string; message: string } | null>(null);

  React.useEffect(() => {
    setInquiryType(defaultType);
  }, [defaultType]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiFetchData<{ referenceNumber: string; message: string }>("/api/inquiries/products", {
        method: "POST",
        body: JSON.stringify({
          productId,
          inquiryType,
          customerName,
          customerEmail,
          customerPhone,
          companyName,
          projectType,
          estimatedAreaSqFt,
          message,
        }),
      });
      setConfirmation(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit inquiry.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setConfirmation(null);
    setError(null);
    setCustomerName("");
    setCustomerEmail("");
    setCustomerPhone("");
    setCompanyName("");
    setEstimatedAreaSqFt("");
    setMessage("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/70 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl border border-stone-200 max-w-lg w-full overflow-hidden animate-fade-up">
        <div className="bg-[#f4efe7] border-b border-stone-200 px-6 py-5 flex items-center justify-between text-navy-950">
          <div>
            <p className="text-[11px] uppercase tracking-widest text-gold-600 font-semibold">
              {productCode} · Divya Traders Showroom
            </p>
            <h3 className="font-display text-2xl font-semibold mt-0.5">{productName}</h3>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="p-1.5 rounded-lg text-slate-600 hover:text-navy-950 hover:bg-white/80"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmation ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="font-display text-2xl font-semibold text-navy-950">Inquiry Submitted</h4>
            <p className="text-sm text-slate-600">{confirmation.message}</p>
            <div className="inline-block px-4 py-2 rounded-lg bg-stone-100 font-mono text-sm text-navy-900 border border-stone-200">
              Reference: {confirmation.referenceNumber}
            </div>
            <p className="text-xs text-slate-500">
              Our showroom specialists have been notified via our automated inquiry queue.
            </p>
            <button
              type="button"
              onClick={resetAndClose}
              className="btn-showroom btn-showroom-gold mt-2 w-full py-3 rounded-lg bg-gold-500 text-navy-950 font-bold text-sm hover:bg-gold-400 transition-colors"
            >
              Return to Product
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                {error}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 p-1 bg-stone-100 rounded-lg">
              {(["Enquire About This Tile", "Request a Sample"] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setInquiryType(type)}
                  className={`py-2 px-3 rounded-md text-xs font-semibold transition-all ${
                    inquiryType === type
                      ? "bg-navy-900 text-white shadow-xs"
                      : "text-slate-600 hover:text-navy-900"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">Full Name *</label>
                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Aarav Mehta"
                  className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500/40"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">Email Address *</label>
                <input
                  required
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="name@studio.com"
                  className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500/40"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">Phone Number *</label>
                <input
                  required
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+91 98250 00000"
                  className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500/40"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">Company / Studio</label>
                <input
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Optional"
                  className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500/40"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">Project Type</label>
                <CustomSelect
                  ariaLabel="Project Type"
                  value={projectType}
                  onChange={setProjectType}
                  options={[
                    { value: "Residential", label: "Residential" },
                    { value: "Commercial Lobby", label: "Commercial Lobby" },
                    { value: "Hospitality / Retail", label: "Hospitality / Retail" },
                    { value: "Outdoor / Terrace", label: "Outdoor / Terrace" },
                    { value: "Architect Sample Library", label: "Architect Sample Library" },
                  ]}
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1">Estimated Area (sq.ft)</label>
                <input
                  value={estimatedAreaSqFt}
                  onChange={(e) => setEstimatedAreaSqFt(e.target.value)}
                  placeholder="e.g. 1,500 sq.ft"
                  className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500/40"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1">Requirements / Sample Address</label>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share preferred finish, dimensions, timeline, or sample delivery address..."
                className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500/40"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-lg bg-gold-500 text-navy-950 font-semibold text-sm uppercase tracking-wider hover:bg-gold-400 transition-colors disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              {submitting ? "Submitting..." : `Submit ${inquiryType}`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
