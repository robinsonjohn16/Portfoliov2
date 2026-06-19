'use client';

import { useState, useEffect, useRef, useCallback } from "react";
import { signOut } from "next-auth/react";
import { motion, AnimatePresence } from "motion/react";
import {
  Camera, CheckCircle2, Loader2, MapPin, Globe, Mail, Phone,
  Clock, Briefcase, Edit3, ExternalLink, Trash2, LogOut, KeyRound,
  Lock, Shield, ChevronDown, Save, ArrowUpRight, Eye, FolderOpen,
  Users, MessageSquare, Star, X, AlertCircle, ImagePlus, Languages,
  Github, Twitter, Linkedin, Instagram, Youtube, Link2,
} from "lucide-react";
import { LoadingPage } from "@/components/ui/Loading";
import { useDashboard } from "../DashboardContext";
import { COUNTRY_DIAL_CODES, getFlagEmoji } from "@/lib/country-codes";
import { api } from "@/lib/api";
import { getPortfolioSubdomainUrl } from "@/lib/portfolio-url";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

const ALLOWED_IMAGE_TYPES = "image/jpeg,image/png,image/webp,image/gif";
const MAX_IMAGE_SIZE_MB = 5;

// ─── Circular progress ring ───────────────────────────────────────────────────
function CircularProgress({ pct, size = 80, stroke = 7 }) {
  const r = (size - stroke) / 2;
  const circ = r * 2 * Math.PI;
  const offset = circ - (pct / 100) * circ;
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth={stroke} className="text-slate-100 dark:text-white/[0.07]" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth={stroke} strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round" className="text-violet-600 transition-all duration-700" />
      </svg>
      <span className="absolute text-[15px] font-bold text-slate-900 dark:text-white tabular-nums">{pct}%</span>
    </div>
  );
}

// ─── Stat tile ────────────────────────────────────────────────────────────────
function StatTile({ icon: Icon, bg, color, label, value, change }) {
  return (
    <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-100 dark:border-white/[0.05]">
      <div className={`w-8 h-8 rounded-lg ${bg} ${color} flex items-center justify-center shrink-0`}>
        <Icon className="w-[15px] h-[15px]" />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-none mb-1">{label}</p>
        <p className="text-[17px] font-bold text-slate-900 dark:text-white tabular-nums leading-none">{value}</p>
        {change && (
          <span className="flex items-center gap-0.5 mt-1 text-[11px] font-semibold text-emerald-500">
            <ArrowUpRight className="w-3 h-3 stroke-[3]" />{change}
          </span>
        )}
      </div>
    </div>
  );
}

// ─── Social icon map ──────────────────────────────────────────────────────────
const SOCIAL_MAP = {
  github:    { Icon: Github,    color: "text-slate-700 dark:text-slate-300", bg: "hover:bg-slate-100 dark:hover:bg-white/[0.07]" },
  linkedin:  { Icon: Linkedin,  color: "text-blue-600 dark:text-blue-400",   bg: "hover:bg-blue-50 dark:hover:bg-blue-500/10" },
  twitter:   { Icon: Twitter,   color: "text-sky-500",                        bg: "hover:bg-sky-50 dark:hover:bg-sky-500/10" },
  instagram: { Icon: Instagram, color: "text-pink-500",                       bg: "hover:bg-pink-50 dark:hover:bg-pink-500/10" },
  youtube:   { Icon: Youtube,   color: "text-red-500",                        bg: "hover:bg-red-50 dark:hover:bg-red-500/10" },
  dribbble:  { Icon: Link2,     color: "text-pink-400",                       bg: "hover:bg-pink-50 dark:hover:bg-pink-500/10" },
  behance:   { Icon: Link2,     color: "text-blue-500",                       bg: "hover:bg-blue-50 dark:hover:bg-blue-500/10" },
  medium:    { Icon: Link2,     color: "text-slate-700 dark:text-slate-300", bg: "hover:bg-slate-100 dark:hover:bg-white/[0.07]" },
};

