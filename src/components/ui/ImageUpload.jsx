'use client';

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { api } from "@/lib/api";
import { useToastOptional } from "@/components/ui/toast";
import { MAX_UPLOAD_BYTES, MAX_UPLOAD_SIZE_MB } from "@/lib/image-upload-limits";

const ALLOWED_IMAGE_TYPES = "image/jpeg,image/png,image/webp,image/gif,image/svg+xml";

/**
 * Reusable per-entry image / logo uploader for portfolio section forms.
 *
 * Uploads to /api/portfolios/{portfolioId}/upload-image and calls onChange(url)
 * with the stored URL. The URL is persisted by the parent form on save.
 *
 * @param {object}   props
 * @param {string}   props.portfolioId      Owning portfolio id (required to upload).
 * @param {string}   props.value            Current image URL.
 * @param {(url: string) => void} props.onChange  Called with the new URL ("" when removed).
 * @param {string}  [props.kind]            Upload kind (e.g. "education-logo").
 * @param {string}  [props.label]           Field label.
 * @param {string}  [props.hint]            Helper text under the label.
 * @param {"circle"|"rounded"} [props.shape]  Preview shape. Default "rounded".
 * @param {React.ComponentType} [props.icon] Placeholder icon. Default ImagePlus.
 * @param {(msg: string, type: string) => void} [props.onError]  Toast callback for errors.
 * @param {string}  [props.autoLookupFrom]  Company/org name — auto-fetch logo when empty.
 * @param {string}  [props.autoLookupDomain] Optional domain override for logo lookup.
 * @param {"company"|"education"} [props.logoLookup] Logo resolver (default: company).
 */
export function ImageUpload({
  portfolioId,
  value,
  onChange,
  kind = "image",
  label = "Logo",
  hint,
  shape = "rounded",
  icon: Icon = ImagePlus,
  onError,
  autoLookupFrom = "",
  autoLookupDomain = "",
  logoLookup = "company",
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [lookingUp, setLookingUp] = useState(false);
  const lookupRequestRef = useRef(0);
  const removedForRef = useRef("");
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const toast = useToastOptional();
  // Callers without onError still need to see why an upload failed
  const reportError = (msg) => (onError ? onError(msg, "error") : toast?.show(msg, "error"));

  const shapeClass = shape === "circle" ? "rounded-full" : "rounded-xl";
  const showLabel = label && label.toLowerCase() !== "upload";

  useEffect(() => {
    const company = autoLookupFrom?.trim();
    if (!company || value || uploading) return;
    // The user removed the logo for this name — don't fetch it straight back
    if (removedForRef.current === company) return;

    const requestId = ++lookupRequestRef.current;
    const timer = setTimeout(async () => {
      setLookingUp(true);
      try {
        const params = new URLSearchParams();
        if (logoLookup === "education") {
          params.set("institution", company);
        } else {
          params.set("company", company);
        }
        if (autoLookupDomain?.trim()) params.set("domain", autoLookupDomain.trim());
        const endpoint =
          logoLookup === "education" ? "/api/education-logo" : "/api/company-logo";
        const { data } = await api.get(`${endpoint}?${params}`);
        if (requestId !== lookupRequestRef.current) return;
        if (data?.url) onChangeRef.current?.(data.url);
      } catch {
        // Silent — user can still upload manually.
      } finally {
        if (requestId === lookupRequestRef.current) setLookingUp(false);
      }
    }, 700);

    return () => {
      clearTimeout(timer);
    };
  }, [autoLookupFrom, autoLookupDomain, value, uploading, logoLookup]);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_UPLOAD_BYTES) {
      reportError(`Image must be under ${MAX_UPLOAD_SIZE_MB}MB.`);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    if (!portfolioId) {
      reportError("Save your portfolio before uploading images.");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      if (kind === "portfolio-logo") {
        const { data } = await api.post(`/api/portfolios/${portfolioId}/upload-logo`, fd);
        if (data?.url) onChangeRef.current?.(data.url);
        else reportError("Upload failed.");
      } else {
        fd.append("kind", kind);
        const { data } = await api.post(`/api/portfolios/${portfolioId}/upload-image`, fd);
        if (data?.url) onChangeRef.current?.(data.url);
        else reportError("Upload failed.");
      }
    } catch (err) {
      reportError(err?.response?.data?.error || "Upload failed.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      {showLabel && (
        <label className="block text-xs font-semibold text-ink/75">
          {label}
        </label>
      )}
      <div className="flex items-center gap-3.5">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading || lookingUp}
          className={`relative w-[72px] h-[72px] shrink-0 overflow-hidden border border-[#dfe3ef] dark:border-[#30374b] bg-white dark:bg-[#171c2c] flex items-center justify-center text-[#9299b6] hover:border-accent hover:text-accent hover:bg-accent-soft/30 transition-colors disabled:opacity-60 ${shapeClass}`}
        >
          {value ? (
            <img
              src={value}
              alt={label}
              className={`w-full h-full ${
                kind === "portfolio-logo" || kind === "education-logo"
                  ? "object-contain p-1"
                  : "object-cover"
              }`}
            />
          ) : (
            <Icon className="w-6 h-6" />
          )}
          {(uploading || lookingUp) && (
            <span className="absolute inset-0 flex items-center justify-center bg-black/40">
              <Loader2 className="w-5 h-5 text-white animate-spin" />
            </span>
          )}
        </button>

        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading || lookingUp}
              className="inline-flex min-h-9 items-center rounded-lg border border-[#dfe3ef] dark:border-[#30374b] bg-white dark:bg-[#171c2c] px-3 text-[13px] font-semibold text-accent hover:border-accent/50 hover:bg-accent-soft/40 transition-colors disabled:opacity-60"
            >
              {uploading ? "Uploading…" : lookingUp ? "Finding logo…" : value ? "Change image" : "Choose image"}
            </button>
            {value && !uploading && !lookingUp && (
              <button
                type="button"
                onClick={() => {
                  removedForRef.current = autoLookupFrom?.trim() || "";
                  onChange?.("");
                }}
                className="inline-flex min-h-9 items-center gap-1 text-[12px] font-medium text-muted hover:text-danger transition-colors"
              >
                <X className="w-3 h-3" /> Remove
              </button>
            )}
          </div>
          {hint && <p className="text-[11.5px] text-muted leading-relaxed">{hint}</p>}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED_IMAGE_TYPES}
        className="sr-only"
        onChange={handleFile}
        disabled={uploading}
      />
    </div>
  );
}

export default ImageUpload;
