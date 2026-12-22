'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  Upload,
  FileJson,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Save,
  RefreshCw,
  Palette,
  ChevronRight,
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  Code2,
} from "lucide-react";
import Link from "next/link";
import { LoadingPage } from "@/components/ui/Loading";
import TemplateCustomizationFields from "@/components/ui/TemplateCustomizationFields";
import { useDashboard } from "../../DashboardContext";
import {
  DashCard,
  DashPageHeader,
  dashBtnPrimary,
  dashBtnSecondary,
  dashInput,
  dashBadge,
} from "@/components/dashboard/ui";

const MANIFEST_PLACEHOLDER = `{
  "defaultCustomization": {
    "backgroundColor": "#FBFBF9",
    "textColor": "#121212"
  },
  "customizationFields": [
    {
      "key": "backgroundColor",
      "label": "Background Color",
      "type": "color",
      "group": "Colors",
      "description": "Main page background",
      "defaultValue": "#FBFBF9"
    }
  ],
  "colorPresets": [
    {
      "id": "paper",
      "name": "Paper",
      "customization": {
        "backgroundColor": "#FBFBF9",
        "textColor": "#121212"
      }
    }
  ]
}`;

function StatusBadge({ configured, hasComponent }) {
  if (!hasComponent) {
    return (
      <span className={`${dashBadge} gap-1 bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-200/80 dark:border-rose-500/25`}>
        <AlertCircle className="w-3 h-3" /> No code
      </span>
    );
  }
  if (configured) {
    return (
      <span className={`${dashBadge} gap-1 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-500/25`}>
        <CheckCircle2 className="w-3 h-3" /> Ready
      </span>
    );
  }
  return (
    <span className={`${dashBadge} gap-1 bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-200/80 dark:border-amber-500/25`}>
      <AlertCircle className="w-3 h-3" /> Incomplete
    </span>
  );
}

function buildManifestFromTemplate(full) {
  if (!full) return "";
  const payload = {
    defaultCustomization: full.defaultCustomization || {},
    customizationFields: full.customizationFields || [],
    colorPresets: full.colorPresets || [],
  };
  if (!Object.keys(payload.defaultCustomization).length && !payload.customizationFields.length) {
    return "";
  }
  return JSON.stringify(payload, null, 2);
}

