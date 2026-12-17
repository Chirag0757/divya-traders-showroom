"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Lock, Mail, ShieldCheck } from "lucide-react";
import { apiFetch } from "@/lib/api";

export interface AdminSession {
  token: string;
  expiresAtUtc: string;
  email: string;
  fullName: string;
  role: string;
}

interface AdminLoginGateProps {
  onAuthenticated: (session: AdminSession) => void;
}

export function AdminLoginGate({ onAuthenticated }: AdminLoginGateProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const session = await apiFetch<AdminSession>("/api/admin/auth/direct-login", {
        method: "POST",
        body: JSON.stringify({ email: email.trim(), password }),
      });
      onAuthenticated(session);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid admin ID or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-950 flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden">
        <div className="bg-navy-900 px-8 py-6 text-white text-center space-y-3">
          <div className="inline-flex bg-white px-4 py-2 rounded-lg">
            <img src="/images/divya-traders-logo.png" alt="Divya Traders" className="h-9 w-auto" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-400">
              Restricted Access Portal
            </p>
            <h1 className="font-display text-2xl font-semibold mt-0.5">
              Showroom Admin Login
            </h1>
          </div>
        </div>

        <div className="p-8 space-y-5">
          {error && (
            <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-navy-900 mb-1.5">
                Admin ID (Email)
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-email"
                  required
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter admin email ID"
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500/40"
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-semibold text-navy-900 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="admin-password"
                  required
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500/40"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-lg bg-navy-900 text-white font-bold text-xs uppercase tracking-wider hover:bg-navy-800 transition-colors disabled:opacity-60"
            >
              <ShieldCheck className="w-4 h-4 text-gold-400" />
              {loading ? "Authenticating..." : "Sign In to Admin Panel"}
            </button>
          </form>

          <div className="pt-4 border-t border-stone-100 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-navy-900"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Public Showroom
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