// ─── Edit Profile modal ───────────────────────────────────────────────────────
function EditProfileModal({ user, onClose, onSaved }) {
  const { showToast } = useDashboard();
  const fileInputRef = useRef(null);
  const [form, setForm] = useState({ name: user.name, phonecode: user.phonecode || "+1", phone: user.phone || "", image: user.image || "" });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function handleAvatarUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) { showToast?.(`Max ${MAX_IMAGE_SIZE_MB}MB`, "error"); return; }
    setUploading(true);
    try {
      const fd = new FormData(); fd.append("file", file);
      const { data } = await api.post("/api/user/me/upload-avatar", fd);
      if (data?.url) { setForm((p) => ({ ...p, image: data.url })); showToast?.("Photo updated.", "success"); }
    } catch { showToast?.("Upload failed.", "error"); }
    finally { setUploading(false); if (fileInputRef.current) fileInputRef.current.value = ""; }
  }

  async function handleSave() {
    setSaving(true);
    try {
      const { data } = await api.patch("/api/user/me", { name: form.name.trim(), phonecode: form.phonecode, phone: form.phone.trim() || null, image: form.image || null });
      if (data?.success) { showToast?.("Profile updated.", "success"); onSaved(form); onClose(); }
      else showToast?.(data?.error || "Save failed.", "error");
    } catch { showToast?.("Something went wrong.", "error"); }
    finally { setSaving(false); }
  }

  const initial = (form.name || "U").charAt(0).toUpperCase();
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={onClose}>
      <motion.div initial={{ scale: 0.96, y: 8 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96, y: 8 }} className="bg-white dark:bg-[#13132e] rounded-2xl p-6 w-full max-w-md shadow-2xl border border-slate-200 dark:border-white/[0.08]" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Edit Profile</h3>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.06]"><X className="w-4 h-4" /></button>
        </div>

        {/* Avatar */}
        <div className="flex items-center gap-4 mb-6">
          <label className="relative cursor-pointer group">
            <input ref={fileInputRef} type="file" accept={ALLOWED_IMAGE_TYPES} className="sr-only" onChange={handleAvatarUpload} disabled={uploading} />
            <div className="w-16 h-16 rounded-full overflow-hidden bg-violet-100 dark:bg-violet-500/10 border-2 border-slate-200 dark:border-white/[0.1]">
              {form.image ? <img src={form.image} alt="" className="w-full h-full object-cover" /> : <span className="w-full h-full flex items-center justify-center text-xl font-bold text-violet-600 dark:text-violet-400">{initial}</span>}
              <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                {uploading ? <Loader2 className="w-4 h-4 text-white animate-spin" /> : <Camera className="w-4 h-4 text-white" />}
              </div>
            </div>
          </label>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Profile photo</p>
            <button type="button" onClick={() => fileInputRef.current?.click()} disabled={uploading} className="text-xs text-violet-600 dark:text-violet-400 hover:underline mt-0.5">
              {uploading ? "Uploading…" : "Change photo"}
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-[13px] font-medium text-slate-700 dark:text-slate-300 mb-1.5">Full Name</label>
            <input type="text" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} className="w-full h-10 px-3.5 rounded-lg border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#111128] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-400 dark:focus:border-violet-500/50 transition" />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-slate-700 dark:text-slate-300 mb-1.5">Phone</label>
            <div className="flex gap-2">
              <div className="relative">
                <select value={form.phonecode} onChange={(e) => setForm((p) => ({ ...p, phonecode: e.target.value }))} className="h-10 pl-3 pr-8 rounded-lg border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#111128] text-slate-900 dark:text-white text-sm focus:outline-none appearance-none cursor-pointer">
                  {COUNTRY_DIAL_CODES.map(({ code, dial, name }, i) => (<option key={`${dial}-${i}`} value={dial}>{getFlagEmoji(code)} {dial}</option>))}
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
              </div>
              <input type="tel" value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} placeholder="555 000 0000" className="flex-1 h-10 px-3.5 rounded-lg border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#111128] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-400 transition" />
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 h-10 rounded-lg border border-slate-200 dark:border-white/[0.09] text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="flex-1 h-10 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition-colors disabled:opacity-60 flex items-center justify-center gap-1.5">
            {saving ? <><Loader2 className="w-3.5 h-3.5 animate-spin" />Saving…</> : <><Save className="w-3.5 h-3.5" />Save</>}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Change Password modal ────────────────────────────────────────────────────
