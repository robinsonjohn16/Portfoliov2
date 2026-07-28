'use client';

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, RotateCcw, Save } from "lucide-react";
import TemplateCustomizationFields from "@/components/ui/TemplateCustomizationFields";
import { useDashboard } from "../DashboardContext";
import { LoadingPage } from "@/components/ui/Loading";
import { dashBtnPrimary, dashBtnSecondary } from "@/components/dashboard/ui";
import {
  buildColorPresetPatch,
  getCustomizationOverrides,
  getEffectiveCustomization,
} from "@/lib/template-customization";

function parsePxNumber(value, fallback) {
  if (value == null || value === "") return fallback;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  const n = parseInt(String(value), 10);
  return Number.isFinite(n) ? n : fallback;
}

function syncShapeControls(customization, setRadius, setBlur) {
  const c = customization || {};
  setRadius(parsePxNumber(c.borderRadius, 16));
  setBlur(parsePxNumber(c.glassBlur, 18));
}

export default function CustomizePage() {
  const { primaryPortfolio, loadingPortfolios, showToast } = useDashboard();
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [radius, setRadius] = useState(16);
  const [blur, setBlur] = useState(18);
  const iframeRef = useRef(null);

  const load = useCallback(async () => {
    if (!primaryPortfolio?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}`);
      if (!res.ok) throw new Error("Failed to load");
      const data = await res.json();
      setPortfolio(data.portfolio);
      syncShapeControls(data.portfolio?.customization, setRadius, setBlur);
    } catch {
      showToast?.("Could not load customization", "error");
    } finally {
      setLoading(false);
    }
  }, [primaryPortfolio?.id, showToast]);

  useEffect(() => {
    if (!loadingPortfolios) load();
  }, [loadingPortfolios, load]);

  useEffect(() => {
    if (!portfolio) return;
    const payload = {
      type: "PREVIEW_UPDATE",
      portfolio,
      customization: portfolio.customization,
      machineName: portfolio.machineName ?? "elegance",
    };
    iframeRef.current?.contentWindow?.postMessage(payload, window.location.origin);
  }, [portfolio]);

  useEffect(() => {
    const handler = (e) => {
      if (e.origin !== window.location.origin) return;
      if (e.data?.type !== "PREVIEW_READY" || !portfolio) return;
      e.source?.postMessage(
        {
          type: "PREVIEW_UPDATE",
          portfolio,
          customization: portfolio.customization,
          machineName: portfolio.machineName ?? "elegance",
        },
        window.location.origin
      );
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, [portfolio]);

  const fields = portfolio?.templateCustomizationFields || portfolio?.customizationFields || [];
  const colorPresets = Array.isArray(portfolio?.templateColorPresets)
    ? portfolio.templateColorPresets
    : [];

  const values = portfolio?.customization || {};

  const onFieldChange = (key, value) => {
    setPortfolio((p) => ({
      ...p,
      customization: { ...(p.customization || {}), [key]: value },
    }));
  };

  const applyPreset = (preset) => {
    const patch = buildColorPresetPatch(preset, fields);
    if (!Object.keys(patch).length) {
      showToast?.("This palette has no colors to apply", "error");
      return;
    }
    setPortfolio((p) => ({
      ...p,
      customization: { ...(p.customization || {}), ...patch },
    }));
  };

  const isPresetActive = (preset) => {
    const patch = buildColorPresetPatch(preset, fields);
    const keys = Object.keys(patch);
    if (!keys.length) return false;
    return keys.every((key) => String(values[key] ?? "").toLowerCase() === String(patch[key] ?? "").toLowerCase());
  };

  const handleSave = async () => {
    if (!portfolio?.id) return;
    setSaving(true);
    try {
      const customization = {
        ...(portfolio.customization || {}),
        ...getCustomizationOverrides(
          portfolio.customization || {},
          {},
          fields
        ),
        borderRadius: `${radius}px`,
        glassBlur: blur,
      };
      const res = await fetch(`/api/portfolios/${portfolio.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customization }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Save failed");
      setPortfolio(data.portfolio || { ...portfolio, customization });
      showToast?.("Theme saved", "success");
    } catch (err) {
      showToast?.(err?.message || "Could not save theme", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    if (!portfolio) return;
    const defaults = getEffectiveCustomization(
      portfolio.templateDefaultCustomization || {},
      {},
      fields
    );
    setPortfolio((p) => ({ ...p, customization: { ...defaults } }));
    syncShapeControls(defaults, setRadius, setBlur);
    showToast?.("Reset to template defaults", "success");
  };

  const previewBg = values.background || values.bg || "#f7f8fd";

  if (loadingPortfolios || loading) return <LoadingPage message="Loading customization…" />;

  if (!primaryPortfolio) {
    return (
      <div className="builder-card p-10 text-center">
        <h2 className="text-[18px] font-bold text-ink">No portfolio yet</h2>
        <p className="text-[13px] text-muted mt-2">Create a portfolio to customize its theme.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-5 items-start">
      <div className="flex flex-col gap-[18px]">
        {colorPresets.length > 0 && (
          <div className="builder-card p-6">
            <div className="text-[15px] font-bold text-ink">Palette</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4">
              {colorPresets.map((preset) => {
                const colors = Object.values(preset?.customization || {}).filter(
                  (v) => typeof v === "string" && v.startsWith("#")
                );
                const c1 = colors[0] || "#5b6ef5";
                const c2 = colors[1] || "#c8a9f2";
                const c3 = colors[2] || "#f1f2f9";
                const active = isPresetActive(preset);
                return (
                  <button
                    key={preset.id || preset.name}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    aria-pressed={active}
                    className={`rounded-[14px] border p-2.5 builder-glass transition-colors cursor-pointer ${
                      active
                        ? "border-accent ring-2 ring-accent/25"
                        : "border-white/80 dark:border-white/[0.12] hover:border-accent/50"
                    }`}
                  >
                    <div className="flex gap-1 pointer-events-none">
                      <div className="flex-1 h-[30px] rounded-md" style={{ background: c1 }} />
                      <div className="flex-1 h-[30px] rounded-md" style={{ background: c2 }} />
                      <div className="flex-1 h-[30px] rounded-md" style={{ background: c3 }} />
                    </div>
                    <div className={`text-[11px] font-bold mt-2 text-center truncate pointer-events-none ${active ? "text-accent" : "text-muted"}`}>
                      {preset.name || "Preset"}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="builder-card p-6">
          <div className="text-[15px] font-bold text-ink mb-4">Shape & feel</div>
          <div className="space-y-4">
            <div className="builder-well !rounded-[16px] p-3.5">
              <div className="flex justify-between text-[12px] font-semibold text-muted mb-2.5">
                <span>Corner radius</span>
                <span className="text-ink tabular-nums">{radius}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={34}
                value={radius}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setRadius(v);
                  onFieldChange("borderRadius", v);
                }}
                className="builder-range w-full"
                style={{ "--range-progress": `${(radius / 34) * 100}%` }}
              />
            </div>
            <div className="builder-well !rounded-[16px] p-3.5">
              <div className="flex justify-between text-[12px] font-semibold text-muted mb-2.5">
                <span>Glass blur</span>
                <span className="text-ink tabular-nums">{blur}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={40}
                value={blur}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setBlur(v);
                  onFieldChange("glassBlur", v);
                }}
                className="builder-range w-full"
                style={{ "--range-progress": `${(blur / 40) * 100}%` }}
              />
            </div>
          </div>
        </div>

        <div className="builder-card p-6">
          <TemplateCustomizationFields
            fields={fields}
            values={values}
            onChange={onFieldChange}
            title="Template fields"
            description="Controls from your active template manifest."
          />
          {!fields.length && (
            <p className="text-[13px] text-muted mt-2">
              This template has no custom fields yet. Palette presets and shape controls still apply.
            </p>
          )}
        </div>

        <div className="flex gap-2.5">
          <button type="button" onClick={handleSave} disabled={saving} className={dashBtnPrimary}>
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save theme
          </button>
          <button
            type="button"
            onClick={handleReset}
            className={dashBtnSecondary}
            title="Restore this template's default colors and settings"
          >
            <RotateCcw className="w-4 h-4" />
            Reset to defaults
          </button>
        </div>
      </div>

      <div className="builder-card p-[18px] sticky top-4">
        <div className="flex items-center px-1.5 pb-3.5">
          <div className="text-[13px] font-bold text-ink">Live preview</div>
          <div className="flex-1" />
          <div className="text-[12px] font-semibold text-muted">
            {portfolio?.machineName || "template"}
          </div>
        </div>
        <div
          className="rounded-[18px] overflow-hidden border border-[#edeef7] dark:border-white/10 min-h-[420px]"
          style={{ background: previewBg }}
        >
          <iframe
            ref={iframeRef}
            src="/preview"
            title="theme-preview"
            className="w-full h-[480px] border-0 bg-white"
          />
        </div>
      </div>
    </div>
  );
}
