"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, KeyRound, Lock, Mail, ShieldCheck } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useBranding } from "@/components/BrandingContext";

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

type GateMode = "login" | "forgot" | "reset" | "direct-reset";
type RecoveryMode = "direct-local" | "otp";

export function AdminLoginGate({ onAuthenticated }: AdminLoginGateProps) {
  const { logoUrl, companyName } = useBranding();
  const [mode, setMode] = useState<GateMode>("login");
  const [recoveryMode, setRecoveryMode] = useState<RecoveryMode>("otp");
  const [checkingMode, setCheckingMode] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [noticeTone, setNoticeTone] = useState<"success" | "warning">("success");

  const switchMode = async (next: GateMode) => {
    setMode(next);
    setError(null);
    setNotice(null);
    setNoticeTone("success");
    if (next === "forgot") {
      setResetToken("");
      setNewPassword("");
      setConfirmPassword("");
      setCheckingMode(true);
      try {
        const cap = await apiFetch<{ mode?: RecoveryMode }>("/api/admin/auth/recovery-mode");
        setRecoveryMode(cap?.mode === "direct-local" ? "direct-local" : "otp");
      } catch {
        setRecoveryMode("otp");
      } finally {
        setCheckingMode(false);
      }
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setNotice(null);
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

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setNotice(null);
    setNoticeTone("success");
    try {
      if (recoveryMode === "direct-local") {
        const res = await apiFetch<{
          email?: string;
          resetToken?: string;
          message?: string;
        }>("/api/admin/auth/verify-reset-email", {
          method: "POST",
          body: JSON.stringify({ email: email.trim() }),
        });
        if (!res?.resetToken) {
          throw new Error("Unable to verify email for password reset.");
        }
        if (res.email) setEmail(res.email);
        setResetToken(res.resetToken);
        setMode("direct-reset");
        setNotice(res.message || "Email verified. Enter your new password below.");
        return;
      }

      const res = await apiFetch<{ message?: string; smtpConfigured?: boolean }>(
        "/api/admin/auth/forgot-password",
        {
          method: "POST",
          body: JSON.stringify({ email: email.trim() }),
        }
      );
      setMode("reset");
      setNoticeTone(res?.smtpConfigured === false ? "warning" : "success");
      setNotice(
        res?.message ||
          "If an active admin account matches that email, a 6-digit password reset code has been sent."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : recoveryMode === "direct-local"
          ? "Invalid email address."
          : "Unable to send reset code."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDirectResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await apiFetch<{ message?: string }>("/api/admin/auth/direct-reset-password", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim(),
          resetToken,
          newPassword,
          confirmPassword,
        }),
      });
      setPassword("");
      setResetToken("");
      setNewPassword("");
      setConfirmPassword("");
      setMode("login");
      setNoticeTone("success");
      setNotice(
        res?.message || "Password reset successfully. You can now sign in with your new password."
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to reset password.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await apiFetch<{ message?: string }>("/api/admin/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim(),
          otp: otp.trim(),
          newPassword,
          confirmPassword,
        }),
      });
      setPassword("");
      setOtp("");
      setNewPassword("");
      setConfirmPassword("");
      setMode("login");
      setNotice(
        res?.message || "Password reset successfully. You can now sign in with your new password."
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid or expired reset code.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f2ec] flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-stone-200 overflow-hidden">
        <div className="bg-gradient-to-br from-[#fbf9f5] to-[#f1eae0] border-b border-stone-200 px-8 py-6 text-navy-950 text-center space-y-3">
          <div className="inline-flex bg-white px-4 py-2 rounded-lg border border-stone-200 shadow-2xs">
            {logoUrl ? (
              <img src={logoUrl} alt={companyName} className="h-9 w-auto" />
            ) : (
              <span className="font-display text-base font-bold text-navy-950">{companyName}</span>
            )}
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-600">
              {mode === "login"
                ? "Restricted Access Portal"
                : mode === "forgot"
                ? "Account Recovery"
                : "Set New Password"}
            </p>
            <h1 className="font-display text-2xl font-semibold mt-0.5">
              {mode === "login"
                ? "Showroom Admin Login"
                : mode === "forgot"
                ? "Forgot Admin Password"
                : mode === "direct-reset"
                ? "Create New Password"
                : "Verify Code & Reset Password"}
            </h1>
          </div>
        </div>

        <div className="p-8 space-y-5">
          {error && (
            <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}
          {notice && (
            <div
              className={`p-3.5 rounded-lg border text-sm flex items-start gap-2 ${
                noticeTone === "warning"
                  ? "bg-amber-50 border-amber-300 text-amber-900"
                  : "bg-emerald-50 border-emerald-200 text-emerald-800"
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{notice}</span>
            </div>
          )}

          {mode === "login" && (
            <form onSubmit={handleLogin} className="space-y-4">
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
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gold-500/30 focus:border-gold-500"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="admin-password" className="block text-xs font-semibold text-navy-900">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => switchMode("forgot")}
                    className="text-xs font-semibold text-gold-600 hover:text-navy-950 transition-colors"
                  >
                    Forgot password?
                  </button>
                </div>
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
                    className="w-full pl-10 pr-4 py-2.5 text-sm border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gold-500/30 focus:border-gold-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-showroom btn-showroom-gold w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-gold-500 text-navy-950 font-bold text-xs uppercase tracking-wider hover:bg-gold-400 transition-colors disabled:opacity-60"
              >
                <ShieldCheck className="w-4 h-4" />
                {loading ? "Authenticating..." : "Sign In to Admin Panel"}
              </button>
            </form>
          )}

          {mode === "forgot" && (
            <form onSubmit={handleForgotPassword} className="space-y-4">
              {checkingMode ? (
                <p className="text-xs text-slate-500 text-center py-2">
                  Checking recovery options...
                </p>
              ) : (
                <>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {recoveryMode === "direct-local"
                      ? "Enter your registered admin email ID to verify your account and set a new password."
                      : "Enter your registered admin email ID. We will send a 6-digit password reset code valid for 10 minutes."}
                  </p>
                  {recoveryMode === "direct-local" && (
                    <div className="px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
                      Local development mode: email verification code is skipped while SMTP is not configured. In production (or once SMTP is set), a 6-digit email code is required.
                    </div>
                  )}
                  <div>
                    <label htmlFor="forgot-email" className="block text-xs font-semibold text-navy-900 mb-1.5">
                      Admin Email ID
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="forgot-email"
                        required
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter registered admin email"
                        className="w-full pl-10 pr-4 py-2.5 text-sm border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gold-500/30 focus:border-gold-500"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-showroom btn-showroom-gold w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-gold-500 text-navy-950 font-bold text-xs uppercase tracking-wider hover:bg-gold-400 transition-colors disabled:opacity-60"
                  >
                    <Mail className="w-4 h-4" />
                    {loading
                      ? recoveryMode === "direct-local"
                        ? "Verifying Email..."
                        : "Sending Code..."
                      : recoveryMode === "direct-local"
                      ? "Verify Email"
                      : "Send Reset Code"}
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => switchMode("login")}
                className="w-full text-center text-xs font-semibold text-slate-600 hover:text-navy-950"
              >
                ← Back to Sign In
              </button>
            </form>
          )}

          {mode === "direct-reset" && (
            <form onSubmit={handleDirectResetPassword} className="space-y-4">
              <div>
                <label htmlFor="direct-reset-email" className="block text-xs font-semibold text-navy-900 mb-1">
                  Verified Admin Email ID
                </label>
                <input
                  id="direct-reset-email"
                  disabled
                  type="email"
                  value={email}
                  className="w-full px-3.5 py-2.5 text-sm border border-stone-200 bg-stone-50 text-slate-600 rounded-xl cursor-not-allowed"
                />
              </div>

              <div>
                <label htmlFor="direct-reset-new-pwd" className="block text-xs font-semibold text-navy-900 mb-1">
                  New Password
                </label>
                <input
                  id="direct-reset-new-pwd"
                  required
                  type="password"
                  minLength={8}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gold-500/30 focus:border-gold-500"
                />
              </div>

              <div>
                <label htmlFor="direct-reset-confirm-pwd" className="block text-xs font-semibold text-navy-900 mb-1">
                  Confirm New Password
                </label>
                <input
                  id="direct-reset-confirm-pwd"
                  required
                  type="password"
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gold-500/30 focus:border-gold-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-showroom btn-showroom-gold w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-gold-500 text-navy-950 font-bold text-xs uppercase tracking-wider hover:bg-gold-400 transition-colors disabled:opacity-60"
              >
                <KeyRound className="w-4 h-4" />
                {loading ? "Resetting Password..." : "Reset Password"}
              </button>

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => switchMode("forgot")}
                  className="font-semibold text-gold-600 hover:text-navy-950"
                >
                  Change email
                </button>
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className="font-semibold text-slate-600 hover:text-navy-950"
                >
                  Back to Sign In
                </button>
              </div>
            </form>
          )}

          {mode === "reset" && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label htmlFor="reset-email" className="block text-xs font-semibold text-navy-900 mb-1">
                  Admin Email ID
                </label>
                <input
                  id="reset-email"
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gold-500/30 focus:border-gold-500"
                />
              </div>

              <div>
                <label htmlFor="reset-otp" className="block text-xs font-semibold text-navy-900 mb-1">
                  6-Digit Reset Code
                </label>
                <input
                  id="reset-otp"
                  required
                  inputMode="numeric"
                  maxLength={6}
                  minLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="Enter 6-digit code"
                  className="w-full px-3.5 py-2.5 text-sm font-mono tracking-[0.25em] border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gold-500/30 focus:border-gold-500"
                />
              </div>

              <div>
                <label htmlFor="reset-new-pwd" className="block text-xs font-semibold text-navy-900 mb-1">
                  New Password
                </label>
                <input
                  id="reset-new-pwd"
                  required
                  type="password"
                  minLength={8}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gold-500/30 focus:border-gold-500"
                />
              </div>

              <div>
                <label htmlFor="reset-confirm-pwd" className="block text-xs font-semibold text-navy-900 mb-1">
                  Confirm New Password
                </label>
                <input
                  id="reset-confirm-pwd"
                  required
                  type="password"
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gold-500/30 focus:border-gold-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-showroom btn-showroom-gold w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-gold-500 text-navy-950 font-bold text-xs uppercase tracking-wider hover:bg-gold-400 transition-colors disabled:opacity-60"
              >
                <KeyRound className="w-4 h-4" />
                {loading ? "Resetting Password..." : "Reset Password"}
              </button>

              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => switchMode("forgot")}
                  className="font-semibold text-gold-600 hover:text-navy-950"
                >
                  Resend code
                </button>
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className="font-semibold text-slate-600 hover:text-navy-950"
                >
                  Back to Sign In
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
