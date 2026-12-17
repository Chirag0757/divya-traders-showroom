"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, KeyRound, Lock, Mail, RefreshCw, ShieldCheck } from "lucide-react";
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
  const [step, setStep] = useState<"password" | "otp">("password");
  const [email, setEmail] = useState("admin@divyatraders.com");
  const [password, setPassword] = useState("");
  const [challengeToken, setChallengeToken] = useState("");
  const [maskedEmail, setMaskedEmail] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  useEffect(() => {
    if (step !== "otp" || secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [step, secondsLeft]);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setInfoMsg(null);
    try {
      const res = await apiFetch<{
        requiresOtp: boolean;
        challengeToken: string;
        expiresInSeconds: number;
        maskedEmail: string;
        message: string;
      }>("/api/admin/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      setChallengeToken(res.challengeToken);
      setMaskedEmail(res.maskedEmail);
      setSecondsLeft(res.expiresInSeconds);
      setInfoMsg(res.message);
      setStep("otp");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const session = await apiFetch<AdminSession>("/api/admin/auth/verify-otp", {
        method: "POST",
        body: JSON.stringify({ challengeToken, otp }),
      });
      onAuthenticated(session);
    } catch (err) {
      setError(err instanceof Error ? err.message : "OTP verification failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{
        challengeToken: string;
        expiresInSeconds: number;
        maskedEmail: string;
        message: string;
      }>("/api/admin/auth/resend-otp", {
        method: "POST",
        body: JSON.stringify({ challengeToken }),
      });
      setChallengeToken(res.challengeToken);
      setSecondsLeft(res.expiresInSeconds);
      setInfoMsg(res.message);
      setOtp("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not resend OTP.");
    } finally {
      setLoading(false);
    }
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="min-h-screen bg-navy-950 flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden">
        <div className="bg-navy-900 px-8 py-6 text-white text-center space-y-3">
          <div className="inline-flex bg-white px-4 py-2 rounded-lg">
            <img src="/images/divya-traders-logo.png" alt="Divya Traders" className="h-9 w-auto" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-400">
              Two-Factor Protected Portal
            </p>
            <h1 className="font-display text-2xl font-semibold mt-0.5">
              Showroom Admin Console
            </h1>
          </div>
        </div>

        <div className="p-8 space-y-5">
          {error && (
            <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}
          {infoMsg && (
            <div className="p-3.5 rounded-lg bg-gold-100 border border-gold-400/40 text-navy-950 text-xs leading-relaxed">
              {infoMsg}
            </div>
          )}

          {step === "password" ? (
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1.5">
                  Admin Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500/40"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    required
                    type="password"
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
                className="w-full py-3 rounded-lg bg-navy-900 text-white font-bold text-xs uppercase tracking-wider hover:bg-navy-800 transition-colors disabled:opacity-60"
              >
                {loading ? "Verifying Credentials..." : "Continue to OTP Verification"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Sent to {maskedEmail}</span>
                <span className="font-mono font-semibold text-navy-900">
                  Expires {mins}:{secs}
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy-900 mb-1.5">
                  6-Digit One-Time Password (OTP)
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    required
                    maxLength={6}
                    minLength={6}
                    pattern="[0-9]{6}"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                    placeholder="000000"
                    className="w-full pl-10 pr-4 py-3 text-center font-mono text-xl tracking-[0.4em] border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold-500/50"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-lg bg-gold-500 text-navy-950 font-bold text-xs uppercase tracking-wider hover:bg-gold-400 transition-colors disabled:opacity-60"
              >
                <ShieldCheck className="w-4 h-4" />
                {loading ? "Verifying OTP..." : "Verify & Enter Console"}
              </button>

              <div className="flex items-center justify-between pt-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setStep("password");
                    setOtp("");
                    setError(null);
                  }}
                  className="text-slate-500 hover:text-navy-900"
                >
                  ← Change Account
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleResendOtp}
                  className="inline-flex items-center gap-1 font-semibold text-navy-900 hover:text-gold-600"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Resend OTP
                </button>
              </div>
            </form>
          )}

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
