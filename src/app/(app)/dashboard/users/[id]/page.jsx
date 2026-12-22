'use client';

import { useState, useEffect, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Loader2,
  ShieldAlert,
  User,
  Package,
  Calendar,
  Mail,
  Clock,
  Coins,
  Plus,
  Minus,
  Sparkles,
  Briefcase,
  ArchiveRestore,
  Trash2,
} from "lucide-react";
import { LoadingPage } from "@/components/ui/Loading";
import { useDashboard } from "../../DashboardContext";
import {
  DashCard,
  DashPageHeader,
  DashPanelAccent,
  dashBtnPrimary,
  dashBtnSecondary,
  dashInput,
  dashBadge,
} from "@/components/dashboard/ui";

const DEMO_CATEGORIES = [
  "Full-Stack Developer",
  "Frontend Developer",
  "Backend Developer",
  "UI/UX Designer",
  "Graphic Designer",
  "Photographer",
  "Content Writer",
  "Marketing Specialist",
  "Data Scientist",
  "DevOps Engineer",
  "Product Manager",
  "Video Editor",
  "Architect",
  "Consultant",
];

function formatDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString(undefined, { dateStyle: "medium" });
}

export default function DashboardUserManagementPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id;
  const { user: currentUser, isAdmin, sessionStatus, showToast } = useDashboard();
  const [profile, setProfile] = useState(null);
  const [portfolio, setPortfolio] = useState(null);
  const [deletedPortfolios, setDeletedPortfolios] = useState([]);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fillingDemo, setFillingDemo] = useState(false);
  const [restoringId, setRestoringId] = useState(null);
  const [demoCategory, setDemoCategory] = useState(DEMO_CATEGORIES[0]);
  const [customCategory, setCustomCategory] = useState("");
  const [form, setForm] = useState({ packageId: "", trialEndsAt: "", role: "user", aiTokens: 50 });
  const [trialDays, setTrialDays] = useState(7);

  const sessionReady = sessionStatus !== "loading";

  const fetchUser = useCallback(async () => {
    if (!id || !isAdmin) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/users/${id}`);
      if (res.ok) {
        const data = await res.json();
        setProfile(data.user);
        setPortfolio(data.portfolio ?? null);
        setDeletedPortfolios(data.deletedPortfolios ?? []);
        setForm({
          packageId: data.user.packageId || "",
          trialEndsAt: data.user.trialEndsAt ? new Date(data.user.trialEndsAt).toISOString().slice(0, 10) : "",
          role: data.user.role || "user",
          aiTokens: typeof data.user.aiTokens === "number" ? data.user.aiTokens : 50,
        });
      } else if (res.status === 404) {
        setProfile(null);
      }
    } finally {
      setLoading(false);
    }
  }, [id, isAdmin]);

  const fetchPackages = useCallback(async () => {
    if (!isAdmin) return;
    const res = await fetch("/api/admin/packages");
    if (res.ok) {
      const data = await res.json();
      setPackages(data.packages || []);
    }
  }, [isAdmin]);

  const fetchTrialDays = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const res = await fetch("/api/admin/sysconfig");
      if (!res.ok) return;
      const data = await res.json();
      const row = (data.configs || []).find((c) => c.key === "trial_days");
      if (row && Number(row.value) > 0) setTrialDays(Number(row.value));
    } catch { /* keep fallback */ }
  }, [isAdmin]);

  useEffect(() => {
    if (!sessionReady) return;
    if (sessionStatus === "authenticated" && !isAdmin) {
      router.replace("/dashboard");
      return;
    }
    if (isAdmin && id) {
      fetchUser();
      fetchPackages();
      fetchTrialDays();
    }
  }, [sessionReady, sessionStatus, isAdmin, id, router, fetchUser, fetchPackages, fetchTrialDays]);

  const setAsTrial = () => {
    const trialPkg = packages.find((p) => p.slug === "trial");
    if (!trialPkg) {
      showToast("Trial package not found.", "error");
      return;
    }
    const end = new Date();
    end.setDate(end.getDate() + trialDays);
    setForm((f) => ({
      ...f,
      packageId: trialPkg.id,
      trialEndsAt: end.toISOString().slice(0, 10),
    }));
    showToast(`Trial set for ${trialDays} days. Save to apply.`, "success");
  };

  const handleSave = async () => {
    if (!id) return;
    setSaving(true);
    try {
      // Only send what changed: the date input drops the time of day, and this page may
      // be older than a payment or token spend that happened while it was open.
      const body = {};
      if (form.packageId !== (profile.packageId || "")) body.packageId = form.packageId || null;
      const savedTrialEnd = profile.trialEndsAt ? new Date(profile.trialEndsAt).toISOString().slice(0, 10) : "";
      if (form.trialEndsAt !== savedTrialEnd) {
        body.trialEndsAt = form.trialEndsAt ? new Date(form.trialEndsAt).toISOString() : null;
      }
      if (form.role !== (profile.role || "user")) body.role = form.role;
      const aiTokens = Math.max(0, Math.floor(Number(form.aiTokens)) || 0);
      if (aiTokens !== profile.aiTokens) body.aiTokens = aiTokens;
      if (!Object.keys(body).length) {
        showToast("No changes to save.", "info");
        return;
      }
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        const data = await res.json();
        setProfile(data.user);
        setForm((f) => ({
          ...f,
          aiTokens: typeof data.user.aiTokens === "number" ? data.user.aiTokens : 50,
        }));
        showToast("User updated.", "success");
      } else {
        const err = await res.json();
        showToast(err.error || "Update failed.", "error");
      }
    } catch {
      showToast("Update failed.", "error");
    } finally {
      setSaving(false);
    }
  };

  const resolvedCategory = demoCategory === "__custom__"
    ? customCategory.trim()
    : demoCategory;

  const handleFillDemo = async () => {
    if (!id) return;
    if (!resolvedCategory) {
      showToast("Choose or enter a profession category.", "error");
      return;
    }
    if (!window.confirm(
      `Generate full demo portfolio data for "${resolvedCategory}"?\n\nThis will overwrite all existing portfolio sections for this user.`
    )) {
      return;
    }

    setFillingDemo(true);
    try {
      const res = await fetch(`/api/admin/users/${id}/fill-portfolio-demo`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category: resolvedCategory }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setPortfolio({
          id: data.portfolio?.id,
          title: data.portfolio?.title,
          status: "published",
          slug: portfolio?.slug ?? "",
          url: portfolio?.url ?? null,
        });
        showToast(data.message || "Portfolio filled with AI demo data.", "success");
        await fetchUser();
      } else {
        showToast(data.error || "Failed to generate demo data.", "error");
      }
    } catch {
      showToast("Failed to generate demo data.", "error");
    } finally {
      setFillingDemo(false);
    }
  };

  const handleRestoreDeleted = async (portfolioId, { skipDomain = false } = {}) => {
    if (portfolio) {
      showToast(
        "This user already has an active portfolio. Soft-deleted ones stay archived until the active one is deleted.",
        "error"
      );
      return;
    }
    setRestoringId(portfolioId);
    try {
      const res = await fetch(`/api/admin/portfolios/${portfolioId}/restore`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skipDomain }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || "Restore failed.", "error");
        return;
      }
      showToast(data.message || "Portfolio restored.", "success");
      await fetchUser();
    } catch {
      showToast("Restore failed.", "error");
    } finally {
      setRestoringId(null);
    }
  };

  if (!sessionReady) {
    return <LoadingPage message="Loading…" />;
  }

  if (sessionStatus === "authenticated" && currentUser && !isAdmin) {
    return (
      <div className="max-w-lg mx-auto flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <DashCard className="w-full text-center">
          <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-500/15 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-6 h-6 text-amber-500" />
          </div>
          <h2 className="text-[18px] font-bold text-slate-900 dark:text-white mb-2">Access denied</h2>
          <p className="text-[13px] text-slate-500 dark:text-slate-400 mb-5">
            User management is only available to administrators.
          </p>
          <button type="button" onClick={() => router.push("/dashboard")} className={dashBtnSecondary}>
            Back to Dashboard
          </button>
        </DashCard>
      </div>
    );
  }

  if (!id) {
    return (
      <div className="max-w-lg mx-auto text-center py-12">
        <DashCard>
          <p className="text-[13px] text-slate-500 dark:text-slate-400 mb-4">No user selected.</p>
          <Link href="/dashboard/users" className={dashBtnSecondary}>
            Back to User Management
          </Link>
        </DashCard>
      </div>
    );
  }

  if (loading) {
    return <LoadingPage message="Loading user…" />;
  }

  if (!profile) {
    return (
      <div className="max-w-lg mx-auto text-center py-12">
        <DashCard>
          <p className="text-[13px] text-slate-500 dark:text-slate-400 mb-4">User not found.</p>
          <Link href="/dashboard/users" className={dashBtnSecondary}>
            Back to User Management
          </Link>
        </DashCard>
      </div>
    );
  }

  const trialPackage = packages.find((p) => p.slug === "trial");

  return (
    <div className="space-y-6 md:space-y-8 pb-10 w-full max-w-2xl">
      <nav className="flex items-center gap-2 text-[12px] text-slate-500 dark:text-slate-400 -mb-2">
        <Link href="/dashboard" className="hover:text-accent transition-colors">
          Dashboard
        </Link>
        <span>/</span>
        <Link href="/dashboard/users" className="hover:text-accent transition-colors">
          User Management
        </Link>
        <span>/</span>
        <span className="text-slate-700 dark:text-slate-300 font-medium truncate max-w-[180px]" title={profile.name || profile.email}>
          {profile.name || profile.email || "User"}
        </span>
      </nav>

      <DashPageHeader
        showTitle
        title={profile.name || "User"}
        description="Manage package, role, AI tokens, and demo portfolio data."
        actions={
          <Link href="/dashboard/users" className={dashBtnSecondary}>
            <ArrowLeft className="w-4 h-4" />
            Back
          </Link>
        }
      />

      <DashPanelAccent>
        <div className="flex flex-col sm:flex-row sm:items-start gap-4">
          <div className="w-16 h-16 rounded-xl bg-white/10 text-white flex items-center justify-center font-bold text-xl shrink-0 overflow-hidden">
            {profile.image ? (
              <img src={profile.image} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              (profile.name || profile.email || "?").charAt(0).toUpperCase()
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-[18px] font-bold text-white">{profile.name || "—"}</h2>
            <a
              href={`mailto:${profile.email}`}
              className="inline-flex items-center gap-1.5 text-white/70 text-[13px] hover:text-white transition-colors mt-0.5"
            >
              <Mail className="w-4 h-4" />
              {profile.email}
            </a>
            {profile.createdAt && (
              <p className="inline-flex items-center gap-1.5 text-white/50 text-[12px] mt-2">
                <Clock className="w-3.5 h-3.5" />
                Member since {formatDate(profile.createdAt)}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2 mt-3">
              {profile.package && (
                <span
                  className={`${dashBadge} ${
                    profile.package.isTrial
                      ? "bg-amber-400/20 text-amber-100 border border-amber-300/30"
                      : "bg-emerald-400/20 text-emerald-100 border border-emerald-300/30"
                  }`}
                >
                  {profile.package.name}
                  {profile.trialEndsAt && ` · Ends ${formatDate(profile.trialEndsAt)}`}
                </span>
              )}
              <span
                className={`${dashBadge} ${
                  profile.role === "admin"
                    ? "bg-white/15 text-white border border-white/20"
                    : "bg-white/10 text-white/80 border border-white/15"
                }`}
              >
                {profile.role || "user"}
              </span>
            </div>
          </div>
        </div>
      </DashPanelAccent>

      <DashCard>
        <h2 className="flex items-center gap-2 text-[15px] font-semibold text-slate-900 dark:text-white mb-2">
          <Sparkles className="w-4 h-4 text-accent" /> AI demo portfolio
        </h2>
        <p className="text-[13px] text-slate-500 dark:text-slate-400 mb-4">
          Pick a profession category — AI fills every portfolio section with realistic demo data
          (profile, about, skills, projects, experience, education, credentials, testimonials, services, publications, SEO, and more).
        </p>

        {portfolio && (
          <div className="flex items-start gap-2 text-[13px] text-slate-500 dark:text-slate-400 mb-4 p-3.5 builder-well">
            <Briefcase className="w-4 h-4 mt-0.5 shrink-0 text-accent" />
            <div className="min-w-0">
              <p className="text-slate-900 dark:text-white font-medium truncate">{portfolio.title || "Portfolio"}</p>
              <p className="text-[12px]">
                {portfolio.slug ? `/${portfolio.slug}` : "No slug yet"}
                {portfolio.status ? ` · ${portfolio.status}` : ""}
              </p>
              {portfolio.url && (
                <a href={portfolio.url} target="_blank" rel="noopener noreferrer" className="text-[12px] text-accent hover:underline">
                  View live
                </a>
              )}
            </div>
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
              Profession category
            </label>
            <select
              value={demoCategory}
              onChange={(e) => setDemoCategory(e.target.value)}
              disabled={fillingDemo}
              className={`${dashInput} disabled:opacity-60`}
            >
              {DEMO_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
              <option value="__custom__">Custom…</option>
            </select>
          </div>

          {demoCategory === "__custom__" && (
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                Custom category
              </label>
              <input
                type="text"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                disabled={fillingDemo}
                placeholder="e.g. Fashion Stylist, Blockchain Engineer"
                className={`${dashInput} disabled:opacity-60`}
              />
            </div>
          )}

          <button
            type="button"
            onClick={handleFillDemo}
            disabled={fillingDemo || (demoCategory === "__custom__" && !customCategory.trim())}
            className={dashBtnPrimary}
          >
            {fillingDemo ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating… (may take 30s)
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Fill portfolio with AI demo data
              </>
            )}
          </button>
        </div>
      </DashCard>

      {deletedPortfolios.length > 0 && (
        <DashCard>
          <h2 className="flex items-center gap-2 text-[15px] font-semibold text-slate-900 dark:text-white mb-2">
            <Trash2 className="w-4 h-4 text-rose-500" /> Soft-deleted portfolios
          </h2>
          <p className="text-[13px] text-slate-500 dark:text-slate-400 mb-4">
            Kept for support restore. Subdomains were released so the user can create a new live site.
            {" "}
            <Link href="/dashboard/admin/portfolios" className="text-accent hover:underline font-medium">
              View all deleted
            </Link>
          </p>
          <div className="flex flex-col gap-3">
            {deletedPortfolios.map((dp) => (
              <div
                key={dp.id}
                className="flex flex-col sm:flex-row sm:items-center gap-3 p-3.5 builder-well"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-slate-900 dark:text-white font-medium truncate text-[13px]">
                    {dp.title || "Untitled"}
                  </p>
                  <p className="text-[12px] text-slate-500 dark:text-slate-400">
                    Deleted {formatDate(dp.deletedAt)}
                    {dp.deletedSlug ? ` · was /${dp.deletedSlug}` : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleRestoreDeleted(dp.id)}
                  disabled={!!restoringId || !!portfolio}
                  className={`${dashBtnSecondary} !h-9 disabled:opacity-50`}
                  title={portfolio ? "User already has an active portfolio" : "Restore and reclaim former slug if free"}
                >
                  {restoringId === dp.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <ArchiveRestore className="w-3.5 h-3.5" />
                  )}
                  Restore
                </button>
              </div>
            ))}
          </div>
        </DashCard>
      )}

      <DashCard>
        <h2 className="flex items-center gap-2 text-[15px] font-semibold text-slate-900 dark:text-white mb-4">
          <Package className="w-4 h-4 text-accent" /> Package management
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
              Package
            </label>
            <select
              value={form.packageId}
              onChange={(e) => setForm((f) => ({ ...f, packageId: e.target.value }))}
              className={dashInput}
            >
              <option value="">None</option>
              {packages.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.slug})
                </option>
              ))}
            </select>
          </div>
          {trialPackage && (
            <button
              type="button"
              onClick={setAsTrial}
              className={`${dashBtnSecondary} text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-500/30`}
            >
              Set as trial ({trialDays} days)
            </button>
          )}
          <div>
            <label className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
              <Calendar className="w-3.5 h-3.5" /> Trial ends at
            </label>
            <input
              type="date"
              value={form.trialEndsAt}
              onChange={(e) => setForm((f) => ({ ...f, trialEndsAt: e.target.value }))}
              className={dashInput}
            />
            <p className="text-[12px] text-slate-400 dark:text-slate-500 mt-1.5">
              Leave empty if not on trial or for no end date.
            </p>
          </div>
        </div>
      </DashCard>

      <DashCard>
        <h2 className="flex items-center gap-2 text-[15px] font-semibold text-slate-900 dark:text-white mb-2">
          <Coins className="w-4 h-4 text-accent" /> AI tokens
        </h2>
        <p className="text-[13px] text-slate-500 dark:text-slate-400 mb-4">
          Current balance: <strong className="text-slate-900 dark:text-white">{profile.aiTokens ?? 50}</strong> tokens
          (10 per AI use; 50 = 5 free uses).
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <label className="sr-only" htmlFor="ai-tokens-input">AI tokens</label>
          <input
            id="ai-tokens-input"
            type="number"
            min={0}
            step={10}
            value={form.aiTokens}
            onChange={(e) => setForm((f) => ({ ...f, aiTokens: e.target.value === "" ? 0 : parseInt(e.target.value, 10) || 0 }))}
            className={`${dashInput} w-24`}
          />
          <span className="text-[13px] text-slate-500 dark:text-slate-400">Set balance</span>
          <button
            type="button"
            onClick={() => setForm((f) => ({ ...f, aiTokens: Math.max(0, (Number(f.aiTokens) || 0) + 50) }))}
            className={`${dashBtnSecondary} !h-9`}
          >
            <Plus className="w-3.5 h-3.5" /> Add 50
          </button>
          <button
            type="button"
            onClick={() => setForm((f) => ({ ...f, aiTokens: Math.max(0, (Number(f.aiTokens) || 0) - 10) }))}
            className={`${dashBtnSecondary} !h-9`}
          >
            <Minus className="w-3.5 h-3.5" /> Remove 10
          </button>
        </div>
      </DashCard>

      <DashCard>
        <h2 className="flex items-center gap-2 text-[15px] font-semibold text-slate-900 dark:text-white mb-4">
          <User className="w-4 h-4 text-accent" /> Role
        </h2>
        <select
          value={form.role}
          onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
          className={dashInput}
        >
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>
      </DashCard>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className={`${dashBtnPrimary} min-w-[140px]`}
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save changes"}
        </button>
      </div>
    </div>
  );
}
