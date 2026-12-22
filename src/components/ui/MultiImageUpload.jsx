'use client';

import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { api } from "@/lib/api";
import { MAX_UPLOAD_BYTES, MAX_UPLOAD_SIZE_MB } from "@/lib/image-upload-limits";

const ALLOWED_IMAGE_TYPES = "image/jpeg,image/png,image/webp,image/gif";
const MAX_IMAGES = 6;

export function MultiImageUpload({
  portfolioId,
  value = [],
  onChange,
  kind = "project-gallery",
  label = "Gallery Images",
  hint,
  max = MAX_IMAGES,
  onError,
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const images = Array.isArray(value) ? value.filter(Boolean) : [];
  // Uploads take seconds; the parent form may have changed by the time they finish
  const latestRef = useRef({ images, onChange });
  latestRef.current = { images, onChange };

  const handleFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    if (!portfolioId) {
      onError?.("Save your portfolio before uploading images.", "error");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    const remaining = max - images.length;
    if (remaining <= 0) {
      onError?.(`Maximum ${max} images allowed.`, "error");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    setUploading(true);
    const uploaded = [];

    try {
      for (const file of files.slice(0, remaining)) {
        if (file.size > MAX_UPLOAD_BYTES) {
          onError?.(`Each image must be under ${MAX_UPLOAD_SIZE_MB}MB.`, "error");
          continue;
        }
        const fd = new FormData();
        fd.append("file", file);
        fd.append("kind", kind);
        const { data } = await api.post(`/api/portfolios/${portfolioId}/upload-image`, fd);
        if (data?.url) uploaded.push(data.url);
      }
    } catch (err) {
      onError?.(err?.response?.data?.error || "Upload failed.", "error");
    } finally {
      // Keep the images that made it even if a later one failed
      if (uploaded.length) {
        const { images: current, onChange: notify } = latestRef.current;
        notify?.([...current, ...uploaded].slice(0, max));
      }
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const removeAt = (index) => {
    onChange?.(images.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-[13px] font-medium text-slate-700 dark:text-slate-300">
          {label}
        </label>
      )}
      <div className="flex flex-wrap gap-2">
        {images.map((url, index) => (
          <div
            key={`${url}-${index}`}
            className="relative w-20 h-20 rounded-xl overflow-hidden border border-slate-200 dark:border-white/[0.1]"
          >
            <img src={url} alt="" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => removeAt(index)}
              className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white flex items-center justify-center"
              aria-label="Remove image"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}
        {images.length < max && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="w-20 h-20 rounded-xl border-2 border-dashed border-slate-200 dark:border-white/[0.12] flex flex-col items-center justify-center text-slate-400 hover:border-violet-400 hover:text-violet-500 transition-colors disabled:opacity-60"
          >
            {uploading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <ImagePlus className="w-5 h-5" />
                <span className="text-[10px] mt-1 font-medium">Add</span>
              </>
            )}
          </button>
        )}
      </div>
      {hint && <p className="text-[11px] text-slate-400 dark:text-slate-500">{hint}</p>}
      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED_IMAGE_TYPES}
        multiple
        className="sr-only"
        onChange={handleFiles}
        disabled={uploading}
      />
    </div>
  );
}

export default MultiImageUpload;
