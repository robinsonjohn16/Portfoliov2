'use client';

import { useState, useEffect, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, ShieldAlert, User, Package, Calendar, Mail, Clock, Coins, Plus, Minus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { LoadingPage } from "@/components/ui/Loading";
import { useDashboard } from "../../DashboardContext";

const TRIAL_DAYS = 14;

function formatDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString(undefined, { dateStyle: "medium" });
}

export default function DashboardUserManagementPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id;
  const { user: currentUser, sessionStatus, showToast } = useDashboard();
  const [profile, setProfile] = useState(null);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ packageId: "", trialEndsAt: "", role: "user", aiTokens: 50 });

  const isAdmin = currentUser?.role === "admin";
  const sessionReady = sessionStatus !== "loading";

  const fetchUser = useCallback(async () => {
    if (!id || !isAdmin) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/users/${id}`);
      if (res.ok) {
        const data = await res.json();
        setProfile(data.user);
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

  useEffect(() => {
    if (!sessionReady) return;
    if (sessionStatus === "authenticated" && currentUser?.role !== "admin") {
      router.replace("/dashboard");
      return;
    }
    if (isAdmin && id) {
      fetchUser();
      fetchPackages();
    }
  }, [sessionReady, sessionStatus, currentUser?.role, isAdmin, id, router, fetchUser, fetchPackages]);

  const setAsTrial = () => {
    const trialPkg = packages.find((p) => p.slug === "trial");
    if (!trialPkg) {
      showToast("Trial package not found.", "error");
      return;
    }
    const end = new Date();
    end.setDate(end.getDate() + TRIAL_DAYS);
    setForm((f) => ({
      ...f,
      packageId: trialPkg.id,
      trialEndsAt: end.toISOString().slice(0, 10),
    }));
    showToast(`Trial set for ${TRIAL_DAYS} days. Save to apply.`, "success");
  };

  const handleSave = async () => {
    if (!id) return;
    setSaving(true);
    try {
      const body = {
        packageId: form.packageId || null,
        trialEndsAt: form.trialEndsAt ? new Date(form.trialEndsAt).toISOString() : null,
        role: form.role,
        aiTokens: Math.max(0, Math.floor(Number(form.aiTokens)) || 0),
      };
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

  if (!sessionReady) {
    return <LoadingPage message="Loading…" />;
  }

  if (sessionStatus === "authenticated" && currentUser && currentUser.role !== "admin") {
    return (
      <div className="max-w-lg mx-auto flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <ShieldAlert className="w-12 h-12 text-amber-500 mb-4" />
        <h2 className="text-xl font-bold text-ink mb-2">Access denied</h2>
        <p className="text-muted text-sm mb-4">User management is only available to administrators.</p>
        <Button variant="outline" onClick={() => router.push("/dashboard")}>
          Back to Dashboard
        </Button>
      </div>
    );
  }

  if (!id) {
    return (
      <div className="max-w-lg mx-auto text-center py-12">
        <p className="text-muted mb-4">No user selected.</p>
        <Link href="/dashboard/users">
          <Button variant="outline">Back to User Management</Button>
        </Link>
      </div>
    );
  }

  if (loading) {
    return <LoadingPage message="Loading user…" />;
  }

  if (!profile) {
    return (
      <div className="max-w-lg mx-auto text-center py-12">
        <p className="text-muted mb-4">User not found.</p>
        <Link href="/dashboard/users">
          <Button variant="outline">Back to User Management</Button>
        </Link>
      </div>
    );
  }

  const trialPackage = packages.find((p) => p.slug === "trial");

  return (
    <div className="max-w-2xl mx-auto">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted mb-4">
        <Link href="/dashboard" className="hover:text-ink transition-colors">
          Dashboard
        </Link>
        <span>/</span>
        <Link href="/dashboard/users" className="hover:text-ink transition-colors">
          User Management
        </Link>
        <span>/</span>
        <span className="text-ink font-medium truncate max-w-[180px]" title={profile.name || profile.email}>
          {profile.name || profile.email || "User"}
        </span>
      </nav>

      <Link
        href="/dashboard/users"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-ink mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to User Management
      </Link>

      <div className="rounded-xl border border-border bg-surface overflow-hidden">
        {/* User info */}
        <div className="p-6 border-b border-border">
          <div className="flex flex-col sm:flex-row sm:items-start gap-4">
            <div className="w-16 h-16 rounded-xl bg-accent/20 text-accent flex items-center justify-center font-bold text-xl shrink-0 overflow-hidden">
              {profile.image ? (
                <img src={profile.image} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                (profile.name || profile.email || "?").charAt(0).toUpperCase()
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-xl font-bold text-ink">{profile.name || "—"}</h1>
              <a
                href={`mailto:${profile.email}`}
                className="inline-flex items-center gap-1.5 text-muted text-sm hover:text-accent transition-colors mt-0.5"
              >
                <Mail className="w-4 h-4" />
                {profile.email}
              </a>
              {profile.createdAt && (
                <p className="inline-flex items-center gap-1.5 text-muted text-xs mt-2">
                  <Clock className="w-3.5 h-3.5" />
                  Member since {formatDate(profile.createdAt)}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-2 mt-3">
                {profile.package && (
                  <span
                    className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${
                      profile.package.isTrial
                        ? "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400"
                        : "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400"
                    }`}
                  >
                    {profile.package.name}
                    {profile.trialEndsAt && ` · Ends ${formatDate(profile.trialEndsAt)}`}
                  </span>
                )}
                <span
                  className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${
                    profile.role === "admin"
                      ? "bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400"
                      : "bg-subtle text-muted"
                  }`}
                >
                  {profile.role || "user"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Package management */}
        <div className="p-6 border-b border-border">
          <h2 className="flex items-center gap-2 text-sm font-bold text-ink uppercase tracking-wider mb-4">
            <Package className="w-4 h-4" /> Package management
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-ink mb-1.5">Package</label>
              <select
                value={form.packageId}
                onChange={(e) => setForm((f) => ({ ...f, packageId: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-ink text-sm focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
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
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={setAsTrial}
                className="text-amber-700 dark:text-amber-400 border-amber-300 dark:border-amber-700"
              >
                Set as trial ({TRIAL_DAYS} days)
              </Button>
            )}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-ink mb-1.5">
                <Calendar className="w-4 h-4" /> Trial ends at
              </label>
              <input
                type="date"
                value={form.trialEndsAt}
                onChange={(e) => setForm((f) => ({ ...f, trialEndsAt: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-ink text-sm focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
              />
              <p className="text-xs text-muted mt-1">Leave empty if not on trial or for no end date.</p>
            </div>
          </div>
        </div>

        {/* AI Wallet */}
        <div className="p-6 border-b border-border">
          <h2 className="flex items-center gap-2 text-sm font-bold text-ink uppercase tracking-wider mb-4">
            <Coins className="w-4 h-4" /> AI tokens
          </h2>
          <p className="text-sm text-muted mb-3">
            Current balance: <strong className="text-ink">{profile.aiTokens ?? 50}</strong> tokens (10 per AI use; 50 = 5 free uses).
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
              className="w-24 px-3 py-2 rounded-lg border border-border bg-surface text-ink text-sm focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
            />
            <span className="text-sm text-muted">Set balance</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setForm((f) => ({ ...f, aiTokens: Math.max(0, (Number(f.aiTokens) || 0) + 50) }))}
              className="inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Add 50
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setForm((f) => ({ ...f, aiTokens: Math.max(0, (Number(f.aiTokens) || 0) - 10) }))}
              className="inline-flex items-center gap-1.5"
            >
              <Minus className="w-3.5 h-3.5" /> Remove 10
            </Button>
          </div>
        </div>

        {/* Role */}
        <div className="p-6 border-b border-border">
          <h2 className="flex items-center gap-2 text-sm font-bold text-ink uppercase tracking-wider mb-4">
            <User className="w-4 h-4" /> Role
          </h2>
          <select
            value={form.role}
            onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
            className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-ink text-sm focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
          >
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        <div className="p-6">
          <Button onClick={handleSave} disabled={saving} className="w-full sm:w-auto min-w-[120px]">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save changes"}
          </Button>
        </div>
      </div>
    </div>
  );
}
