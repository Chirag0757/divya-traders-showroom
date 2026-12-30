"use client";

import React, { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { apiFetchData } from "@/lib/api";

export function ContactFormClient() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [subject, setSubject] = useState("Showroom Consultation");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ referenceNumber: string; message: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiFetchData<{ referenceNumber: string; message: string }>("/api/inquiries/contacts", {
        method: "POST",
        body: JSON.stringify({ name, email, phone, company, subject, message }),
      });
      setResult(res);
      setName("");
      setEmail("");
      setPhone("");
      setCompany("");
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send message.");
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    return (
      <div className="bg-white p-8 rounded-2xl border border-stone-200 shadow-sm text-center space-y-4">
        <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h3 className="font-display text-3xl font-semibold text-navy-950">Message Received</h3>
        <p className="text-sm text-slate-600">{result.message}</p>
        <div className="inline-block px-4 py-2 rounded-lg bg-stone-100 font-mono text-sm text-navy-900">
          Reference: {result.referenceNumber}
        </div>
        <div>
          <button
            type="button"
            onClick={() => setResult(null)}
            className="btn-showroom btn-showroom-gold mt-2 px-6 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider shadow-xs"
          >
            <span>Send Another Message</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white p-7 sm:p-9 rounded-2xl border border-stone-200 shadow-sm space-y-4">
      <h2 className="font-display text-3xl font-semibold text-navy-950">Send a Showroom Inquiry</h2>
      <p className="text-sm text-slate-600">
        Have a question on tile finishes, PACARD architectural advisory, or showroom appointments? Write to us below.
      </p>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-navy-900 mb-1">Full Name *</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500/40"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-navy-900 mb-1">Email Address *</label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500/40"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-navy-900 mb-1">Phone Number *</label>
          <input
            required
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98250 00000"
            className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500/40"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-navy-900 mb-1">Company / Architecture Firm</label>
          <input
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Optional"
            className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500/40"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-navy-900 mb-1">Subject *</label>
        <input
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500/40"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-navy-900 mb-1">Message *</label>
        <textarea
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your project, surface requirements, or preferred consultation date..."
          className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500/40"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="btn-showroom btn-showroom-gold w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-gold-500 text-navy-950 font-bold text-xs uppercase tracking-wider hover:bg-gold-400 transition-colors disabled:opacity-60"
      >
        <Send className="w-4 h-4" />
        {submitting ? "Sending Request..." : "Submit Contact Request"}
      </button>
    </form>
  );
}
