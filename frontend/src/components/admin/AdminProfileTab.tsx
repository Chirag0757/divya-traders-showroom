"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Eye, EyeOff, KeyRound, Mail, Save, UserCog } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { AdminSession } from "./AdminLoginGate";

interface AdminProfileTabProps {
  session: AdminSession;
  onSessionUpdated: (nextSession: AdminSession) => void;
}

export function AdminProfileTab({ session, onSessionUpdated }: AdminProfileTabProps) {
  const [fullName, setFullName] = useState(session.fullName || "");
  const [email, setEmail] = useState(session.email || "");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [pwdSaving, setPwdSaving] = useState(false);
  const [pwdMsg, setPwdMsg] = useState<string | null>(null);
  const [pwdErr, setPwdErr] = useState<string | null>(null);

  useEffect(() => {
    setFullName(session.fullName || "");
    setEmail(session.email || "");
  }, [session.fullName, session.email]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    setProfileErr(null);
    if (!fullName.trim() || !email.trim()) {
      setProfileErr("Full name and email address are required.");
      return;
    }

    setProfileSaving(true);
    try {
      const updated = await apiFetch<AdminSession>("/api/admin/auth/profile", {
        method: "PUT",
        headers: { Authorization: `Bearer ${session.token}` },
        body: JSON.stringify({ fullName: fullName.trim(), email: email.trim() }),
      });
      onSessionUpdated(updated);
      setProfileMsg("Admin profile updated successfully.");
    } catch (err) {
      setProfileErr(err instanceof Error ? err.message : "Failed to update admin profile.");
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg(null);
    setPwdErr(null);

    if (newPassword.length < 8) {
      setPwdErr("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdErr("New password and confirmation do not match.");
      return;
    }

    setPwdSaving(true);
    try {
      await apiFetch("/api/admin/auth/change-password", {
        method: "POST",
        headers: { Authorization: `Bearer ${session.token}` },
        body: JSON.stringify({ newPassword, confirmPassword }),
      });
      setNewPassword("");
      setConfirmPassword("");
      setPwdMsg("Password changed successfully. Use your new password on your next sign-in.");
    } catch (err) {
      setPwdErr(err instanceof Error ? err.message : "Failed to change password.");
    } finally {
      setPwdSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="light-hero-band rounded-2xl border border-stone-200 p-6 sm:p-7">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-gold-600">
          <UserCog className="w-3.5 h-3.5" />
          Account Management
        </span>
        <h2 className="font-display text-3xl font-semibold text-navy-950 mt-1">
          Admin Profile &amp; Password
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 mt-1">
          Update your admin name, login email ID, or set a new password directly without entering your previous password.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile Card */}
        <form
          onSubmit={handleSaveProfile}
          className="bg-white rounded-2xl border border-stone-200 shadow-xs p-6 sm:p-7 space-y-5"
        >
          <div className="flex items-center gap-3 pb-4 border-b border-stone-100">
            <div className="w-10 h-10 rounded-xl bg-gold-100 border border-gold-400/30 flex items-center justify-center text-gold-600">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-2xl font-semibold text-navy-950">Admin Profile</h3>
              <p className="text-xs text-slate-500">Role: {session.role}</p>
            </div>
          </div>

          {profileErr && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              {profileErr}
            </div>
          )}
          {profileMsg && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{profileMsg}</span>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="admin-prof-name" className="block text-xs font-semibold text-navy-900 mb-1.5">
                Full Name *
              </label>
              <input
                id="admin-prof-name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gold-500/30 focus:border-gold-500"
              />
            </div>

            <div>
              <label htmlFor="admin-prof-email" className="block text-xs font-semibold text-navy-900 mb-1.5">
                Admin Email ID *
              </label>
              <input
                id="admin-prof-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gold-500/30 focus:border-gold-500"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Used for signing in and receiving Forgot Password verification codes.
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={profileSaving}
            className="btn-showroom btn-showroom-gold inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gold-500 text-navy-950 text-xs font-bold uppercase tracking-wider hover:bg-gold-400 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {profileSaving ? "Saving Profile..." : "Update Profile"}
          </button>
        </form>

        {/* Change Password Card (NO previous password required) */}
        <form
          onSubmit={handleChangePassword}
          className="bg-white rounded-2xl border border-stone-200 shadow-xs p-6 sm:p-7 space-y-5"
        >
          <div className="flex items-center gap-3 pb-4 border-b border-stone-100">
            <div className="w-10 h-10 rounded-xl bg-stone-100 border border-stone-200 flex items-center justify-center text-navy-900">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-2xl font-semibold text-navy-950">Change Password</h3>
              <p className="text-xs text-slate-500">Previous password is not required</p>
            </div>
          </div>

          {pwdErr && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              {pwdErr}
            </div>
          )}
          {pwdMsg && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{pwdMsg}</span>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="admin-new-pwd" className="block text-xs font-semibold text-navy-900 mb-1.5">
                New Password *
              </label>
              <div className="relative">
                <input
                  id="admin-new-pwd"
                  type={showNewPwd ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full px-3.5 pr-10 py-2.5 text-sm border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gold-500/30 focus:border-gold-500"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPwd((v) => !v)}
                  title={showNewPwd ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-navy-900"
                >
                  {showNewPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="admin-confirm-pwd" className="block text-xs font-semibold text-navy-900 mb-1.5">
                Confirm New Password *
              </label>
              <div className="relative">
                <input
                  id="admin-confirm-pwd"
                  type={showConfirmPwd ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full px-3.5 pr-10 py-2.5 text-sm border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-gold-500/30 focus:border-gold-500"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPwd((v) => !v)}
                  title={showConfirmPwd ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-navy-900"
                >
                  {showConfirmPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={pwdSaving}
            className="btn-showroom btn-showroom-gold inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gold-500 text-navy-950 text-xs font-bold uppercase tracking-wider hover:bg-gold-400 disabled:opacity-50"
          >
            <KeyRound className="w-4 h-4" />
            {pwdSaving ? "Updating Password..." : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
}
