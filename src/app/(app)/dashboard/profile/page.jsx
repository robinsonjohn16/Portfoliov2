'use client';

import { useState, useEffect } from "react";
import { signOut } from "next-auth/react";
import { AnimatePresence, motion } from "motion/react";
import { Eye, EyeOff, Loader2, Trash2 } from "lucide-react";
import Link from "next/link";
import { LoadingPage } from "@/components/ui/Loading";
import { useDashboard } from "../DashboardContext";
import { api } from "@/lib/api";
import {
  dashBtnPrimary,
  dashBtnSecondary,
  dashInput,
  dashLabel,
} from "@/components/dashboard/ui";

export default function SettingsPage() {
  const { primaryPortfolio, showToast, fetchPortfolios, fetchUserProfile } = useDashboard();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState({
    name: "",
    email: "",
    providers: [],
    hasPassword: false,
  });
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwVisible, setPwVisible] = useState({ current: false, next: false, confirm: false });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwErr, setPwErr] = useState("");

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showDeletePortfolioConfirm, setShowDeletePortfolioConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [requestingPortfolioDelete, setRequestingPortfolioDelete] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const { data } = await api.get("/api/user/me");
        if (data?.user) {
          const u = data.user;
          setUser({
            name: u.name ?? "",
            email: u.email ?? "",
            providers: u.providers ?? [],
            hasPassword: !!u.hasPassword,
          });
          setName(u.name ?? "");
        }
      } catch (_) {}
      setLoading(false);
    }
    load();
  }, []);

  async function handleSaveAccount() {
    const trimmed = name.trim();
    if (!trimmed) {
      showToast?.("Name is required.", "error");
      return;
    }
    setSaving(true);
    try {
      const { data } = await api.patch("/api/user/me", { name: trimmed });
      if (data?.success) {
        setUser((u) => ({ ...u, name: trimmed }));
        fetchUserProfile?.();
        showToast?.("Account updated.", "success");
      } else {
        showToast?.(data?.error || "Save failed.", "error");
      }
    } catch {
      showToast?.("Something went wrong.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdatePassword(e) {
    e.preventDefault();
    setPwErr("");
    if (pw.next !== pw.confirm) {
      setPwErr("Passwords don't match.");
      return;
    }
    if (pw.next.length < 8) {
      setPwErr("Min 8 characters.");
      return;
    }
    setPwSaving(true);
    try {
      const { data } = await api.post("/api/user/me/change-password", {
        currentPassword: pw.current,
        newPassword: pw.next,
      });
      if (data?.success) {
        showToast?.("Password updated.", "success");
        setPw({ current: "", next: "", confirm: "" });
      } else {
        setPwErr(data?.error || "Failed.");
      }
    } catch (err) {
      setPwErr(err.response?.data?.error || "Failed.");
    } finally {
      setPwSaving(false);
    }
  }

  async function handleDeleteAccount() {
    setDeleting(true);
    try {
      const { data } = await api.delete("/api/user/me/delete-account");
      if (data?.success) {
        setShowDeleteConfirm(false);
        await signOut({ callbackUrl: "/" });
      } else {
        showToast?.(data?.error || "Failed.", "error");
      }
    } catch {
      showToast?.("Failed.", "error");
    } finally {
      setDeleting(false);
    }
  }

  async function handleRequestPortfolioDelete() {
    if (!primaryPortfolio?.id) {
      showToast?.("No portfolio to delete.", "error");
      return;
    }
    setRequestingPortfolioDelete(true);
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}/request-delete`, {
        method: "POST",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast?.(data.error || "Could not send confirmation email.", "error");
        return;
      }
      setShowDeletePortfolioConfirm(false);
      showToast?.(data.message || "Check your email to confirm deletion.");
    } catch {
      showToast?.("Could not send confirmation email.", "error");
    } finally {
      setRequestingPortfolioDelete(false);
    }
  }

  if (loading) return <LoadingPage message="Loading settings…" />;

  const authProviders = user.providers?.length
    ? user.providers
    : user.hasPassword
      ? ["credentials"]
      : ["google"];

  return (
    <div className="pb-10 max-w-5xl">
      <div className="flex flex-col gap-5">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
          {/* Account */}
          <div className="builder-card p-[22px_24px] flex flex-col gap-3.5">
            <div className="text-[15px] font-bold text-ink">Account</div>

            <div>
              <label className={dashLabel}>Full name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={dashInput}
                autoComplete="name"
              />
            </div>

            <div>
              <label className={dashLabel}>Email</label>
              <input
                type="email"
                value={user.email}
                readOnly
                className={`${dashInput} opacity-80 cursor-default`}
                autoComplete="email"
              />
            </div>

            <div className="flex flex-wrap gap-2.5 items-center">
              <button
                type="button"
                onClick={handleSaveAccount}
                disabled={saving}
                className="h-11 min-w-[150px] px-5 rounded-[13px] bg-[#2b3163] dark:bg-accent text-white text-[13px] font-bold inline-flex items-center justify-center disabled:opacity-50"
              >
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Save changes"}
              </button>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className={dashBtnSecondary}
              >
                Sign out
              </button>
            </div>

            <div className="pt-1 border-t border-[#eff0f8] dark:border-white/10 mt-1">
              <p className="text-[12px] text-muted mb-2.5">
                Linked sign-in. Portfolio content lives in{" "}
                <Link href="/dashboard/portfolio/profile" className="text-accent font-semibold hover:underline">
                  Profile &amp; skills
                </Link>
                .
              </p>
              <div className="flex flex-col gap-2">
                {authProviders.map((p) => (
                  <div
                    key={p}
                    className="flex items-center justify-between py-2.5 px-3.5 rounded-[14px] bg-[#fafbfe] dark:bg-white/[0.03] border border-[#eceef8] dark:border-white/10"
                  >
                    <span className="text-[13px] font-semibold text-ink capitalize">
                      {p === "google" ? "Google" : "Email & password"}
                    </span>
                    <span className="text-[12px] font-bold text-[#22a37c] bg-[#e6f8f1] dark:bg-emerald-500/15 dark:text-emerald-400 rounded-[10px] px-3.5 h-8 inline-flex items-center">
                      Connected
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Change password */}
          <div className="builder-card p-[22px_24px] flex flex-col gap-3.5">
            <div>
              <div className="text-[15px] font-bold text-ink">Change password</div>
              <p className="text-[12.5px] text-muted mt-1 leading-relaxed">
                {user.hasPassword
                  ? "Update the password you use to sign in with email."
                  : "This account signs in with a linked provider, so there’s no password to change."}
              </p>
            </div>

            {user.hasPassword ? (
              <form onSubmit={handleUpdatePassword} className="flex flex-col gap-3.5">
                {[
                  { key: "current", label: "Current password", autoComplete: "current-password" },
                  { key: "next", label: "New password", autoComplete: "new-password", placeholder: "At least 8 characters" },
                  { key: "confirm", label: "Confirm new password", autoComplete: "new-password" },
                ].map(({ key, label, autoComplete, placeholder }) => (
                  <div key={key}>
                    <label className={dashLabel}>{label}</label>
                    <div className="relative">
                      <input
                        type={pwVisible[key] ? "text" : "password"}
                        value={pw[key]}
                        onChange={(e) => setPw((p) => ({ ...p, [key]: e.target.value }))}
                        autoComplete={autoComplete}
                        placeholder={placeholder || "••••••••"}
                        className={`${dashInput} pr-11`}
                      />
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={() => setPwVisible((p) => ({ ...p, [key]: !p[key] }))}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 inline-flex items-center justify-center rounded-lg text-muted hover:text-ink"
                        aria-label={pwVisible[key] ? "Hide password" : "Show password"}
                      >
                        {pwVisible[key] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                ))}
                {pwErr ? <p className="text-xs text-rose-500">{pwErr}</p> : null}
                <button type="submit" disabled={pwSaving} className={`${dashBtnPrimary} self-start`}>
                  {pwSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                  {pwSaving ? "Saving…" : "Update password"}
                </button>
              </form>
            ) : (
              <div className="rounded-[14px] bg-[#fafbfe] dark:bg-white/[0.03] border border-[#eceef8] dark:border-white/10 px-3.5 py-3 text-[13px] text-muted leading-relaxed">
                You’re signed in with Google. Password changes aren’t available for this account.
              </div>
            )}
          </div>
        </div>

        {/* Danger zone */}
        <div className="rounded-[22px] bg-[rgba(255,240,241,0.85)] dark:bg-rose-500/10 border border-[#f6d9dd] dark:border-rose-500/25 shadow-[0_8px_24px_rgba(43,52,99,0.05)] p-[22px_24px]">
          <div className="text-[15px] font-bold text-[#a83a52] dark:text-rose-300">Danger zone</div>
          <p className="text-[12.5px] text-[#96566a] dark:text-rose-200/70 leading-relaxed mt-1.5">
            Delete portfolio emails you a confirmation link, then frees your subdomain so you can publish a new site. Delete account removes everything.
          </p>
          <div className="flex flex-wrap gap-2.5 mt-3.5">
            <button
              type="button"
              onClick={() => setShowDeletePortfolioConfirm(true)}
              disabled={!primaryPortfolio?.id}
              className="h-10 px-4 rounded-xl bg-white dark:bg-white/10 border border-[#f0cdd3] dark:border-rose-500/30 text-[#a83a52] dark:text-rose-300 text-[12.5px] font-bold disabled:opacity-50"
            >
              Delete portfolio
            </button>
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(true)}
              className="h-10 px-4 rounded-xl bg-[#c4425a] hover:bg-[#b03a50] text-white text-[12.5px] font-bold"
            >
              Delete account
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showDeletePortfolioConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={() => !requestingPortfolioDelete && setShowDeletePortfolioConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.96, y: 8 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="builder-card max-w-sm w-full !p-7 shadow-xl"
            >
              <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-500/10 flex items-center justify-center text-rose-600 dark:text-rose-400 mb-4">
                <Trash2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-ink mb-2">Delete this portfolio?</h3>
              <p className="text-[13px] text-muted leading-relaxed mb-5">
                We&apos;ll email <strong className="text-ink">{user.email}</strong> a confirmation link.
                Nothing is deleted until you click it. After deletion you can create a new portfolio from the builder.
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowDeletePortfolioConfirm(false)}
                  disabled={requestingPortfolioDelete}
                  className={`flex-1 ${dashBtnSecondary}`}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleRequestPortfolioDelete}
                  disabled={requestingPortfolioDelete}
                  className="flex-1 h-10 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition-colors disabled:opacity-60 flex items-center justify-center gap-1.5"
                >
                  {requestingPortfolioDelete ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="w-3.5 h-3.5" />
                  )}
                  {requestingPortfolioDelete ? "Sending…" : "Email me the link"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {showDeleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={() => !deleting && setShowDeleteConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.96, y: 8 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="builder-card max-w-sm w-full !p-7 shadow-xl"
            >
              <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-500/10 flex items-center justify-center text-rose-600 dark:text-rose-400 mb-4">
                <Trash2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-ink mb-2">Delete your account?</h3>
              <p className="text-[13px] text-muted leading-relaxed mb-5">
                This will permanently delete your account, all portfolios, and data. This cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={deleting}
                  className={`flex-1 ${dashBtnSecondary}`}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  disabled={deleting}
                  className="flex-1 h-10 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition-colors disabled:opacity-60 flex items-center justify-center gap-1.5"
                >
                  {deleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                  {deleting ? "Deleting…" : "Delete account"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