function ChangePasswordModal({ onClose }) {
  const { showToast } = useDashboard();
  const [form, setForm] = useState({ current: "", new: "", confirm: "" });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  async function handleSubmit(e) {
    e.preventDefault(); setErr("");
    if (form.new !== form.confirm) { setErr("Passwords don't match."); return; }
    if (form.new.length < 8) { setErr("Min 8 characters."); return; }
    setSaving(true);
    try {
      const { data } = await api.post("/api/user/me/change-password", { currentPassword: form.current, newPassword: form.new });
      if (data?.success) { showToast?.("Password updated.", "success"); onClose(); }
      else setErr(data?.error || "Failed.");
    } catch (e) { setErr(e.response?.data?.error || "Failed."); }
    finally { setSaving(false); }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={onClose}>
      <motion.div initial={{ scale: 0.96, y: 8 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96, y: 8 }} className="bg-white dark:bg-[#13132e] rounded-2xl p-6 w-full max-w-sm shadow-2xl border border-slate-200 dark:border-white/[0.08]" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Change Password</h3>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.06]"><X className="w-4 h-4" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {["current", "new", "confirm"].map((f) => (
            <div key={f}>
              <label className="block text-[13px] font-medium text-slate-700 dark:text-slate-300 mb-1.5 capitalize">{f === "confirm" ? "Confirm new" : f} password</label>
              <input type="password" value={form[f]} onChange={(e) => setForm((p) => ({ ...p, [f]: e.target.value }))} className="w-full h-10 px-3.5 rounded-lg border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#111128] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-400 transition" placeholder="••••••••" />
            </div>
          ))}
          {err && <p className="text-xs text-red-500">{err}</p>}
          <button type="submit" disabled={saving} className="w-full h-10 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition-colors disabled:opacity-60 flex items-center justify-center gap-1.5 mt-2">
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <KeyRound className="w-3.5 h-3.5" />}
            {saving ? "Saving…" : "Update Password"}
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function ProfilePage() {
  const { primaryPortfolio, showToast } = useDashboard();
  const [user, setUser] = useState({ name: "", email: "", image: "", phonecode: "+1", phone: "", providers: [], hasPassword: false });
  const [portfolio, setPortfolio] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const calls = [api.get("/api/user/me"), fetch("/api/analytics?period=30").then((r) => r.json())];
        if (primaryPortfolio?.id) calls.push(api.get(`/api/portfolios/${primaryPortfolio.id}`));
        const results = await Promise.allSettled(calls);
        if (results[0].status === "fulfilled" && results[0].value?.data?.user) {
          const u = results[0].value.data.user;
          const validDial = u.phonecode && COUNTRY_DIAL_CODES.some((c) => c.dial === u.phonecode) ? u.phonecode : "+1";
          setUser({ name: u.name ?? "", email: u.email ?? "", image: u.image ?? "", phonecode: validDial, phone: u.phone ?? "", providers: u.providers ?? [], hasPassword: !!u.hasPassword });
        }
        if (results[1].status === "fulfilled") setAnalytics(results[1].value);
        if (results[2]?.status === "fulfilled" && results[2].value?.data?.portfolio) setPortfolio(results[2].value.data.portfolio);
      } catch (_) {}
      setLoading(false);
    }
    load();
  }, [primaryPortfolio?.id]);

  async function handleDeleteAccount() {
    setDeleting(true);
    try {
      const { data } = await api.delete("/api/user/me/delete-account");
      if (data?.success) { setShowDeleteConfirm(false); await signOut({ callbackUrl: "/" }); }
      else showToast?.(data?.error || "Failed.", "error");
    } catch { showToast?.("Failed.", "error"); }
    finally { setDeleting(false); }
  }

  if (loading) return <LoadingPage message="Loading profile…" />;

  // ── Derived values ──
  const initial = (user.name || "U").charAt(0).toUpperCase();
  const pf = portfolio?.profile ?? {};
  const about = portfolio?.about ?? {};
  const skills = portfolio?.skills ?? [];
  const socialLinks = portfolio?.socialLinks ?? {};
  const portfolioUrl = primaryPortfolio?.slug ? getPortfolioSubdomainUrl(primaryPortfolio.slug) : null;

  const completionItems = [
    { label: "Add a profile picture",  done: !!user.image },
    { label: "Add a cover image",      done: !!pf.coverImage },
    { label: "Add your bio",           done: !!about.summary },
    { label: "Add your skills",        done: skills.length > 0 },
    { label: "Add your experience",    done: (portfolio?.experience?.length ?? 0) > 0 },
  ];
  const completionPct = Math.round((completionItems.filter((i) => i.done).length / completionItems.length) * 100);

  const totalViews = analytics?.totals?.views ?? 0;
  const totalVisitors = analytics?.totals?.uniqueVisitors ?? 0;

  const contactItems = [
    { icon: Mail,       label: "Email",        value: user.email || pf.email },
    { icon: Phone,      label: "Phone",        value: user.phone ? `${user.phonecode} ${user.phone}` : pf.phone },
    { icon: MapPin,     label: "Location",     value: pf.location },
    { icon: Clock,      label: "Availability", value: pf.availability, green: true },
    { icon: Briefcase,  label: "Experience",   value: about.yearsOfExperience ? `${about.yearsOfExperience}+ Years` : null },
    { icon: Languages,  label: "Languages",    value: null },
  ];

  const activeSocials = Object.entries(SOCIAL_MAP).filter(([key]) => socialLinks[key]);

  return (
    <div className="w-full max-w-[1280px] pb-12">
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-6 items-start">

        {/* ── LEFT COLUMN ─────────────────────────────────────────────────── */}
        <div className="space-y-5">

          {/* Hero card */}
          <div className="rounded-2xl border border-slate-200 dark:border-white/[0.07] bg-white dark:bg-[#0f0f28] overflow-hidden">
            {/* Cover area */}
            <div className="relative h-32 bg-gradient-to-br from-violet-100 via-indigo-50 to-purple-100 dark:from-violet-900/30 dark:via-indigo-900/20 dark:to-purple-900/20 overflow-hidden">
              {/* Decorative blobs */}
              <div className="absolute top-[-20px] right-16 w-28 h-28 rounded-full bg-violet-300/40 dark:bg-violet-500/20 blur-2xl pointer-events-none" />
              <div className="absolute top-2 right-4 w-20 h-20 rounded-full bg-indigo-300/50 dark:bg-indigo-500/20 blur-xl pointer-events-none" />
              <div className="absolute -top-4 right-36 w-16 h-16 rounded-full bg-purple-400/30 dark:bg-purple-500/15 blur-lg pointer-events-none" />
              {/* Abstract ring shapes matching the screenshot */}
              <svg className="absolute right-6 top-2 opacity-60 dark:opacity-30" width="110" height="110" viewBox="0 0 110 110" fill="none">
                <circle cx="55" cy="55" r="40" stroke="#7c3aed" strokeWidth="8" fill="none" opacity="0.3" />
                <circle cx="55" cy="55" r="24" stroke="#a78bfa" strokeWidth="6" fill="none" opacity="0.4" />
                <circle cx="80" cy="30" r="12" fill="#c4b5fd" opacity="0.35" />
                <circle cx="28" cy="76" r="8" fill="#8b5cf6" opacity="0.3" />
              </svg>
            </div>

            {/* Avatar + info row */}
            <div className="px-6 pb-6">
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 -mt-10 mb-4">
                {/* Avatar */}
                <div className="relative shrink-0">
                  <div className="w-20 h-20 rounded-full border-4 border-white dark:border-[#0f0f28] overflow-hidden bg-violet-100 dark:bg-violet-500/10 shadow-lg">
                    {user.image
                      ? <img src={user.image} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      : <span className="w-full h-full flex items-center justify-center text-2xl font-bold text-violet-600 dark:text-violet-400">{initial}</span>}
                  </div>
                  <button onClick={() => setEditOpen(true)} className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-violet-600 flex items-center justify-center text-white border-2 border-white dark:border-[#0f0f28] shadow-sm hover:bg-violet-700 transition-colors">
                    <Camera className="w-3 h-3" />
                  </button>
                </div>

                {/* Action buttons */}
                <div className="flex items-center gap-2 pb-1">
                  <button onClick={() => setEditOpen(true)} className="flex items-center gap-1.5 h-9 px-4 rounded-lg border border-slate-200 dark:border-white/[0.1] text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/[0.05] transition-colors">
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit Profile
                  </button>
                  {portfolioUrl && (
                    <a href={portfolioUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 h-9 px-4 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition-colors shadow-sm shadow-violet-500/25">
                      View My Portfolio
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>

              {/* Name + headline */}
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-[20px] font-bold text-slate-900 dark:text-white tracking-tight">{user.name || "Your Name"}</h1>
                <CheckCircle2 className="w-5 h-5 text-blue-500 shrink-0" />
              </div>
              {pf.headline && <p className="text-[14px] text-slate-500 dark:text-slate-400 mb-2">{pf.headline}</p>}

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2">
                {pf.location && (
                  <span className="flex items-center gap-1.5 text-[13px] text-slate-500 dark:text-slate-400">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    {pf.location}
                  </span>
                )}
                {pf.website && (
                  <a href={pf.website.startsWith("http") ? pf.website : `https://${pf.website}`} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-[13px] text-violet-600 dark:text-violet-400 hover:underline">
                    <Globe className="w-3.5 h-3.5 shrink-0" />
                    {pf.website.replace(/^https?:\/\//, "")}
                    <ExternalLink className="w-3 h-3 opacity-60" />
                  </a>
                )}
              </div>

              {/* Social icons */}
              {activeSocials.length > 0 && (
                <div className="flex items-center gap-1 mt-3">
                  {activeSocials.map(([key, { Icon, color, bg }]) => (
                    <a key={key} href={socialLinks[key]} target="_blank" rel="noopener noreferrer"
                      className={`w-8 h-8 rounded-lg flex items-center justify-center ${color} ${bg} transition-colors`}>
                      <Icon className="w-[15px] h-[15px]" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* About Me + Contact */}
          <div className="rounded-2xl border border-slate-200 dark:border-white/[0.07] bg-white dark:bg-[#0f0f28] overflow-hidden">
            <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-slate-100 dark:border-white/[0.06]">
              <h2 className="text-[15px] font-bold text-slate-900 dark:text-white">About Me</h2>
              <Link href="/dashboard/portfolio/about" className="flex items-center gap-1.5 text-[13px] font-medium text-violet-600 dark:text-violet-400 hover:underline">
                <Edit3 className="w-3.5 h-3.5" /> Edit
              </Link>
            </div>
            <div className="p-6">
              <p className="text-[14px] text-slate-600 dark:text-slate-400 leading-relaxed mb-6">
                {about.summary || <span className="italic text-slate-400 dark:text-slate-500">No bio added yet. <Link href="/dashboard/portfolio/about" className="text-violet-500 not-italic hover:underline">Add one →</Link></span>}
              </p>

              {/* Contact info grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {contactItems.map(({ icon: Icon, label, value, green }) => (
                  <div key={label} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-white/[0.05] flex items-center justify-center text-slate-500 dark:text-slate-400 shrink-0 mt-0.5">
                      <Icon className="w-[15px] h-[15px]" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wide">{label}</p>
                      <p className={`text-[13px] font-medium mt-0.5 truncate ${green ? "text-emerald-500" : "text-slate-700 dark:text-slate-300"}`}>
                        {value || <span className="text-slate-400 dark:text-slate-500 italic font-normal">—</span>}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Skills */}
          <div className="rounded-2xl border border-slate-200 dark:border-white/[0.07] bg-white dark:bg-[#0f0f28] overflow-hidden">
            <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-slate-100 dark:border-white/[0.06]">
              <h2 className="text-[15px] font-bold text-slate-900 dark:text-white">Skills</h2>
              <Link href="/dashboard/portfolio/about" className="flex items-center gap-1.5 text-[13px] font-medium text-violet-600 dark:text-violet-400 hover:underline">
                <Edit3 className="w-3.5 h-3.5" /> Edit Skills
              </Link>
            </div>
            <div className="p-6">
              {skills.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-400 mx-auto mb-3">
                    <Star className="w-5 h-5" />
                  </div>
                  <p className="text-[13px] text-slate-500 dark:text-slate-400 mb-3">No skills added yet.</p>
                  <Link href="/dashboard/portfolio/about" className="inline-flex items-center gap-1.5 h-8 px-4 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-[12px] font-semibold transition-colors">
                    Add Skills
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {skills.slice(0, 9).map((skill, i) => {
                    const colors = ["bg-violet-100 dark:bg-violet-500/10 text-violet-700 dark:text-violet-300", "bg-blue-100 dark:bg-blue-500/10 text-blue-700 dark:text-blue-300", "bg-emerald-100 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300", "bg-amber-100 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300", "bg-pink-100 dark:bg-pink-500/10 text-pink-700 dark:text-pink-300"];
                    const dotColors = ["bg-violet-500", "bg-blue-500", "bg-emerald-500", "bg-amber-500", "bg-pink-500"];
                    const ci = i % colors.length;
                    return (
                      <div key={i} className={`flex items-center gap-2 px-3 py-2 rounded-lg ${colors[ci]}`}>
                        <div className={`w-2 h-2 rounded-full ${dotColors[ci]} shrink-0`} />
                        <span className="text-[12px] font-semibold truncate">{skill.name}</span>
                      </div>
                    );
                  })}
                  {skills.length > 9 && (
                    <div className="flex items-center justify-center px-3 py-2 rounded-lg bg-slate-100 dark:bg-white/[0.05] text-slate-500 dark:text-slate-400 text-[12px] font-medium">
                      +{skills.length - 9} more
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Security & Account */}
          <div className="rounded-2xl border border-slate-200 dark:border-white/[0.07] bg-white dark:bg-[#0f0f28] overflow-hidden">
            <div className="px-6 pt-5 pb-3 border-b border-slate-100 dark:border-white/[0.06]">
              <h2 className="text-[15px] font-bold text-slate-900 dark:text-white">Account & Security</h2>
            </div>
            <div className="p-6 space-y-3">
              {/* Connected providers */}
              {(user.providers?.length ? user.providers : user.hasPassword ? ["credentials"] : ["google"])
                .map((p) => (
                  <div key={p} className="flex items-center justify-between py-3 px-4 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-100 dark:border-white/[0.06]">
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300 capitalize">{p === "google" ? "Google" : "Email & password"}</span>
                    <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-2.5 py-1 rounded-full">Connected</span>
                  </div>
                ))}

              <div className="flex flex-wrap gap-3 pt-2">
                {user.hasPassword && (
                  <button onClick={() => setPwOpen(true)} className="flex items-center gap-2 h-9 px-4 rounded-lg border border-slate-200 dark:border-white/[0.09] text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors">
                    <KeyRound className="w-3.5 h-3.5" /> Change password
                  </button>
                )}
                <button onClick={() => signOut({ callbackUrl: "/" })} className="flex items-center gap-2 h-9 px-4 rounded-lg border border-slate-200 dark:border-white/[0.09] text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors">
                  <LogOut className="w-3.5 h-3.5" /> Sign out
                </button>
                <button onClick={() => setShowDeleteConfirm(true)} className="flex items-center gap-2 h-9 px-4 rounded-lg border border-red-200 dark:border-red-500/30 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors">
                  <Trash2 className="w-3.5 h-3.5" /> Delete account
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ── RIGHT COLUMN ────────────────────────────────────────────────── */}
        <div className="space-y-5 xl:sticky xl:top-[calc(68px+24px)]">

          {/* Profile Completion */}
          <div className="rounded-2xl border border-slate-200 dark:border-white/[0.07] bg-white dark:bg-[#0f0f28] p-5">
            <h3 className="text-[14px] font-bold text-slate-900 dark:text-white mb-4">Profile Completion</h3>
            <div className="flex items-start gap-4 mb-5">
              <CircularProgress pct={completionPct} size={80} stroke={7} />
              <div>
                <p className="font-bold text-slate-900 dark:text-white text-sm">Almost there!</p>
                <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">Complete your profile to get discovered.</p>
              </div>
            </div>
            <ul className="space-y-2.5">
              {completionItems.map((item) => (
                <li key={item.label} className="flex items-center gap-2.5">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center border shrink-0 ${item.done ? "bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-500" : "border-slate-200 dark:border-white/[0.1]"}`}>
                    {item.done && <CheckCircle2 className="w-3 h-3" />}
                  </div>
                  <span className={`text-[12px] font-medium ${item.done ? "text-slate-700 dark:text-slate-300 line-through opacity-70" : "text-slate-600 dark:text-slate-400"}`}>
                    {item.label}
                  </span>
                </li>
              ))}
            </ul>
            <Link href="/dashboard/portfolio/about" className="mt-4 flex items-center justify-end gap-1.5 text-[12px] font-semibold text-violet-600 dark:text-violet-400 hover:gap-2.5 transition-all">
              See recommendations <span className="text-base leading-none">→</span>
            </Link>
          </div>

          {/* Profile Stats */}
          <div className="rounded-2xl border border-slate-200 dark:border-white/[0.07] bg-white dark:bg-[#0f0f28] p-5">
            <h3 className="text-[14px] font-bold text-slate-900 dark:text-white mb-4">Profile Stats</h3>
            <div className="grid grid-cols-2 gap-3">
              <StatTile icon={Eye}         bg="bg-violet-50 dark:bg-violet-500/10"  color="text-violet-500"  label="Profile Views"   value={totalViews > 0 ? totalViews.toLocaleString() : "—"} change={totalViews > 0 ? "+24.5%" : null} />
              <StatTile icon={FolderOpen}  bg="bg-blue-50 dark:bg-blue-500/10"      color="text-blue-500"    label="Project Views"   value={totalVisitors > 0 ? totalVisitors.toLocaleString() : "—"} change={totalVisitors > 0 ? "+18.2%" : null} />
              <StatTile icon={Users}       bg="bg-emerald-50 dark:bg-emerald-500/10" color="text-emerald-500" label="Connections"     value="—" />
              <StatTile icon={MessageSquare} bg="bg-amber-50 dark:bg-amber-500/10"  color="text-amber-500"   label="Messages"        value="—" />
            </div>
          </div>

          {/* Recent Activity */}
          <div className="rounded-2xl border border-slate-200 dark:border-white/[0.07] bg-white dark:bg-[#0f0f28] p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[14px] font-bold text-slate-900 dark:text-white">Recent Activity</h3>
              <Link href="/dashboard/analytics" className="text-[12px] font-semibold text-violet-600 dark:text-violet-400 hover:underline">View All</Link>
            </div>
            <div className="text-center py-6">
              <p className="text-[12px] text-slate-400 dark:text-slate-500">Activity will appear here once your portfolio is live.</p>
              {!portfolioUrl && (
                <Link href="/dashboard/portfolio/about" className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-semibold text-violet-600 dark:text-violet-400 hover:underline">
                  Complete your profile →
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Modals ─────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {editOpen && (
          <EditProfileModal
            user={user}
            onClose={() => setEditOpen(false)}
            onSaved={(updated) => setUser((u) => ({ ...u, ...updated }))}
          />
        )}
        {pwOpen && <ChangePasswordModal onClose={() => setPwOpen(false)} />}
        {showDeleteConfirm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={() => !deleting && setShowDeleteConfirm(false)}>
            <motion.div initial={{ scale: 0.96, y: 8 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96, y: 8 }} className="bg-white dark:bg-[#13132e] rounded-2xl p-7 max-w-sm w-full shadow-2xl border border-slate-200 dark:border-white/[0.08]" onClick={(e) => e.stopPropagation()}>
              <div className="w-12 h-12 rounded-2xl bg-red-100 dark:bg-red-500/10 flex items-center justify-center text-red-600 dark:text-red-400 mb-4">
                <Trash2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Delete your account?</h3>
              <p className="text-[13px] text-slate-500 dark:text-slate-400 leading-relaxed mb-5">This will permanently delete your account, all portfolios, and data. This cannot be undone.</p>
              <div className="flex gap-3">
                <button onClick={() => setShowDeleteConfirm(false)} disabled={deleting} className="flex-1 h-10 rounded-lg border border-slate-200 dark:border-white/[0.09] text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors">Cancel</button>
                <button onClick={handleDeleteAccount} disabled={deleting} className="flex-1 h-10 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors disabled:opacity-60 flex items-center justify-center gap-1.5">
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
