'use client';

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save, RefreshCw } from "lucide-react";
import { LoadingPage } from "@/components/ui/Loading";
import {
  DashCard,
  DashPageHeader,
  dashBtnPrimary,
  dashBtnSecondary,
  dashInput,
  dashLabel,
} from "@/components/dashboard/ui";
import { useDashboard } from "../../DashboardContext";

export default function AdminSysConfigPage() {
  const router = useRouter();
  const { isAdmin, sessionStatus, showToast } = useDashboard();

  const [configs, setConfigs] = useState([]);
  const [draft, setDraft] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (sessionStatus === "loading") return;
    if (sessionStatus !== "authenticated" || !isAdmin) {
      router.replace("/dashboard/overview");
    }
  }, [sessionStatus, isAdmin, router]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/sysconfig");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load");
      setConfigs(data.configs || []);
      setDraft(
        Object.fromEntries((data.configs || []).map((c) => [c.key, c.value]))
      );
    } catch (err) {
      showToast?.(err.message || "Failed to load settings.", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (isAdmin) load();
  }, [isAdmin, load]);

  const dirty = configs.some((c) => String(draft[c.key]) !== String(c.value));

  const handleSave = async () => {
    const updates = configs
      .filter((c) => String(draft[c.key]) !== String(c.value))
      .map((c) => ({
        key: c.key,
        value: c.type === "number" ? Number(draft[c.key]) : draft[c.key],
      }));
    if (!updates.length) return;

    setSaving(true);
    try {
      const res = await fetch("/api/admin/sysconfig", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      showToast?.("Settings saved.", "success");
      await load();
    } catch (err) {
      showToast?.(err.message || "Save failed.", "error");
    } finally {
      setSaving(false);
    }
  };

  if (sessionStatus === "loading" || !isAdmin || loading) {
    return <LoadingPage message="Loading system settings…" />;
  }

  const groups = configs.reduce((acc, c) => {
    const g = c.group || "general";
    (acc[g] ||= []).push(c);
    return acc;
  }, {});

  return (
    <div className="w-full max-w-[1200px] space-y-6 pb-16">
      <DashPageHeader
        showTitle
        crumb="ADMIN"
        title="System settings"
        description="App-wide config stored in the database. Trial length for new signups lives here."
        actions={
          <>
            <button type="button" onClick={load} className={dashBtnSecondary} disabled={saving}>
              <RefreshCw className="w-3.5 h-3.5" />
              Reload
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={!dirty || saving}
              className={dashBtnPrimary}
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              Save
            </button>
          </>
        }
      />

      {Object.entries(groups).map(([group, items]) => (
        <DashCard key={group} className="p-5 md:p-6 space-y-5">
          <h2 className="text-[12px] font-bold uppercase tracking-[1.2px] text-muted">
            {group}
          </h2>
          {items.map((c) => (
            <div key={c.key} className="space-y-1.5">
              <label htmlFor={`cfg-${c.key}`} className={dashLabel}>
                {c.label || c.key}
              </label>
              {c.description ? (
                <p className="text-[12.5px] text-muted leading-relaxed">{c.description}</p>
              ) : null}
              <input
                id={`cfg-${c.key}`}
                type={c.type === "number" ? "number" : "text"}
                min={c.type === "number" ? 1 : undefined}
                step={c.type === "number" ? 1 : undefined}
                value={draft[c.key] ?? ""}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    [c.key]:
                      c.type === "number"
                        ? e.target.value === ""
                          ? ""
                          : Number(e.target.value)
                        : e.target.value,
                  }))
                }
                className={`${dashInput} max-w-[200px]`}
              />
              <p className="text-[11px] text-muted/80 font-mono">{c.key}</p>
            </div>
          ))}
        </DashCard>
      ))}
    </div>
  );
}
