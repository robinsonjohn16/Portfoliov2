'use client';

import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { api } from "@/lib/api";

const ALLOWED_IMAGE_TYPES = "image/jpeg,image/png,image/webp,image/gif,image/svg+xml";
const MAX_IMAGE_SIZE_MB = 5;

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
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const shapeClass = shape === "circle" ? "rounded-full" : "rounded-xl";

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
      onError?.(`Image must be under ${MAX_IMAGE_SIZE_MB}MB.`, "error");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    if (!portfolioId) {
      onError?.("Save your portfolio before uploading images.", "error");
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("kind", kind);
      const { data } = await api.post(`/api/portfolios/${portfolioId}/upload-image`, fd);
      if (data?.url) onChange?.(data.url);
      else onError?.("Upload failed.", "error");
    } catch (err) {
      onError?.(err?.response?.data?.error || "Upload failed.", "error");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-[13px] font-medium text-slate-700 dark:text-slate-300">
          {label}
        </label>
      )}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className={`relative w-16 h-16 shrink-0 overflow-hidden border-2 border-dashed border-slate-200 dark:border-white/[0.12] bg-slate-50 dark:bg-white/[0.03] flex items-center justify-center text-slate-400 dark:text-slate-500 hover:border-violet-400 dark:hover:border-violet-500/50 hover:text-violet-500 transition-colors disabled:opacity-60 ${shapeClass}`}
        >
          {value ? (
            <img src={value} alt={label} className="w-full h-full object-cover" />
          ) : (
            <Icon className="w-5 h-5" />
          )}
          {uploading && (
            <span className="absolute inset-0 flex items-center justify-center bg-black/40">
              <Loader2 className="w-5 h-5 text-white animate-spin" />
            </span>
          )}
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="text-[13px] font-semibold text-violet-600 dark:text-violet-400 hover:underline disabled:opacity-60"
            >
              {uploading ? "Uploading…" : value ? "Change" : "Upload"}
            </button>
            {value && !uploading && (
              <button
                type="button"
                onClick={() => onChange?.("")}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-slate-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 transition-colors"
              >
                <X className="w-3 h-3" /> Remove
              </button>
            )}
          </div>
          {hint && <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">{hint}</p>}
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
