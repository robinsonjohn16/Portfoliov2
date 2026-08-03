'use client';

import { useRef, useState } from "react";
import { FileX2, UploadCloud, Wand2, FileText, X, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { dashBtnSecondary } from "@/components/dashboard/ui";

const MAX_RESUME_BYTES = 5 * 1024 * 1024;
const MAX_RESUME_LABEL = "5MB";
const ACCEPT = ".pdf,.doc,.docx";

const MODES = [
  {
    id: "none",
    icon: FileX2,
    label: "None",
    description: "Type a link to a resume you host elsewhere.",
  },
  {
    id: "upload",
    icon: UploadCloud,
    label: "Upload",
    description: "Upload a PDF or Word doc you already have.",
  },
  {
    id: "generated",
    icon: Wand2,
    label: "Generate",
    description: "Build one automatically from your portfolio content.",
  },
];

function fileNameFromUrl(url) {
  if (!url) return "";
  try {
    const clean = url.split("?")[0];
    return decodeURIComponent(clean.split("/").pop() || "");
  } catch {
    return url;
  }
}

function ModeCard({ mode, active, onSelect }) {
  const Icon = mode.icon;
  return (
    <button
      type="button"
      onClick={() => onSelect(mode.id)}
      aria-pressed={active}
      className={`text-left rounded-[16px] border p-4 transition-all ${
        active
          ? "border-accent/50 ring-2 ring-accent/20 bg-accent-soft/40 dark:bg-accent-muted/20"
          : "border-border dark:border-white/[0.08] bg-subtle/40 dark:bg-white/[0.02] hover:border-accent/30"
      }`}
    >
      <div className={`w-9 h-9 rounded-[12px] flex items-center justify-center mb-3 ${
        active ? "bg-accent text-white" : "bg-white dark:bg-white/[0.06] text-muted border border-border"
      }`}>
        <Icon className="w-4 h-4" />
      </div>
      <p className="text-[13.5px] font-bold text-ink">{mode.label}</p>
      <p className="text-[12px] text-muted mt-1 leading-relaxed">{mode.description}</p>
    </button>
  );
}

function UploadPanel({ portfolioId, uploadUrl, onUploadUrlChange, showToast }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  // ponytail: original filename/size aren't persisted server-side, only the
  // stored URL — so after a reload we can only show a name derived from it.
  const [lastFile, setLastFile] = useState(null);

  const upload = async (file) => {
    if (!file) return;
    if (file.size > MAX_RESUME_BYTES) {
      showToast?.(`File must be under ${MAX_RESUME_LABEL}.`, "error");
      return;
    }
    if (!portfolioId) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const { data } = await api.post(`/api/portfolios/${portfolioId}/upload-resume`, fd);
      if (data?.url) {
        onUploadUrlChange(data.url);
        setLastFile({ name: file.name, size: file.size });
        showToast?.("Resume uploaded.", "success");
      } else {
        showToast?.("Upload failed.", "error");
      }
    } catch (err) {
      showToast?.(err?.response?.data?.error || "Upload failed.", "error");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const displayName = lastFile?.name || fileNameFromUrl(uploadUrl);
  const displaySize = lastFile ? `${(lastFile.size / (1024 * 1024)).toFixed(1)}MB` : "";

  return (
    <div className="mt-4">
      {uploadUrl && !uploading ? (
        <div className="flex items-center gap-3 rounded-[14px] border border-border dark:border-white/[0.08] bg-subtle/50 dark:bg-white/[0.02] p-3.5">
          <div className="w-10 h-10 rounded-[12px] bg-accent-soft dark:bg-accent-muted flex items-center justify-center text-accent shrink-0">
            <FileText className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-semibold text-ink truncate">{displayName || "Resume file"}</p>
            {displaySize && <p className="text-[11.5px] text-muted mt-0.5">{displaySize}</p>}
          </div>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className={`${dashBtnSecondary} !h-9 !min-h-9 text-[12px]`}
          >
            Replace
          </button>
          <button
            type="button"
            onClick={() => { onUploadUrlChange(""); setLastFile(null); }}
            className="p-2 rounded-[10px] text-muted hover:text-danger hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
            aria-label="Remove uploaded resume"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div
          onClick={() => !uploading && inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            upload(e.dataTransfer.files?.[0]);
          }}
          role="button"
          tabIndex={0}
          aria-label="Upload resume file"
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") inputRef.current?.click(); }}
          className={`rounded-[16px] border-2 border-dashed p-8 text-center cursor-pointer transition-colors ${
            dragOver
              ? "border-accent bg-accent-soft/40 dark:bg-accent-muted/20"
              : "border-[#c3c8de] dark:border-white/20 bg-subtle/30 dark:bg-white/[0.02] hover:border-accent/50"
          }`}
        >
          {uploading ? (
            <Loader2 className="w-6 h-6 mx-auto text-accent animate-spin" />
          ) : (
            <UploadCloud className="w-6 h-6 mx-auto text-muted" />
          )}
          <p className="text-[13px] font-semibold text-ink mt-3">
            {uploading ? "Uploading…" : "Drag & drop your resume, or click to browse"}
          </p>
          <p className="text-[11.5px] text-muted mt-1">PDF or Word · up to {MAX_RESUME_LABEL}</p>
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        className="sr-only"
        onChange={(e) => upload(e.target.files?.[0])}
        disabled={uploading}
      />
    </div>
  );
}

export default function ModeCards({
  mode,
  onModeChange,
  portfolioId,
  uploadUrl,
  onUploadUrlChange,
  profileResumeUrl,
  showToast,
}) {
  return (
    <div className="builder-card p-5 md:p-6">
      <div className="mb-4">
        <h2 className="text-[15px] font-bold text-ink">Resume</h2>
        <p className="text-[12.5px] text-muted mt-1">Choose how visitors get your resume.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {MODES.map((m) => (
          <ModeCard key={m.id} mode={m} active={mode === m.id} onSelect={onModeChange} />
        ))}
      </div>

      {mode === "none" && (
        <p className="mt-4 text-[12.5px] text-muted leading-relaxed">
          {profileResumeUrl
            ? <>Using the resume URL from your <span className="font-semibold text-ink">Profile</span> page: <span className="font-mono text-ink break-all">{profileResumeUrl}</span></>
            : <>No resume link set yet. Add one on the <span className="font-semibold text-ink">Profile</span> page, or switch to Upload / Generate.</>}
        </p>
      )}

      {mode === "upload" && (
        <UploadPanel
          portfolioId={portfolioId}
          uploadUrl={uploadUrl}
          onUploadUrlChange={onUploadUrlChange}
          showToast={showToast}
        />
      )}
    </div>
  );
}
