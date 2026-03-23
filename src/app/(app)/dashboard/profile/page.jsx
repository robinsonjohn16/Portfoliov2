'use client';

import { useState, useEffect, useRef } from "react";
import { signOut } from "next-auth/react";
import { motion, AnimatePresence } from "motion/react";
import {
  User,
  Mail,
  Phone,
  Camera,
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ImagePlus,
  ChevronDown,
  Lock,
  KeyRound,
  Shield,
  Trash2,
  LogOut,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { LoadingPage } from "@/components/ui/Loading";
import { useDashboard } from "../DashboardContext";
import { COUNTRY_DIAL_CODES, getFlagEmoji } from "@/lib/country-codes";
import { api } from "@/lib/api";

const ALLOWED_IMAGE_TYPES = "image/jpeg,image/png,image/webp,image/gif";
const MAX_IMAGE_SIZE_MB = 5;

const INPUT_CLASS =
  "w-full h-11 px-4 rounded-xl border border-border bg-surface text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent text-sm transition-colors";
const LABEL_CLASS = "block text-sm font-medium text-ink transition-colors";

export default function ProfilePage() {
  const { showToast } = useDashboard();
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    image: "",
    phonecode: "+1",
    phone: "",
    providers: [],
    hasPassword: false,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [passwordForm, setPasswordForm] = useState({ current: "", new: "", confirm: "" });
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState({ text: "", type: "" });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    async function fetchProfile() {
      try {
        const { data } = await api.get("/api/user/me");
        if (data?.user) {
          const validDial =
            data.user.phonecode && COUNTRY_DIAL_CODES.some((c) => c.dial === data.user.phonecode)
              ? data.user.phonecode
              : "+1";
          setProfile({
            name: data.user.name ?? "",
            email: data.user.email ?? "",
            image: data.user.image ?? "",
            phonecode: validDial,
            phone: data.user.phone ?? "",
            providers: data.user.providers ?? [],
            hasPassword: !!data.user.hasPassword,
          });
        }
      } catch (_) {}
      setLoading(false);
    }
    fetchProfile();
  }, []);

  const isGoogleConnected = profile.providers?.includes("google");

  async function handleAvatarUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.split(",").includes(file.type)) {
      showToast?.("Use JPEG, PNG, WebP, or GIF.", "error");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
      showToast?.(`Image must be under ${MAX_IMAGE_SIZE_MB}MB.`, "error");
      return;
    }
    setUploading(true);
    setMessage({ text: "", type: "" });
    try {
      const formData = new FormData();
      formData.append("file", file);
      const { data } = await api.post("/api/user/me/upload-avatar", formData);
      if (data?.url) {
        setProfile((p) => ({ ...p, image: data.url }));
        setMessage({ text: "Photo updated.", type: "success" });
        showToast?.("Profile photo updated.", "success");
      } else {
        setMessage({ text: data?.error || "Upload failed.", type: "error" });
      }
    } catch (err) {
      setMessage({ text: err.response?.data?.error || "Upload failed.", type: "error" });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setMessage({ text: "", type: "" });
    try {
      const { data } = await api.patch("/api/user/me", {
        name: profile.name.trim(),
        phonecode: profile.phonecode?.trim() || null,
        phone: profile.phone.trim() || null,
        image: profile.image || null,
      });
      if (data?.success) {
        setMessage({ text: "Profile saved successfully.", type: "success" });
        showToast?.("Profile updated.", "success");
      } else {
        setMessage({ text: data?.error || "Save failed.", type: "error" });
      }
    } catch (err) {
      setMessage({ text: err.response?.data?.error || "Something went wrong.", type: "error" });
    } finally {
      setSaving(false);
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setPasswordMessage({ text: "", type: "" });
    if (passwordForm.new !== passwordForm.confirm) {
      setPasswordMessage({ text: "New passwords do not match.", type: "error" });
      return;
    }
    if (passwordForm.new.length < 8) {
      setPasswordMessage({ text: "New password must be at least 8 characters.", type: "error" });
      return;
    }
    setChangingPassword(true);
    try {
      const { data } = await api.post("/api/user/me/change-password", {
        currentPassword: passwordForm.current,
        newPassword: passwordForm.new,
      });
      if (data?.success) {
        setPasswordMessage({ text: "Password updated successfully.", type: "success" });
        setPasswordForm({ current: "", new: "", confirm: "" });
        showToast?.("Password changed.", "success");
      } else {
        setPasswordMessage({ text: data?.error || "Failed to change password.", type: "error" });
      }
    } catch (err) {
      setPasswordMessage({
        text: err.response?.data?.error || "Failed to change password.",
        type: "error",
      });
    } finally {
      setChangingPassword(false);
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
        showToast?.(data?.error || "Failed to delete account.", "error");
      }
    } catch (err) {
      showToast?.(err.response?.data?.error || "Failed to delete account.", "error");
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return <LoadingPage message="Loading profile…" />;
  }

  const nameParts = (profile.name || "").trim().split(" ");
  const firstName = nameParts[0] ?? "";
  const lastName = nameParts.slice(1).join(" ") ?? "";
  const initial = (firstName || profile.name || "U").charAt(0).toUpperCase();

  const providerLabels = { google: "Google", credentials: "Email & password" };

  return (
    <div className="p-10 mx-auto">
      <div className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight text-ink">Profile</h1>
        <p className="mt-1 text-muted">Manage your account, security, and how others see you.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-10">
        {/* Left column: photo + personal info */}
        <div className="lg:col-span-2 space-y-8">
      <form onSubmit={handleSave} className="space-y-8">
        {/* Profile photo */}
        <section className="rounded-2xl border border-border bg-surface shadow-sm overflow-hidden transition-colors">
          <div className="p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-8">
            <label className="relative shrink-0 cursor-pointer group/avatar focus-within:ring-2 focus-within:ring-accent focus-within:ring-offset-2 rounded-2xl">
              <input
                ref={fileInputRef}
                type="file"
                accept={ALLOWED_IMAGE_TYPES}
                className="sr-only"
                onChange={handleAvatarUpload}
                disabled={uploading}
              />
              <div className="w-32 h-32 rounded-2xl bg-subtle flex items-center justify-center overflow-hidden border-2 border-border transition-all group-hover/avatar:border-accent">
                {profile.image ? (
                  <img src={profile.image} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-4xl font-semibold text-muted">{initial}</span>
                )}
                <div className="absolute inset-0 bg-black/50 dark:bg-black/60 opacity-0 group-hover/avatar:opacity-100 transition-opacity rounded-2xl flex items-center justify-center">
                  {uploading ? (
                    <Loader2 className="w-10 h-10 text-white animate-spin" />
                  ) : (
                    <div className="flex flex-col items-center gap-1">
                      <Camera className="w-8 h-8 text-white" />
                      <span className="text-xs font-medium text-white">Change</span>
                    </div>
                  )}
                </div>
              </div>
            </label>
            <div className="flex-1 min-w-0 text-center sm:text-left">
              <h2 className="text-lg font-semibold text-ink">Profile photo</h2>
              <p className="mt-1 text-sm text-muted">
                JPG, PNG, WebP or GIF, max {MAX_IMAGE_SIZE_MB}MB.
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline disabled:opacity-50 transition-colors"
              >
                <ImagePlus className="w-4 h-4" /> {uploading ? "Uploading…" : "Choose photo"}
              </button>
            </div>
          </div>
        </section>

        {/* Personal information */}
        <section className="rounded-2xl border border-border bg-surface shadow-sm overflow-hidden transition-colors">
          <div className="px-6 py-4 sm:px-8 sm:py-5 border-b border-border bg-subtle/50">
            <h2 className="text-lg font-semibold text-ink flex items-center gap-2">
              <User className="w-5 h-5 text-muted" /> Personal information
            </h2>
            <p className="mt-0.5 text-sm text-muted">Your name and contact details.</p>
          </div>
          <div className="p-6 sm:p-8 space-y-6">
            <div className="grid sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className={LABEL_CLASS}>First name</label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, name: `${e.target.value} ${lastName}`.trim() }))
                  }
                  className={INPUT_CLASS}
                  placeholder="First name"
                />
              </div>
              <div className="space-y-2">
                <label className={LABEL_CLASS}>Last name</label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, name: `${firstName} ${e.target.value}`.trim() }))
                  }
                  className={INPUT_CLASS}
                  placeholder="Last name"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className={LABEL_CLASS}>Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
                <input
                  type="email"
                  value={profile.email}
                  readOnly
                  className="w-full h-11 pl-11 pr-4 rounded-xl border border-border bg-subtle/50 text-muted text-sm cursor-not-allowed"
                />
                {isGoogleConnected && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-xs font-medium">
                    Google
                  </span>
                )}
              </div>
              {isGoogleConnected && (
                <p className="text-xs text-muted">Email is managed by your Google account.</p>
              )}
            </div>
            <div className="space-y-2">
              <label className={LABEL_CLASS}>Phone</label>
              <div className="flex gap-2">
                <div className="relative flex-shrink-0">
                  <select
                    value={profile.phonecode}
                    onChange={(e) => setProfile((p) => ({ ...p, phonecode: e.target.value }))}
                    className="h-11 pl-4 pr-10 rounded-xl border border-border bg-surface text-ink text-sm font-medium focus:outline-none focus:ring-2 focus:ring-accent appearance-none cursor-pointer min-w-[7rem] transition-colors"
                  >
                    {COUNTRY_DIAL_CODES.map(({ code, dial, name }, i) => (
                      <option key={`${dial}-${code}-${i}`} value={dial}>
                        {getFlagEmoji(code)} {dial} · {name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
                </div>
                <input
                  type="tel"
                  value={profile.phone}
                  onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="555 000 0000"
                  className={`flex-1 ${INPUT_CLASS}`}
                />
              </div>
              {profile.phone && (
                <p className="text-xs text-muted">
                  {getFlagEmoji(
                    COUNTRY_DIAL_CODES.find((c) => c.dial === profile.phonecode)?.code || "US"
                  )}{" "}
                  {profile.phonecode} {profile.phone.replace(/\s/g, "")}
                </p>
              )}
            </div>
          </div>
        </section>

        {message.text && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex items-center gap-3 px-5 py-4 rounded-xl text-sm font-medium ${
              message.type === "success"
                ? "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50"
                : "bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-800/50"
            }`}
          >
            {message.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 shrink-0" />
            )}
            {message.text}
          </motion.div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
          <p className="text-sm text-muted">Changes are saved to your account.</p>
          <Button
            type="submit"
            disabled={saving}
            className="h-12 px-8 rounded-xl font-semibold bg-accent hover:bg-accent-hover text-white dark:text-white border-0 shadow-sm disabled:opacity-60 transition-all"
          >
            {saving ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" /> Saving…
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Save className="w-5 h-5" /> Save profile
              </span>
            )}
          </Button>
        </div>
      </form>
        </div>

        {/* Right column: Security, Connected accounts, Danger zone, Sign out */}
        <div className="lg:col-span-1 space-y-8">
      {/* Security – Change password */}
      <section className="rounded-2xl border border-border bg-surface shadow-sm overflow-hidden transition-colors">
        <div className="px-6 py-4 sm:px-8 sm:py-5 border-b border-border bg-subtle/50">
          <h2 className="text-lg font-semibold text-ink flex items-center gap-2">
            <Lock className="w-5 h-5 text-muted" /> Security
          </h2>
          <p className="mt-0.5 text-sm text-muted">
            {profile.hasPassword
              ? "Change your password or manage sign-in."
              : "How you sign in to your account."}
          </p>
        </div>
        <div className="p-6 sm:p-8">
          {profile.hasPassword ? (
            <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
              <div className="space-y-2">
                <label className={LABEL_CLASS}>Current password</label>
                <input
                  type="password"
                  value={passwordForm.current}
                  onChange={(e) =>
                    setPasswordForm((p) => ({ ...p, current: e.target.value }))
                  }
                  className={INPUT_CLASS}
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
              </div>
              <div className="space-y-2">
                <label className={LABEL_CLASS}>New password</label>
                <input
                  type="password"
                  value={passwordForm.new}
                  onChange={(e) => setPasswordForm((p) => ({ ...p, new: e.target.value }))}
                  className={INPUT_CLASS}
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
                />
              </div>
              <div className="space-y-2">
                <label className={LABEL_CLASS}>Confirm new password</label>
                <input
                  type="password"
                  value={passwordForm.confirm}
                  onChange={(e) =>
                    setPasswordForm((p) => ({ ...p, confirm: e.target.value }))
                  }
                  className={INPUT_CLASS}
                  placeholder="••••••••"
                  autoComplete="new-password"
                />
              </div>
              {passwordMessage.text && (
                <p
                  className={`text-sm ${
                    passwordMessage.type === "success" ? "text-emerald-600" : "text-red-600"
                  }`}
                >
                  {passwordMessage.text}
                </p>
              )}
              <Button
                type="submit"
                disabled={changingPassword}
                className="h-11 px-5 rounded-xl font-semibold bg-accent hover:bg-accent-hover text-white dark:text-white border-0"
              >
                {changingPassword ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <KeyRound className="w-4 h-4 mr-2" /> Change password
                  </>
                )}
              </Button>
            </form>
          ) : (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-subtle/50 border border-border">
              <Shield className="w-5 h-5 text-muted shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-ink">
                  {isGoogleConnected
                    ? "You sign in with Google. Your email and profile are managed by your Google account."
                    : "You don’t have a password set. Sign in is managed by your connected account."}
                </p>
                {isGoogleConnected && (
                  <p className="text-xs text-muted mt-1">
                    To use a password, you’d need to add email/password sign-in to this app.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Connected accounts */}
      <section className="rounded-2xl border border-border bg-surface shadow-sm overflow-hidden transition-colors">
        <div className="px-6 py-4 sm:px-8 sm:py-5 border-b border-border bg-subtle/50">
          <h2 className="text-lg font-semibold text-ink">Connected accounts</h2>
          <p className="mt-0.5 text-sm text-muted">Ways you can sign in.</p>
        </div>
        <div className="p-6 sm:p-8">
          <ul className="space-y-3">
            {(profile.providers?.length
              ? profile.providers
              : profile.hasPassword
                ? ["credentials"]
                : ["google"]
            ).map((provider) => (
              <li
                key={provider}
                className="flex items-center justify-between py-3 px-4 rounded-xl bg-subtle/50 border border-border"
              >
                <span className="font-medium text-ink capitalize">
                  {providerLabels[provider] || provider}
                </span>
                <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 px-2.5 py-1 rounded-full">
                  Connected
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Danger zone */}
      <section className="rounded-2xl border border-red-200 dark:border-red-900/50 bg-red-50/30 dark:bg-red-950/20 overflow-hidden transition-colors">
        <div className="px-6 py-4 sm:px-8 sm:py-5 border-b border-red-200/50 dark:border-red-900/30">
          <h2 className="text-lg font-semibold text-red-700 dark:text-red-400 flex items-center gap-2">
            <Trash2 className="w-5 h-5" /> Danger zone
          </h2>
          <p className="mt-0.5 text-sm text-red-600/80 dark:text-red-400/80">
            Permanently delete your account and all data. This cannot be undone.
          </p>
        </div>
        <div className="p-6 sm:p-8">
          <p className="text-sm text-ink mb-4">
            Deleting your account will remove your profile, all portfolios, domains, and analytics
            data. You will be signed out.
          </p>
          <Button
            variant="outline"
            className="h-11 px-5 rounded-xl border-red-300 dark:border-red-800 text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 font-semibold bg-transparent"
            onClick={() => setShowDeleteConfirm(true)}
          >
            <Trash2 className="w-4 h-4 mr-2" /> Delete account
          </Button>
        </div>
      </section>

      {/* Sign out */}
      <div className="pt-6 border-t border-border">
        <Button
          variant="outline"
          className="rounded-xl border-border bg-surface text-ink hover:bg-subtle hover:text-ink font-medium transition-colors"
          onClick={() => signOut({ callbackUrl: "/" })}
        >
          <LogOut className="w-4 h-4 mr-2" /> Sign out
        </Button>
      </div>
        </div>
      </div>

      {/* Delete account modal */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 dark:bg-ink/40 backdrop-blur-sm p-4"
            onClick={() => !deleting && setShowDeleteConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0, y: 8 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 8 }}
              className="bg-surface rounded-2xl p-8 max-w-md w-full shadow-xl border border-border"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-14 h-14 rounded-2xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center text-red-600 dark:text-red-400 mb-5">
                <Trash2 className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-ink mb-2">Delete your account?</h3>
              <p className="text-muted text-sm leading-relaxed mb-6">
                This will permanently delete your account, all portfolios, and data. You will be
                signed out. This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1 h-11 rounded-xl border-border bg-surface text-ink hover:bg-subtle font-semibold transition-colors"
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={deleting}
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1 h-11 rounded-xl bg-red-600 hover:bg-red-700 text-white dark:text-white border-0 font-semibold"
                  onClick={handleDeleteAccount}
                  disabled={deleting}
                >
                  {deleting ? (
                    <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                  ) : (
                    "Delete account"
                  )}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
