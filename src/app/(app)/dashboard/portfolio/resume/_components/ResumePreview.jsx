'use client';

import { useEffect, useRef, useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { renderResumeHtml } from "@/lib/resume/render";
import { getResumeTemplate } from "@/lib/resume/templates";
import { dashBtnSecondary } from "@/components/dashboard/ui";

// mm → px at 96dpi, matching render.js's `.page` sizing.
const PAGE_PX = {
  a4: { w: 794, h: 1123 },
  letter: { w: 816, h: 1056 },
};

/** Right pane (bottom half) — live A4/Letter preview, debounced, via the same renderer the PDF export uses. */
export default function ResumePreview({ doc, portfolio, onDownloadPdf, pdfGenerating }) {
  const [srcDoc, setSrcDoc] = useState("");
  const wrapRef = useRef(null);
  const [scale, setScale] = useState(0.3);

  const size = PAGE_PX[doc?.page?.size === "letter" ? "letter" : "a4"];
  // getResumeTemplate falls back to DEFAULT_TEMPLATE_ID on its own, so this is
  // safe even for docs saved before templateId existed.
  const template = getResumeTemplate(doc?.templateId);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        setSrcDoc(renderResumeHtml(doc, portfolio, { forPrint: false }));
      } catch {
        // ponytail: a malformed in-progress doc just skips a preview frame.
      }
    }, 300);
    return () => clearTimeout(t);
  }, [doc, portfolio]);

  useEffect(() => {
    if (!wrapRef.current) return;
    const obs = new ResizeObserver(([entry]) => {
      setScale(entry.contentRect.width / size.w);
    });
    obs.observe(wrapRef.current);
    return () => obs.disconnect();
  }, [size.w]);

  return (
    <div className="builder-card overflow-hidden">
      <div className="px-4 py-3 border-b border-border dark:border-white/[0.06] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[13px] font-bold text-ink shrink-0">Preview</span>
          <span className="text-[11px] font-semibold text-accent bg-accent-soft dark:bg-accent-muted rounded-[8px] px-2 py-0.5 truncate">
            {template.name}
          </span>
        </div>
        <button
          type="button"
          onClick={onDownloadPdf}
          disabled={pdfGenerating}
          className={`${dashBtnSecondary} !h-8 !min-h-8 text-[12px]`}
        >
          {pdfGenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
          {pdfGenerating ? "Generating…" : "Download PDF"}
        </button>
      </div>
      <div className="p-3 bg-subtle/40 dark:bg-black/20">
        <div ref={wrapRef} className="w-full overflow-hidden rounded-lg border border-border" style={{ height: size.h * scale }}>
          <div
            className="origin-top-left"
            style={{ width: size.w, height: size.h, transform: `scale(${scale})` }}
          >
            <iframe
              srcDoc={srcDoc}
              title="Resume preview"
              style={{ width: size.w, height: size.h, border: "none" }}
              sandbox="allow-same-origin"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