export default function AdminTemplateSetupPage() {
  const router = useRouter();
  const { user, isAdmin, showToast } = useDashboard();

  const [loading, setLoading] = useState(true);
  const [templates, setTemplates] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const loadingIdRef = useRef("");
  const [displayName, setDisplayName] = useState("");
  const [machineName, setMachineName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [order, setOrder] = useState("0");
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [manifestJson, setManifestJson] = useState("");
  const [validating, setValidating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [validation, setValidation] = useState(null);
  const [previewValues, setPreviewValues] = useState({});
  const [creating, setCreating] = useState(false);

  const loadStatus = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/templates/registered");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load");
      setTemplates(data.templates || []);
    } catch (err) {
      showToast(err.message || "Failed to load templates.", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (user && !isAdmin) {
      router.replace("/dashboard/overview");
      return;
    }
    if (isAdmin) loadStatus();
  }, [user, isAdmin, router, loadStatus]);

  const selectedMeta = useMemo(
    () => templates.find((t) => t.id === selectedId),
    [templates, selectedId]
  );

  async function loadFullTemplate(id) {
    const res = await fetch("/api/admin/templates");
    const data = await res.json();
    const targetId = String(id);
    return (data.templates || []).find((t) => String(t._id) === targetId);
  }

  async function selectTemplate(item) {
    loadingIdRef.current = item.id;
    setSelectedId(item.id);
    setCreating(false);
    setMachineName(item.machineName);
    setDisplayName(item.name || item.machineName);
    setDescription(item.description || "");
    setImage(item.image || "");
    setOrder(String(item.order ?? 0));
    setIsDarkMode(Boolean(item.isDarkMode));
    setValidation(null);
    setManifestJson("");

    try {
      const full = await loadFullTemplate(item.id);
      // Another template was opened meanwhile — its form must not get this manifest
      if (loadingIdRef.current !== item.id) return;
      if (full) {
        const json = buildManifestFromTemplate(full);
        if (json) {
          setManifestJson(json);
          setPreviewValues(full.defaultCustomization || {});
        }
      }
    } catch {
      /* ignore */
    }
  }

  function startCreate() {
    loadingIdRef.current = "";
    setCreating(true);
    setSelectedId("");
    setMachineName("");
    setDisplayName("");
    setDescription("");
    setImage("");
    setOrder(String(templates.length));
    setIsDarkMode(false);
    setManifestJson("");
    setValidation(null);
    setPreviewValues({});
  }

  async function handleFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      setManifestJson(text);
      setValidation(null);
      showToast(`Loaded ${file.name}`, "success");
    } catch {
      showToast("Could not read file.", "error");
    }
    e.target.value = "";
  }

  async function handleValidate() {
    const mn = machineName.trim().toLowerCase();
    if (!mn) {
      showToast("Machine name is required.", "error");
      return;
    }
    if (!manifestJson.trim()) {
      showToast("Paste or upload manifest JSON.", "error");
      return;
    }

    setValidating(true);
    setValidation(null);
    try {
      let manifest;
      try {
        manifest = JSON.parse(manifestJson);
      } catch {
        showToast("Invalid JSON syntax.", "error");
        return;
      }

      const res = await fetch("/api/admin/templates/setup-customization", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ machineName: mn, manifest }),
      });
      const data = await res.json();

      setValidation(data);
      if (data.normalized?.defaultCustomization) {
        setPreviewValues(data.normalized.defaultCustomization);
      }

      if (data.ok) {
        showToast(`Valid — ${data.keyCount} keys, ${data.fieldCount} fields.`, "success");
      } else {
        showToast("Validation failed — see errors below.", "error");
      }
    } catch {
      showToast("Validation request failed.", "error");
    } finally {
      setValidating(false);
    }
  }

  async function handleSave() {
    const mn = machineName.trim().toLowerCase();
    if (!displayName.trim() || !mn) {
      showToast("Name and machine name are required.", "error");
      return;
    }

    setSaving(true);
    try {
      let manifest;
      if (manifestJson.trim()) {
        try {
          manifest = JSON.parse(manifestJson);
        } catch {
          showToast("Invalid JSON syntax.", "error");
          return;
        }
      }

      const meta = {
        name: displayName.trim(),
        machineName: mn,
        description: description.trim(),
        image: image.trim(),
        order: order === "" ? 0 : Number(order),
        isDarkMode,
      };

      if (creating) {
        const body = { ...meta };
        if (manifest) body.manifest = manifest;

        const res = await fetch("/api/admin/templates", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const data = await res.json();

        if (!res.ok) {
          showToast(data.error || "Create failed.", "error");
          return;
        }

        if (data.warning) showToast(data.warning, "error");
        const presetCount = data.template?.colorPresets?.length ?? data.presetCount ?? 0;
        showToast(
          `Created "${mn}" — ${presetCount} color preset${presetCount === 1 ? "" : "s"} saved.`,
          "success"
        );
        setCreating(false);
        await loadStatus();
        const newId = data.template?._id;
        if (newId) {
          await selectTemplate({ ...meta, id: newId });
        }
        return;
      }

      if (!selectedId) {
        showToast("Select a template first.", "error");
        return;
      }

      const originalMachine = selectedMeta?.machineName;
      const machineNameChanged = originalMachine && originalMachine !== mn;

      // Manifest + unchanged machineName → setup-customization upsert (reliable preset write)
      if (manifest && !machineNameChanged) {
        const res = await fetch("/api/admin/templates/setup-customization", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...meta, manifest }),
        });
        const data = await res.json();

        if (!res.ok) {
          if (data.errors?.length) {
            setValidation({ ok: false, errors: data.errors, warnings: data.warnings || [] });
          }
          showToast(data.error || "Save failed.", "error");
          return;
        }

        if (data.warning) showToast(data.warning, "error");
        const presetCount = data.presetCount ?? (data.template?.colorPresets?.length ?? 0);
        const manifestPresetCount = Array.isArray(manifest?.colorPresets)
          ? manifest.colorPresets.length
          : 0;
        if (manifestPresetCount > 0 && presetCount === 0) {
          showToast(
            "Presets were not saved. Each preset needs id, name, and all color keys. Minimum 6 presets.",
            "error"
          );
          return;
        }
        showToast(
          `Updated "${mn}" — ${presetCount} color preset${presetCount === 1 ? "" : "s"} saved.`,
          "success"
        );
        setValidation({
          ok: true,
          errors: [],
          warnings: [],
          keyCount: data.keyCount ?? Object.keys(data.template?.defaultCustomization || {}).length,
          fieldCount: data.fieldCount ?? (data.template?.customizationFields || []).length,
          presetCount,
        });
        await loadStatus();
        const full = await loadFullTemplate(selectedId);
        if (full) {
          const json = buildManifestFromTemplate(full);
          if (json) {
            setManifestJson(json);
            setPreviewValues(full.defaultCustomization || {});
          }
        }
        return;
      }

      const patchBody = { ...meta };
      if (manifest) patchBody.manifest = manifest;

      const res = await fetch(`/api/admin/templates/${selectedId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patchBody),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.errors?.length) {
          setValidation({ ok: false, errors: data.errors, warnings: data.warnings || [] });
        }
        showToast(data.error || "Save failed.", "error");
        return;
      }
      if (data.warning) showToast(data.warning, "error");
      const presetCount = data.presetCount ?? (data.template?.colorPresets?.length ?? 0);
      const manifestPresetCount = Array.isArray(manifest?.colorPresets)
        ? manifest.colorPresets.length
        : 0;
      if (manifestPresetCount > 0 && presetCount === 0) {
        showToast(
          "Presets were not saved. Ensure each preset has id, name, and every color key. Need at least 6 presets.",
          "error"
        );
        return;
      }
      showToast(
        `Updated "${mn}" — ${presetCount} color preset${presetCount === 1 ? "" : "s"} saved.`,
        "success"
      );
      setValidation({
        ok: true,
        errors: [],
        warnings: [],
        keyCount: Object.keys(data.template?.defaultCustomization || {}).length,
        fieldCount: (data.template?.customizationFields || []).length,
        presetCount,
      });
      await loadStatus();
      const full = await loadFullTemplate(selectedId);
      if (full) {
        const json = buildManifestFromTemplate(full);
        if (json) {
          setManifestJson(json);
          setPreviewValues(full.defaultCustomization || {});
        }
      }
    } catch {
      showToast("Save failed.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!selectedId || creating) return;
    if (machineName === "elegance") {
      showToast('Cannot delete default template "elegance".', "error");
      return;
    }
    if (!window.confirm(`Delete template "${machineName}" from the database?`)) return;

    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/templates/${selectedId}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Delete failed.", "error");
        return;
      }
      showToast(`Deleted "${machineName}".`, "success");
      setSelectedId("");
      setCreating(false);
      await loadStatus();
    } catch {
      showToast("Delete failed.", "error");
    } finally {
      setDeleting(false);
    }
  }

  async function moveTemplate(index, direction) {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= templates.length) return;

    const reordered = [...templates];
    const [item] = reordered.splice(index, 1);
    reordered.splice(nextIndex, 0, item);

    const items = reordered.map((t, i) => ({ id: t.id, order: i }));

    try {
      const res = await fetch("/api/admin/templates/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      if (!res.ok) {
        const data = await res.json();
        showToast(data.error || "Reorder failed.", "error");
        return;
      }
      await loadStatus();
    } catch {
      showToast("Reorder failed.", "error");
    }
  }

  if (!user || loading) return <LoadingPage />;

  const panelOpen = Boolean(selectedId) || creating;

  return (
    <div className="space-y-6 md:space-y-8 pb-10 w-full max-w-[1200px]">
      <div>
        <div className="flex items-center gap-2 text-[12px] text-slate-500 dark:text-slate-400 mb-2">
          <Link href="/dashboard/templates" className="hover:text-accent transition-colors">
            Templates
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-slate-700 dark:text-slate-300">Template management</span>
        </div>
        <DashPageHeader
          showTitle
          title="Template management"
          description={
            <>
              Templates live in the database — name, machine name, preview image, sort order, dark mode,
              customization defaults, fields, and color presets. Portfolios resolve{" "}
              <code className="text-[12px] bg-accent-soft dark:bg-accent-muted text-accent px-1.5 py-0.5 rounded-lg">
                templateId
              </code>{" "}
              from MongoDB; missing template or missing React component returns 404.
            </>
          }
          className="mb-0"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-5 md:gap-6">
        <DashCard padding={false} className="h-fit overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 dark:border-white/[0.06] flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
              Database templates
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={startCreate}
                className="p-1.5 rounded-xl text-slate-400 hover:text-accent hover:bg-accent-soft dark:hover:bg-accent-muted transition-colors"
                title="Add template"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={loadStatus}
                className="p-1.5 rounded-xl text-slate-400 hover:text-accent hover:bg-accent-soft dark:hover:bg-accent-muted transition-colors"
                title="Refresh"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          <ul className="divide-y divide-slate-100 dark:divide-white/[0.04]">
            {templates.map((item, index) => (
              <li key={item.id} className="flex items-stretch">
                <div className="flex flex-col border-r border-slate-100 dark:border-white/[0.04]">
                  <button
                    type="button"
                    onClick={() => moveTemplate(index, -1)}
                    disabled={index === 0}
                    className="px-1.5 py-1 text-slate-400 hover:text-accent disabled:opacity-30"
                    title="Move up"
                  >
                    <ChevronUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveTemplate(index, 1)}
                    disabled={index === templates.length - 1}
                    className="px-1.5 py-1 text-slate-400 hover:text-accent disabled:opacity-30"
                    title="Move down"
                  >
                    <ChevronDown className="w-3 h-3" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => selectTemplate(item)}
                  className={`flex-1 text-left px-3 py-3.5 transition-colors ${
                    selectedId === item.id && !creating
                      ? "bg-accent-soft/80 dark:bg-accent-muted/60"
                      : "hover:bg-slate-50 dark:hover:bg-white/[0.03]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-mono text-[13px] font-semibold text-slate-900 dark:text-white">
                      {item.machineName}
                    </span>
                    <StatusBadge configured={item.isConfigured} hasComponent={item.hasComponent} />
                  </div>
                  <p className="text-[11px] text-slate-500 truncate">{item.name}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    {item.defaultKeyCount} keys · {item.fieldCount} fields · {item.presetCount} presets
                  </p>
                </button>
              </li>
            ))}
          </ul>
          {templates.length === 0 && (
            <p className="px-4 py-6 text-center text-[12px] text-slate-500">
              No templates in database. Click + to add one.
            </p>
          )}
          <div className="px-4 py-3 border-t border-slate-100 dark:border-white/[0.06] text-[11px] text-slate-500 leading-relaxed">
            <Code2 className="w-3.5 h-3.5 inline mr-1 -mt-0.5 text-accent" />
            React UI still requires{" "}
            <code className="text-[10px]">src/components/templates/&lt;machineName&gt;/</code> plus one
            folder in <code className="text-[10px]">src/components/templates</code>.
          </div>
        </DashCard>

        <div className="space-y-5">
          {!panelOpen ? (
            <DashCard className="border-dashed !shadow-none p-12 text-center">
              <div className="w-12 h-12 rounded-xl bg-accent-soft dark:bg-accent-muted flex items-center justify-center mx-auto mb-3 text-accent">
                <Palette className="w-6 h-6" />
              </div>
              <p className="text-slate-600 dark:text-slate-400 text-[14px]">
                Select a template or click + to create one.
              </p>
            </DashCard>
          ) : (
            <>
              <DashCard>
                <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                  <h2 className="text-[15px] font-semibold text-slate-900 dark:text-white">
                    {creating ? "New template" : (
                      <>
                        Template: <span className="font-mono text-accent">{machineName}</span>
                      </>
                    )}
                  </h2>
                  {!creating && selectedId && (
                    <button
                      type="button"
                      onClick={handleDelete}
                      disabled={deleting || machineName === "elegance"}
                      className="inline-flex items-center gap-1.5 px-3 h-8 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 text-[12px] font-medium disabled:opacity-40 transition-colors"
                    >
                      {deleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                      Delete
                    </button>
                  )}
                </div>
                {selectedMeta && !selectedMeta.hasComponent && !creating && (
                  <p className="text-rose-500 text-[12px] mb-4">
                    No React component for this machine name — live portfolios will 404 until code is added.
                  </p>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">
                      Display name
                    </label>
                    <input
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className={dashInput}
                      placeholder="Writer"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">
                      Machine name
                    </label>
                    <input
                      value={machineName}
                      onChange={(e) => setMachineName(e.target.value)}
                      disabled={!creating && machineName === "elegance"}
                      className={`${dashInput} font-mono disabled:opacity-60`}
                      placeholder="writer"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">
                      Sort order
                    </label>
                    <input
                      type="number"
                      value={order}
                      onChange={(e) => setOrder(e.target.value)}
                      className={dashInput}
                    />
                  </div>
                  <div className="flex items-end pb-1">
                    <label className="inline-flex items-center gap-2 cursor-pointer text-[13px] text-slate-700 dark:text-slate-300">
                      <input
                        type="checkbox"
                        checked={isDarkMode}
                        onChange={(e) => setIsDarkMode(e.target.checked)}
                        className="rounded border-slate-300 text-accent focus:ring-accent"
                      />
                      Dark mode template
                    </label>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">
                      Description
                    </label>
                    <input
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className={dashInput}
                      placeholder="Short description for template picker"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5">
                      Preview image URL
                    </label>
                    <input
                      value={image}
                      onChange={(e) => setImage(e.target.value)}
                      className={dashInput}
                      placeholder="https://..."
                    />
                  </div>
                </div>
              </DashCard>

              <DashCard padding={false} className="overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 dark:border-white/[0.06] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-[15px] font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                      <FileJson className="w-4 h-4 text-accent" />
                      Customization manifest
                    </h2>
                    <p className="text-[12px] text-slate-500 mt-0.5">
                      defaultCustomization, customizationFields, colorPresets
                    </p>
                  </div>
                  <label className="inline-flex cursor-pointer">
                    <input
                      type="file"
                      accept=".json,application/json"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <span className={dashBtnSecondary}>
                      <Upload className="w-3.5 h-3.5" /> Upload .json
                    </span>
                  </label>
                </div>
                <textarea
                  value={manifestJson}
                  onChange={(e) => {
                    setManifestJson(e.target.value);
                    setValidation(null);
                  }}
                  placeholder={MANIFEST_PLACEHOLDER}
                  rows={16}
                  spellCheck={false}
                  className={`${dashInput} font-mono text-[12px] rounded-none border-0 focus:ring-0 resize-y min-h-[280px]`}
                />
                <div className="px-5 py-4 border-t border-slate-100 dark:border-white/[0.06] flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleValidate}
                    disabled={validating}
                    className={dashBtnSecondary}
                  >
                    {validating ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    )}
                    Validate manifest
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className={dashBtnPrimary}
                  >
                    {saving ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Save className="w-3.5 h-3.5" />
                    )}
                    {creating ? "Create template" : "Save all changes"}
                  </button>
                </div>
              </DashCard>

              {validation && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <DashCard
                    className={
                      validation.ok
                        ? "!border-emerald-200/80 dark:!border-emerald-500/25 bg-emerald-50/50 dark:bg-emerald-500/10"
                        : "!border-rose-200/80 dark:!border-rose-500/25 bg-rose-50/50 dark:bg-rose-500/10"
                    }
                  >
                    <p
                      className={`text-[13px] font-semibold mb-2 ${
                        validation.ok ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400"
                      }`}
                    >
                      {validation.ok ? "Validation passed" : "Validation failed"}
                      {validation.keyCount != null && (
                        <span className="font-normal text-slate-600 dark:text-slate-400 ml-2">
                          {validation.keyCount} keys · {validation.fieldCount} fields
                          {validation.presetCount != null && ` · ${validation.presetCount} presets`}
                        </span>
                      )}
                    </p>
                    {validation.errors?.length > 0 && (
                      <ul className="text-[12px] text-rose-600 dark:text-rose-400 space-y-1 mb-2">
                        {validation.errors.map((err) => (
                          <li key={err}>• {err}</li>
                        ))}
                      </ul>
                    )}
                    {validation.warnings?.length > 0 && (
                      <ul className="text-[12px] text-amber-700 dark:text-amber-400 space-y-1">
                        {validation.warnings.map((w) => (
                          <li key={w}>• {w}</li>
                        ))}
                      </ul>
                    )}
                  </DashCard>
                </motion.div>
              )}

              {validation?.ok && validation.normalized?.customizationFields?.length > 0 && (
                <DashCard>
                  <h3 className="text-[15px] font-semibold text-slate-900 dark:text-white mb-1">
                    Field preview
                  </h3>
                  <p className="text-[12px] text-slate-500 mb-4">
                    How these fields will appear in the builder customization panel.
                  </p>
                  <TemplateCustomizationFields
                    fields={validation.normalized.customizationFields}
                    values={previewValues}
                    onChange={(key, value) =>
                      setPreviewValues((prev) => ({ ...prev, [key]: value }))
                    }
                    title=""
                    containerClassName="space-y-4"
                  />
                </DashCard>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
