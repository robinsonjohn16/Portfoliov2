'use client';

/**
 * Projects screen — Builder App HTML layout:
 * left: 2-col project cards · right: sticky add/edit form
 * All schema fields retained (extra fields under “More details”).
 */

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Plus, FolderOpen, Globe, Github, X, Star, Type, Briefcase, Calendar,
  AlignLeft, ImageIcon, FileText, Tag, Layers, Link2, ArrowLeft, Pencil,
  Copy, Trash2, Sparkles, LayoutGrid,
} from "lucide-react";
import { LoadingPage } from "@/components/ui/Loading";
import { IconPicker } from "@/components/ui/IconPicker";
import { SavedMedia, SavedCover } from "@/components/ui/SavedMedia";
import { suggestIconForLabel, normalizeTechnologies } from "@/lib/icon-suggest";
import { useDashboard } from "../../DashboardContext";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MessageBanner, SaveBar, inputClass, labelClass, IconField } from "../SectionPageLayout";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { MultiImageUpload } from "@/components/ui/MultiImageUpload";
import { validateProject, hasErrors } from "@/lib/validations/frontend";
import { dashBtnPrimary, dashBtnSecondary } from "@/components/dashboard/ui";

const emptyForm = () => ({
  id: null,
  title: "",
  description: "",
  thumbnail: "",
  images: [],
  category: "",
  client: "",
  role: "",
  mediaType: "",
  videoUrl: "",
  externalUrl: "",
  tags: [],
  technologies: [],
  liveUrl: "",
  githubUrl: "",
  caseStudy: "",
  featured: false,
  startDate: "",
  endDate: "",
});

function FieldError({ msg }) {
  if (!msg) return null;
  return <p className="mt-1 text-[11px] font-medium text-danger">{msg}</p>;
}

/** Titled glass card grouping related fields. `compact` is the sidebar density. */
function FormSection({ icon: Icon, title, description, compact = false, children }) {
  return (
    <section className={`builder-card ${compact ? "p-4 md:p-5" : "p-5 md:p-6"}`}>
      <div className={compact ? "mb-3" : "mb-5"}>
        <h2 className="flex items-center gap-2 text-[14px] font-semibold text-ink">
          {Icon ? <Icon className="h-4 w-4 text-muted" /> : null}
          {title}
        </h2>
        {description ? (
          <p className="mt-1 text-[12px] leading-relaxed text-muted">{description}</p>
        ) : null}
      </div>
      {children}
    </section>
  );
}

function projectStatus(entry) {
  if (entry?.featured) return { label: "Featured", tint: "bg-[#fff2e4] text-[#e08234]" };
  if (entry?.liveUrl || entry?.githubUrl) return { label: "Published", tint: "bg-[#e6f8f1] text-[#22a37c]" };
  if (entry?.title?.trim()) return { label: "Draft", tint: "bg-[#f1f2f9] text-[#4a5178] dark:bg-white/10 dark:text-muted" };
  return { label: "Draft", tint: "bg-[#f1f2f9] text-[#4a5178] dark:bg-white/10 dark:text-muted" };
}

function cardTags(entry) {
  const tags = [];
  if (entry.category) tags.push({ key: `cat:${entry.category}`, label: entry.category, icon: "" });
  (entry.tags || []).forEach((t) => {
    const label = typeof t === "string" ? t : t?.label || t?.name;
    if (label && !tags.some((x) => x.label === label)) {
      tags.push({ key: `tag:${label}`, label, icon: "" });
    }
  });
  normalizeTechnologies(entry.technologies || []).slice(0, 3).forEach((t) => {
    if (t.name && !tags.some((x) => x.label === t.name)) {
      tags.push({ key: `tech:${t.name}`, label: t.name, icon: t.icon || "" });
    }
  });
  if (entry.endDate && !tags.some((x) => x.label === entry.endDate)) {
    tags.push({ key: `end:${entry.endDate}`, label: entry.endDate, icon: "" });
  }
  return tags.slice(0, 4);
}

