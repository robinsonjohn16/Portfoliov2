'use client';

/**
 * Resume section — None / Upload / Generate. Generate mode reveals a
 * three-pane drag-and-drop builder bound to the Phase 1 contract in
 * lib/resume/{blocks,seed,render}.js. That contract is fixed; this page only
 * reads it and edits the `doc` it defines.
 */

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import {
  DndContext,
  DragOverlay,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { Undo2, Redo2 } from "lucide-react";
import { LoadingPage } from "@/components/ui/Loading";
import { useDashboard } from "../../DashboardContext";
import { MessageBanner, SaveBar } from "../SectionPageLayout";
import { dashBtnGhost, dashBtnPrimary } from "@/components/dashboard/ui";
import { RESUME_BLOCKS } from "@/lib/resume/blocks";
import { ensureResumeDoc, applyTemplate } from "@/lib/resume/seed";
import ModeCards from "./_components/ModeCards";
import BlockPalette from "./_components/BlockPalette";
import ResumeCanvas from "./_components/ResumeCanvas";
import BlockInspector from "./_components/BlockInspector";
import ResumePreview from "./_components/ResumePreview";
import { ResumeBlockIcon } from "./_components/resumeIcons";

const HISTORY_CAP = 50;

function areaOf(id, blocks) {
  if (id === "main" || id === "sidebar") return id;
  return blocks.find((b) => b.id === id)?.area ?? null;
}

function newBlockId(type) {
  return `blk-${type}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

function DragPreview({ activeId, blocks }) {
  const isNew = activeId.startsWith("palette:");
  const type = isNew ? activeId.slice("palette:".length) : blocks.find((b) => b.id === activeId)?.type;
  const def = RESUME_BLOCKS[type];
  return (
    <div className="flex items-center gap-2 rounded-[12px] border border-accent/50 bg-white dark:bg-[#171c2c] px-3 py-2 shadow-lg shadow-accent/20">
      <ResumeBlockIcon name={def?.icon} className="w-4 h-4 text-accent" />
      <span className="text-[12.5px] font-semibold text-ink">{def?.label || type}</span>
    </div>
  );
}

export default function ResumePage() {
  const { primaryPortfolio, loadingPortfolios, showToast } = useDashboard();
  const [portfolio, setPortfolio] = useState(null);
  const [doc, setDoc] = useState(null);
  const [mode, setMode] = useState("none");
  const [uploadUrl, setUploadUrl] = useState("");
  const [pdfUrl, setPdfUrl] = useState("");
  const [pdfAt, setPdfAt] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [pdfGenerating, setPdfGenerating] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });

  const [selectedId, setSelectedId] = useState(null);
  const [activeId, setActiveId] = useState(null);

  // Bounded undo/redo. Refs (not state) so a drag's continuous onDragOver
  // updates don't spam a history entry per pixel — see handleDragStart.
  const historyRef = useRef([]);
  const futureRef = useRef([]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const load = useCallback(async () => {
    if (!primaryPortfolio?.id) { setLoading(false); return; }
    const id = primaryPortfolio.id;
    try {
      const [fullRes, resRes] = await Promise.all([
        fetch(`/api/portfolios/${id}`),
        fetch(`/api/portfolios/${id}/sections/resume`),
      ]);
      let pf = null;
      if (fullRes.ok) {
        const d = await fullRes.json();
        pf = d.portfolio;
        setPortfolio(d.portfolio);
      }
      let resumeData = null;
      if (resRes.ok) {
        const d = await resRes.json();
        resumeData = d.resume;
      }
      setMode(resumeData?.mode || "none");
      setUploadUrl(resumeData?.uploadUrl || "");
      setPdfUrl(resumeData?.pdfUrl || "");
      setPdfAt(resumeData?.pdfAt || null);
      const merged = pf ? { ...pf, resume: resumeData || pf.resume } : { resume: resumeData };
      historyRef.current = [];
      futureRef.current = [];
      setDoc(ensureResumeDoc(merged));
    } catch (_) {
      setDoc((d) => d || ensureResumeDoc({}));
    }
    setLoading(false);
  }, [primaryPortfolio?.id]);

  useEffect(() => { load(); }, [load]);

  // ── doc editing — every discrete edit pushes one bounded history entry ──
  const commit = (nextDocOrFn) => {
    const next = typeof nextDocOrFn === "function" ? nextDocOrFn(doc) : nextDocOrFn;
    historyRef.current = [...historyRef.current, doc].slice(-HISTORY_CAP);
    futureRef.current = [];
    setDoc(next);
  };

  const undo = useCallback(() => {
    if (!historyRef.current.length) return;
    const prevSnap = historyRef.current[historyRef.current.length - 1];
    historyRef.current = historyRef.current.slice(0, -1);
    futureRef.current = [doc, ...futureRef.current].slice(0, HISTORY_CAP);
    setDoc(prevSnap);
  }, [doc]);

  const redo = useCallback(() => {
    if (!futureRef.current.length) return;
    const nextSnap = futureRef.current[0];
    futureRef.current = futureRef.current.slice(1);
    historyRef.current = [...historyRef.current, doc].slice(-HISTORY_CAP);
    setDoc(nextSnap);
  }, [doc]);

  useEffect(() => {
    function onKeyDown(e) {
      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || e.target?.isContentEditable) return;
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "z") return;
      e.preventDefault();
      if (e.shiftKey) redo(); else undo();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [doc, undo, redo]);

  const insertNewBlock = (type, area, overId) => {
    const def = RESUME_BLOCKS[type];
    if (!def) return;
    const block = { id: newBlockId(type), type, area, props: { ...(def.defaultProps || {}) }, hidden: false };
    commit((prev) => {
      const blocks = [...prev.blocks];
      let insertAt = blocks.length;
      if (overId && overId !== "main" && overId !== "sidebar") {
        const idx = blocks.findIndex((b) => b.id === overId);
        if (idx !== -1) insertAt = idx;
      }
      blocks.splice(insertAt, 0, block);
      return { ...prev, blocks };
    });
    setSelectedId(block.id);
  };

  const addBlockFromPalette = (type) => insertNewBlock(type, RESUME_BLOCKS[type]?.defaultArea || "main", null);

  const toggleHidden = (id) =>
    commit((prev) => ({ ...prev, blocks: prev.blocks.map((b) => (b.id === id ? { ...b, hidden: !b.hidden } : b)) }));

  const removeBlock = (id) => {
    commit((prev) => ({ ...prev, blocks: prev.blocks.filter((b) => b.id !== id) }));
    setSelectedId((s) => (s === id ? null : s));
  };

  const updateBlockProps = (id, patch) =>
    commit((prev) => ({
      ...prev,
      blocks: prev.blocks.map((b) => (b.id === id ? { ...b, props: { ...b.props, ...patch } } : b)),
    }));

  const updatePage = (patch) => commit((prev) => ({ ...prev, page: { ...prev.page, ...patch } }));
  const updateTheme = (patch) => commit((prev) => ({ ...prev, theme: { ...prev.theme, ...patch } }));
  const selectTemplate = (templateId) => commit((prev) => applyTemplate(prev, templateId));

  // ── dnd-kit — cross-container move: main <-> sidebar, plus palette -> canvas inserts ──
  const handleDragStart = ({ active }) => {
    setActiveId(String(active.id));
    if (!String(active.id).startsWith("palette:")) {
      // One snapshot for the whole drag, not one per onDragOver tick.
      historyRef.current = [...historyRef.current, doc].slice(-HISTORY_CAP);
      futureRef.current = [];
    }
  };

  const handleDragOver = ({ active, over }) => {
    if (!over) return;
    const activeId_ = String(active.id);
    if (activeId_.startsWith("palette:")) return; // new blocks are inserted on drop, not live-previewed
    setDoc((prev) => {
      const blocks = prev.blocks;
      const activeIndex = blocks.findIndex((b) => b.id === activeId_);
      if (activeIndex === -1) return prev;
      const overId = String(over.id);
      if (overId === activeId_) return prev;
      const overContainer = areaOf(overId, blocks);
      if (!overContainer) return prev;
      const activeBlock = blocks[activeIndex];
      const moved = activeBlock.area !== overContainer
        ? blocks.map((b, i) => (i === activeIndex ? { ...b, area: overContainer } : b))
        : blocks;
      const overIndex = moved.findIndex((b) => b.id === overId);
      if (overIndex === -1 || overIndex === activeIndex) {
        return moved === blocks ? prev : { ...prev, blocks: moved };
      }
      return { ...prev, blocks: arrayMove(moved, activeIndex, overIndex) };
    });
  };

  const handleDragEnd = ({ active, over }) => {
    const activeId_ = String(active.id);
    if (activeId_.startsWith("palette:") && over) {
      const type = activeId_.slice("palette:".length);
      const overContainer = areaOf(String(over.id), doc.blocks) || "main";
      insertNewBlock(type, overContainer, String(over.id));
    }
    setActiveId(null);
  };

  // ── save / PDF ──
  const handleSave = async (e) => {
    e?.preventDefault?.();
    if (!primaryPortfolio?.id || !doc) return;
    setSaving(true);
    setMessage({ text: "", type: "" });
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}/sections/resume`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, uploadUrl, pdfUrl, pdfAt, doc }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === false) {
        setMessage({ text: data.error || "Failed to save resume.", type: "error" });
      } else {
        setMessage({ text: "Resume saved.", type: "success" });
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
        if (data.portfolio) setPortfolio(data.portfolio);
      }
    } catch {
      setMessage({ text: "Something went wrong.", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!primaryPortfolio?.id) return;
    setPdfGenerating(true);
    try {
      await handleSave();
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}/resume/pdf`, { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.url) {
        setPdfUrl(data.url);
        setPdfAt(new Date().toISOString());
        window.open(data.url, "_blank", "noopener,noreferrer");
      } else {
        showToast?.(data?.error || "Couldn't generate PDF.", "error");
      }
    } catch {
      showToast?.("Couldn't generate PDF.", "error");
    } finally {
      setPdfGenerating(false);
    }
  };

  if (loadingPortfolios || loading || (primaryPortfolio && !doc)) {
    return <LoadingPage message="Loading resume…" />;
  }
  if (!primaryPortfolio) {
    return (
      <div className="builder-card p-10 text-center">
        <h2 className="text-xl font-bold text-ink mb-2">No portfolio yet</h2>
        <Link href="/" className={`${dashBtnPrimary} mt-4 inline-flex`}>Create Portfolio</Link>
      </div>
    );
  }

  const selectedBlock = doc.blocks.find((b) => b.id === selectedId) || null;
  const visibleCount = doc.blocks.filter((b) => !b.hidden).length;

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-5 pb-2">
      <p className="text-[13px] text-muted">
        Give visitors a resume to download — a link you type, a file you upload, or one built live from your portfolio.
      </p>

      {message.text && <MessageBanner text={message.text} type={message.type} />}

      <ModeCards
        mode={mode}
        onModeChange={setMode}
        portfolioId={primaryPortfolio.id}
        uploadUrl={uploadUrl}
        onUploadUrlChange={setUploadUrl}
        profileResumeUrl={portfolio?.profile?.resumeUrl}
        showToast={showToast}
      />

      {mode === "generated" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[12.5px] text-muted">
              {visibleCount} of {doc.blocks.length} block{doc.blocks.length === 1 ? "" : "s"} visible
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={undo}
                disabled={!historyRef.current.length}
                aria-label="Undo"
                className={`${dashBtnGhost} !h-9 !min-h-9 !px-2.5`}
              >
                <Undo2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={redo}
                disabled={!futureRef.current.length}
                aria-label="Redo"
                className={`${dashBtnGhost} !h-9 !min-h-9 !px-2.5`}
              >
                <Redo2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
            onDragCancel={() => setActiveId(null)}
          >
            <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] xl:grid-cols-[220px_1fr_380px] gap-5 items-start">
              <BlockPalette onAdd={addBlockFromPalette} />
              <ResumeCanvas
                blocks={doc.blocks}
                selectedId={selectedId}
                onSelect={setSelectedId}
                onToggleHidden={toggleHidden}
                onRemove={removeBlock}
              />
              <div className="space-y-5">
                <BlockInspector
                  doc={doc}
                  portfolio={portfolio}
                  selectedBlock={selectedBlock}
                  onUpdateBlockProps={updateBlockProps}
                  onUpdatePage={updatePage}
                  onUpdateTheme={updateTheme}
                  onSelectTemplate={selectTemplate}
                />
                <ResumePreview
                  doc={doc}
                  portfolio={portfolio}
                  onDownloadPdf={handleDownloadPdf}
                  pdfGenerating={pdfGenerating}
                />
              </div>
            </div>
            <DragOverlay>{activeId ? <DragPreview activeId={activeId} blocks={doc.blocks} /> : null}</DragOverlay>
          </DndContext>
        </div>
      )}

      <SaveBar saving={saving} saved={saved} saveLabel="Save resume" />
    </form>
  );
}