function NoPortfolioPrompt() {
  return (
    <div className="builder-card p-10 text-center">
      <h2 className="text-xl font-bold text-ink mb-2">No portfolio yet</h2>
      <Link href="/" className={`${dashBtnPrimary} mt-4 inline-flex`}>Create Portfolio</Link>
    </div>
  );
}

export default function ProjectsPage({ editorOnly = false, editId = null }) {
  const { primaryPortfolio, loadingPortfolios, showToast } = useDashboard();
  const router = useRouter();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [submitted, setSubmitted] = useState(false);

  const [editingId, setEditingId] = useState(null); // null = new form, or item id
  const [form, setForm] = useState(emptyForm());
  const [caseMode, setCaseMode] = useState("blank"); // "ai" | "blank"
  const [techInput, setTechInput] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [addingTech, setAddingTech] = useState(false);

  const formErrors = validateProject(form);
  const setF = (field, val) => setForm((f) => ({ ...f, [field]: val }));

  const fetchData = useCallback(async () => {
    if (!primaryPortfolio?.id) { setLoading(false); return; }
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}/sections/projects`);
      if (res.ok) {
        const data = await res.json();
        setItems(
          (Array.isArray(data.projects) ? data.projects : []).map((e) => ({
            ...emptyForm(),
            ...e,
            images: Array.isArray(e.images) ? e.images : [],
            tags: Array.isArray(e.tags) ? e.tags : [],
            technologies: normalizeTechnologies(e.technologies),
            id: e._id || e.id || Date.now() + Math.random(),
          }))
        );
      }
    } catch (_) {}
    setLoading(false);
  }, [primaryPortfolio?.id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  useEffect(() => {
    if (!editId || editingId != null) return;
    const entry = items.find((item) => String(item.id) === String(editId));
    if (!entry) return;
    setEditingId(entry.id);
    setForm({ ...emptyForm(), ...entry, technologies: normalizeTechnologies(entry.technologies) });
    setCaseMode(entry.caseStudy ? "blank" : "blank");
  }, [editId, editingId, items]);

  const persistItems = async (nextItems, { redirect = false } = {}) => {
    setSaving(true);
    setMessage({ text: "", type: "" });
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}/sections/projects`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextItems.map(({ id: _i, ...rest }) => rest)),
      });
      const data = await res.json();
      if (data?.success) {
        setItems(nextItems);
        setMessage({ text: "Projects saved.", type: "success" });
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
        if (redirect) router.push("/dashboard/portfolio/projects");
        return true;
      }
      setMessage({ text: data?.error || "Save failed.", type: "error" });
      return false;
    } catch {
      setMessage({ text: "Something went wrong.", type: "error" });
      return false;
    } finally {
      setSaving(false);
    }
  };

  const duplicate = async (entry) => {
    const copy = {
      ...entry,
      id: Date.now() + Math.random(),
      title: entry.title ? `${entry.title} (copy)` : "",
      featured: false,
    };
    await persistItems([...items, copy]);
  };

  const removeItem = async (id) => {
    await persistItems(items.filter((x) => x.id !== id));
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    let nextItems = items;
    if (editorOnly || form.title?.trim()) {
      if (hasErrors(validateProject(form))) {
        setSubmitted(true);
        setMessage({ text: "Fix the project form before saving.", type: "error" });
        return;
      }
      if (editingId == null) {
        nextItems = [...items, { ...form, id: Date.now() + Math.random() }];
      } else {
        nextItems = items.map((x) => (x.id === editingId ? { ...form, id: editingId } : x));
      }
    }

    const invalid = nextItems.find((item) => hasErrors(validateProject(item)));
    if (invalid) {
      setMessage({ text: "Every project needs a title.", type: "error" });
      return;
    }

    await persistItems(nextItems, { redirect: editorOnly });
  };

  const addTech = async () => {
    const v = techInput.trim();
    if (!v || addingTech) return;
    setAddingTech(true);
    try {
      const icon = await suggestIconForLabel(v);
      const technologies = normalizeTechnologies(form.technologies || []);
      setF("technologies", [...technologies, { name: v, icon }]);
      setTechInput("");
    } finally {
      setAddingTech(false);
    }
  };

  const addTag = () => {
    const v = tagInput.trim();
    if (!v) return;
    const tags = Array.isArray(form.tags) ? form.tags : [];
    if (tags.includes(v)) return;
    setF("tags", [...tags, v]);
    setTagInput("");
  };

  if (loadingPortfolios || loading) return <LoadingPage message="Loading your projects…" />;
  if (!primaryPortfolio) return <NoPortfolioPrompt />;

  const isEditing = editingId != null;
  const technologies = normalizeTechnologies(form.technologies || []);

  return (
    <form onSubmit={handleSave} className="relative flex flex-col gap-5 pb-[68px]">
      {!editorOnly ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-white/50 px-3 py-1.5 text-[12px] font-medium text-muted backdrop-blur-md dark:bg-white/[0.05]">
              <LayoutGrid className="h-3.5 w-3.5 text-accent" />
              {items.length ? `${items.length} project${items.length === 1 ? "" : "s"}` : "No projects yet"}
            </div>
            <Link href="/dashboard/portfolio/projects/new" className={`${dashBtnPrimary} !h-10 !min-h-10`}>
              <Plus className="h-4 w-4" /> New project
            </Link>
          </div>

          {message.text ? <MessageBanner text={message.text} type={message.type} /> : null}

          {items.length === 0 ? (
            <div className="builder-card relative overflow-hidden px-6 py-16 text-center">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(43,108,255,0.12),transparent_55%)]" />
              <div className="relative mx-auto flex max-w-md flex-col items-center">
                <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-[22px] bg-accent text-white shadow-[0_12px_28px_rgba(43,108,255,0.28)]">
                  <FolderOpen className="h-7 w-7" />
                </div>
                <h3 className="font-builder text-[20px] font-medium tracking-tight text-ink">Show your best work</h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
                  Add case studies with covers, tech stacks, and live links — visitors will see them on your portfolio.
                </p>
                <Link href="/dashboard/portfolio/projects/new" className={`${dashBtnPrimary} mt-6`}>
                  <Plus className="h-4 w-4" /> Create your first project
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-[18px] md:grid-cols-2 xl:grid-cols-3">
              <AnimatePresence initial={false}>
                {items.map((entry) => {
                  const status = projectStatus(entry);
                  const tags = cardTags(entry);
                  return (
                    <motion.article
                      key={entry.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.97 }}
                      className="builder-card group overflow-hidden !rounded-[22px] transition-transform duration-200 hover:-translate-y-0.5"
                    >
                      <div className="relative h-[150px] overflow-hidden bg-[linear-gradient(135deg,#eef1ff,#f7f8fc)] dark:bg-white/[0.04]">
                        <SavedCover
                          src={entry.thumbnail || entry.images?.[0] || ""}
                          className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          alt=""
                          fallback={
                            <div className="absolute inset-0 grid place-items-center text-muted">
                              <ImageIcon className="h-8 w-8 opacity-40" />
                            </div>
                          }
                        />
                        <span className={`absolute left-3 top-3 rounded-lg px-2.5 py-1 text-[10.5px] font-medium backdrop-blur-md ${status.tint}`}>
                          {status.label}
                        </span>
                        {entry.featured ? (
                          <span className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-amber-500/90 text-white shadow-sm">
                            <Star className="h-3.5 w-3.5 fill-current" />
                          </span>
                        ) : null}
                      </div>
                      <div className="space-y-3 p-4">
                        <div>
                          <h3 className="truncate text-[15px] font-medium text-ink">{entry.title || "Untitled project"}</h3>
                          <p className="mt-1 line-clamp-2 min-h-[2.5em] text-[12.5px] leading-relaxed text-muted">
                            {entry.description || "No summary yet."}
                          </p>
                        </div>
                        {tags.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {tags.map((t) => (
                              <span
                                key={t.key}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-accent-soft/70 px-2.5 py-1 text-[11px] font-medium text-accent dark:bg-accent-muted"
                              >
                                <SavedMedia value={t.icon} label={t.label} size={12} />
                                {t.label}
                              </span>
                            ))}
                          </div>
                        ) : null}
                        <div className="flex items-center gap-2 border-t border-border/70 pt-3 dark:border-white/10">
                          <Link
                            href={`/dashboard/portfolio/projects/${entry.id}`}
                            className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-accent-soft text-[12.5px] font-medium text-accent transition-colors hover:bg-accent hover:text-white"
                          >
                            <Pencil className="h-3.5 w-3.5" /> Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => duplicate(entry)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border text-muted transition-colors hover:text-ink"
                            aria-label="Duplicate"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeItem(entry.id)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-danger transition-colors hover:bg-rose-50 dark:hover:bg-rose-500/10"
                            aria-label="Remove"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      ) : (
        <div className="mx-auto w-full max-w-[1180px] space-y-4">
          {/* Sticky action bar — actions stay reachable however long the form runs. */}
          <div className="builder-card sticky top-3 z-20 flex flex-wrap items-center gap-3 px-4 py-3">
            <Link
              href="/dashboard/portfolio/projects"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-white/55 text-muted backdrop-blur-md transition-colors hover:text-ink dark:bg-white/[0.05]"
              aria-label="Back to projects"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="min-w-0 flex-1">
              <h1 className="truncate font-builder text-[19px] font-medium tracking-tight text-ink">
                {isEditing ? "Edit project" : "New project"}
              </h1>
              <p className="truncate text-[12px] text-muted">
                Cover, story, links — save when you are ready.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Link href="/dashboard/portfolio/projects" className={dashBtnSecondary}>
                Cancel
              </Link>
              <button type="submit" disabled={saving} className={`${dashBtnPrimary} min-w-[140px]`}>
                {saving ? "Saving…" : isEditing ? "Save project" : "Create project"}
              </button>
            </div>
          </div>

          {message.text ? <MessageBanner text={message.text} type={message.type} /> : null}

          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
            {/* ── Main column ─────────────────────────────────────────── */}
            <div className="min-w-0 space-y-4">
              <div className="builder-card p-5 md:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <div className="relative h-[92px] w-[124px] shrink-0 overflow-hidden rounded-2xl border border-border bg-subtle/60 dark:bg-white/[0.04]">
                    <SavedCover
                      src={form.thumbnail}
                      alt=""
                      className="h-full w-full object-cover"
                      fallback={
                        <span className="flex h-full w-full items-center justify-center text-muted">
                          <ImageIcon className="h-6 w-6 opacity-40" />
                        </span>
                      }
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-semibold text-ink">Cover image</p>
                    <p className="mt-0.5 text-[12px] text-muted">
                      1600×1000 recommended — up to 2MB. Shown as the card image on your portfolio.
                    </p>
                    <div className="mt-3">
                      <ImageUpload
                        portfolioId={primaryPortfolio.id}
                        value={form.thumbnail}
                        onChange={(url) => setF("thumbnail", url)}
                        kind="project-thumbnail"
                        label="Upload"
                        hint="Drop a cover or browse."
                        onError={(msg, type) => showToast?.(msg, type)}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <FormSection icon={Type} title="Essentials" description="What the project is and when you built it.">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <IconField icon={Type} label="Title" required error={submitted ? <FieldError msg={formErrors?.title} /> : null} className="min-w-0">
                    <input
                      value={form.title}
                      onChange={(e) => setF("title", e.target.value)}
                      placeholder="Northwind design system"
                      className={`${inputClass} builder-input-icon ${submitted && formErrors?.title ? "!border-danger" : ""}`}
                    />
                  </IconField>
                  <IconField icon={Briefcase} label="Role" className="min-w-0">
                    <input
                      value={form.role || ""}
                      onChange={(e) => setF("role", e.target.value)}
                      placeholder="Lead designer"
                      className={`${inputClass} builder-input-icon`}
                    />
                  </IconField>
                  <IconField icon={Briefcase} label="Client" className="min-w-0">
                    <input
                      value={form.client || ""}
                      onChange={(e) => setF("client", e.target.value)}
                      placeholder="Northwind Ltd."
                      className={`${inputClass} builder-input-icon`}
                    />
                  </IconField>
                  <IconField icon={Tag} label="Category" className="min-w-0" hint="Becomes a filter chip on your portfolio.">
                    <input
                      value={form.category || ""}
                      onChange={(e) => setF("category", e.target.value)}
                      placeholder="Web App"
                      className={`${inputClass} builder-input-icon`}
                    />
                  </IconField>
                  <IconField icon={Calendar} label="Start" className="min-w-0">
                    <input
                      value={form.startDate || ""}
                      onChange={(e) => setF("startDate", e.target.value)}
                      placeholder="2024"
                      className={`${inputClass} builder-input-icon`}
                    />
                  </IconField>
                  <IconField icon={Calendar} label="Year" className="min-w-0">
                    <input
                      value={form.endDate || ""}
                      onChange={(e) => setF("endDate", e.target.value)}
                      placeholder="2026"
                      className={`${inputClass} builder-input-icon`}
                    />
                  </IconField>
                  <IconField icon={AlignLeft} label="Summary" className="min-w-0 sm:col-span-2" hint="One or two sentences on the outcome.">
                    <textarea
                      rows={4}
                      value={form.description || ""}
                      onChange={(e) => setF("description", e.target.value)}
                      placeholder="Shipped a design system that cut UI build time by 40%."
                      className={`${inputClass} !h-auto resize-vertical py-3 pl-11`}
                    />
                  </IconField>
                </div>
              </FormSection>

              <FormSection icon={FileText} title="Case study" description="The long-form story behind the work.">
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: "ai", label: "Write with AI", icon: Sparkles },
                      { id: "blank", label: "Blank page", icon: FileText },
                    ].map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setCaseMode(c.id);
                          if (c.id === "blank" && !form.mediaType) setF("mediaType", "case-study");
                        }}
                        className={`inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border text-[12.5px] font-medium transition-colors ${
                          caseMode === c.id
                            ? "border-accent bg-accent-soft text-accent"
                            : "border-border bg-white/40 text-ink dark:bg-white/[0.03]"
                        }`}
                      >
                        <c.icon className="h-3.5 w-3.5" /> {c.label}
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={7}
                    value={form.caseStudy || ""}
                    onChange={(e) => setF("caseStudy", e.target.value)}
                    placeholder={caseMode === "ai" ? "Paste notes — expand into a case study later…" : "Write your case study…"}
                    className={`${inputClass} !h-auto resize-vertical py-3`}
                  />
                </div>
              </FormSection>

              <FormSection icon={ImageIcon} title="Gallery" description="Up to 6 screenshots — all of them show on your portfolio.">
                <MultiImageUpload
                  portfolioId={primaryPortfolio.id}
                  value={form.images || []}
                  onChange={(urls) => setF("images", urls)}
                  kind="project-gallery"
                  label="Gallery images"
                  hint="Up to 6 screenshots."
                  onError={(msg, type) => showToast?.(msg, type)}
                />
              </FormSection>
            </div>

            {/* ── Sidebar ─────────────────────────────────────────────── */}
            <div className="min-w-0 space-y-4 lg:sticky lg:top-[92px]">
              <FormSection icon={Star} title="Visibility" compact>
                <button
                  type="button"
                  onClick={() => setF("featured", !form.featured)}
                  className="flex w-full min-w-0 items-center gap-3 rounded-2xl border border-border bg-white/40 px-4 py-3 text-left transition-colors hover:bg-white/70 dark:bg-white/[0.03] dark:hover:bg-white/[0.06]"
                >
                  <div className={`relative h-[23px] w-10 shrink-0 rounded-[13px] transition-colors ${form.featured ? "bg-amber-500" : "bg-[#d6d9ea] dark:bg-white/20"}`}>
                    <div className={`absolute top-[3px] h-[17px] w-[17px] rounded-full bg-white shadow-sm transition-[left] ${form.featured ? "left-[20px]" : "left-[3px]"}`} />
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink">
                    <Star className="h-3.5 w-3.5" /> Featured project
                  </span>
                </button>
                <IconField icon={Layers} label="Media type" className="mt-4 min-w-0">
                  <select
                    value={form.mediaType || ""}
                    onChange={(e) => setF("mediaType", e.target.value)}
                    className={`${inputClass} builder-input-icon`}
                  >
                    <option value="">Standard project</option>
                    <option value="video">Video / Reel</option>
                    <option value="gallery">Photo gallery</option>
                    <option value="case-study">Case study</option>
                  </select>
                </IconField>
              </FormSection>

              <FormSection icon={Link2} title="Links" compact>
                <div className="space-y-4">
                  {form.mediaType === "video" ? (
                    <IconField icon={Link2} label="Video URL" className="min-w-0">
                      <input value={form.videoUrl || ""} onChange={(e) => setF("videoUrl", e.target.value)} placeholder="https://" className={`${inputClass} builder-input-icon`} />
                    </IconField>
                  ) : null}
                  <IconField icon={Globe} label="Live demo" className="min-w-0">
                    <input value={form.liveUrl || ""} onChange={(e) => setF("liveUrl", e.target.value)} placeholder="https://" className={`${inputClass} builder-input-icon`} />
                  </IconField>
                  <IconField icon={Github} label="GitHub" className="min-w-0">
                    <input value={form.githubUrl || ""} onChange={(e) => setF("githubUrl", e.target.value)} placeholder="https://github.com/…" className={`${inputClass} builder-input-icon`} />
                  </IconField>
                  <IconField icon={Link2} label="External URL" className="min-w-0">
                    <input value={form.externalUrl || ""} onChange={(e) => setF("externalUrl", e.target.value)} placeholder="https://" className={`${inputClass} builder-input-icon`} />
                  </IconField>
                </div>
              </FormSection>

              <FormSection icon={Tag} title="Tags" compact>
                {(form.tags || []).length > 0 ? (
                  <div className="mb-3 flex flex-wrap gap-1.5">
                    {(form.tags || []).map((t, i) => {
                      const label = typeof t === "string" ? t : t?.label || t?.name || "";
                      return (
                        <span key={`${label}-${i}`} className="inline-flex items-center gap-1 rounded-lg bg-[#f2f3fa] px-2 py-1 text-[11px] font-medium dark:bg-white/[0.06]">
                          {label}
                          <button type="button" onClick={() => setF("tags", form.tags.filter((_, j) => j !== i))} aria-label={`Remove ${label}`}>
                            <X className="h-3 w-3 text-muted" />
                          </button>
                        </span>
                      );
                    })}
                  </div>
                ) : null}
                <div className="grid grid-cols-[1fr_auto] gap-2">
                  <input
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(); } }}
                    placeholder="Add tag"
                    className={`${inputClass} min-w-0`}
                  />
                  <button type="button" onClick={addTag} className={dashBtnSecondary}>Add</button>
                </div>
              </FormSection>

              <FormSection icon={Layers} title="Technologies" compact>
                {technologies.length > 0 ? (
                  <div className="mb-3 flex flex-wrap gap-1.5">
                    {technologies.map((t, i) => (
                      <span key={`${t.name}-${i}`} className="inline-flex items-center gap-1 rounded-lg bg-accent-soft px-2 py-1 text-[11px] font-medium text-accent">
                        <IconPicker label="" preset="tech" value={t.icon || ""} onChange={(icon) => {
                          const next = technologies.map((x, j) => (j === i ? { ...x, icon } : x));
                          setF("technologies", next);
                        }} />
                        {t.icon ? <SavedMedia value={t.icon} size={12} /> : null}
                        {t.name}
                        <button type="button" onClick={() => setF("technologies", technologies.filter((_, j) => j !== i))} aria-label={`Remove ${t.name}`}>
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                ) : null}
                <div className="grid grid-cols-[1fr_auto] gap-2">
                  <input
                    value={techInput}
                    onChange={(e) => setTechInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTech(); } }}
                    placeholder="e.g. React"
                    className={`${inputClass} min-w-0`}
                  />
                  <button type="button" onClick={addTech} disabled={addingTech} className={dashBtnSecondary}>
                    <Plus className="h-3.5 w-3.5" /> {addingTech ? "…" : "Add"}
                  </button>
                </div>
              </FormSection>
            </div>
          </div>
        </div>
      )}

      {editorOnly ? <SaveBar saving={saving} saved={saved} saveLabel={isEditing ? "Save project" : "Create project"} /> : null}
    </form>
  );
}


