'use client';

/**
 * Services screen — Builder App HTML layout:
 * left: vertical service cards · right: sticky add/edit form
 * All schema fields retained (extras under “More details”).
 */

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles, ExternalLink, ArrowLeft, Pencil, Trash2, Eye, EyeOff,
  Type, DollarSign, Clock, AlignLeft, ListOrdered, Plus,
} from "lucide-react";
import Link from "next/link";
import { IconPicker } from "@/components/ui/IconPicker";
import { SavedMedia } from "@/components/ui/SavedMedia";
import { useAutoIcon } from "@/hooks/useAutoIcon";
import { LoadingPage } from "@/components/ui/Loading";
import { useDashboard } from "../../DashboardContext";
import { useRouter } from "next/navigation";
import { MessageBanner, SaveBar, inputClass, labelClass, IconField } from "../SectionPageLayout";
import { validateService, hasErrors } from "@/lib/validations/frontend";
import { dashBtnPrimary, dashBtnSecondary, FormSection } from "@/components/dashboard/ui";

const PRICE_MODES = [
  { id: "Fixed", unit: "project" },
  { id: "Hourly", unit: "hour" },
  { id: "Retainer", unit: "month" },
];

const CARD_TINTS = [
  { tint: "bg-accent-soft dark:bg-accent/15", ink: "text-accent" },
  { tint: "bg-[#f6e6fb] dark:bg-purple-500/15", ink: "text-[#a45fc4] dark:text-purple-300" },
  { tint: "bg-[#fff2e4] dark:bg-amber-500/15", ink: "text-[#e08234] dark:text-amber-300" },
  { tint: "bg-[#e6f8f1] dark:bg-emerald-500/15", ink: "text-[#22a37c] dark:text-emerald-300" },
];

const emptyForm = () => ({
  id: null,
  title: "",
  description: "",
  price: "",
  priceUnit: "project",
  ctaUrl: "",
  icon: "",
  iconManual: false,
  order: 0,
  timeline: "",
  hidden: false,
});

function unitToMode(unit) {
  const u = (unit || "").toLowerCase().trim();
  if (u === "hour" || u === "hourly" || u === "/hr" || u === "hr") return "Hourly";
  if (u === "month" || u === "monthly" || u === "retainer" || u === "/mo") return "Retainer";
  if (u.includes("hour")) return "Hourly";
  if (u.includes("month") || u.includes("retain")) return "Retainer";
  return "Fixed";
}

function abbrFromTitle(title) {
  const words = (title || "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "SV";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

function serviceBadge(entry) {
  if (entry?.hidden) return { label: "Hidden", tint: "bg-[#f1f2f9] text-[#4a5178] dark:bg-white/10 dark:text-muted" };
  const mode = unitToMode(entry?.priceUnit);
  if (mode === "Retainer") return { label: "Retainer", tint: "bg-[#f6e6fb] text-[#a45fc4] dark:bg-purple-500/15 dark:text-purple-300" };
  if (mode === "Hourly") return { label: "Hourly", tint: "bg-[#fff2e4] text-[#e08234] dark:bg-amber-500/15 dark:text-amber-300" };
  if (entry?.price || entry?.ctaUrl) return { label: "Published", tint: "bg-[#e6f8f1] text-[#22a37c]" };
  return { label: "Draft", tint: "bg-[#f1f2f9] text-[#4a5178] dark:bg-white/10 dark:text-muted" };
}

function FieldError({ msg }) {
  if (!msg) return null;
  return <p className="mt-1 text-[11px] font-medium text-danger">{msg}</p>;
}

function NoPortfolioPrompt() {
  return (
    <div className="builder-card p-10 text-center">
      <h2 className="text-xl font-bold text-ink mb-2">No portfolio yet</h2>
      <Link href="/" className={`${dashBtnPrimary} mt-4 inline-flex`}>Create Portfolio</Link>
    </div>
  );
}

/** Icon picker + the auto-suggest hook that watches the title. */
function ServiceIconField({ form, onChange }) {
  useAutoIcon({
    label: form.title,
    iconManual: form.iconManual,
    onSuggest: (icon) => onChange({ ...form, icon, iconManual: false }),
    enabled: Boolean(form.title?.trim()) && !form.iconManual,
  });

  return (
    <div className="flex items-center gap-3">
      <IconPicker
        preset="services"
        label=""
        value={form.icon || ""}
        onChange={(icon, meta) => onChange({ ...form, icon, iconManual: meta?.manual ?? !!icon })}
      />
      <p className="text-[12px] leading-relaxed text-muted">
        {form.iconManual
          ? "Picked by you."
          : "Suggested from the service name — pick one to override."}
      </p>
    </div>
  );
}

const LOAD_FAILED_MESSAGE = "Couldn't load your services. Reload the page before making changes.";

export default function ServicesPage({ editorOnly = false, editId = null }) {
  const { primaryPortfolio, loadingPortfolios } = useDashboard();
  const router = useRouter();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [submitted, setSubmitted] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm());

  const formErrors = validateService(form);
  const setF = (field, val) => setForm((f) => ({ ...f, [field]: val }));
  const priceMode = unitToMode(form.priceUnit);

  const fetchData = useCallback(async () => {
    if (!primaryPortfolio?.id) { setLoading(false); return; }
    let loaded = false;
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}/sections/services`);
      if (res.ok) {
        const data = await res.json();
        setItems(
          (Array.isArray(data.services) ? data.services : []).map((e) => ({
            ...emptyForm(),
            ...e,
            id: e._id || e.id || Date.now() + Math.random(),
            iconManual: Boolean(e.icon),
            timeline: e.timeline || "",
            hidden: Boolean(e.hidden),
          }))
        );
        loaded = true;
      }
    } catch (_) {}
    // Saving replaces the whole section, so an empty list from a failed load must not be saved
    setLoadFailed(!loaded);
    if (!loaded) setMessage({ text: LOAD_FAILED_MESSAGE, type: "error" });
    setLoading(false);
  }, [primaryPortfolio?.id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  useEffect(() => {
    if (!editId || editingId != null) return;
    // Stored items have no id of their own, so edit links carry the list position
    const entry =
      items.find((item) => String(item.id) === String(editId)) ?? items[Number(editId)];
    if (!entry) return;
    setEditingId(entry.id);
    setForm({ ...emptyForm(), ...entry });
  }, [editId, editingId, items]);

  const persistItems = async (nextItems, { redirect = false } = {}) => {
    if (loadFailed) {
      setMessage({ text: LOAD_FAILED_MESSAGE, type: "error" });
      return false;
    }
    setSaving(true);
    setMessage({ text: "", type: "" });
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}/sections/services`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          nextItems.map(({ id: _i, iconManual: _m, ...rest }, index) => ({
            ...rest,
            order: rest.order ?? index,
          }))
        ),
      });
      const data = await res.json();
      if (data?.success) {
        setItems(nextItems);
        setMessage({ text: "Services saved.", type: "success" });
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
        if (redirect) router.push("/dashboard/portfolio/services");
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

  const toggleHidden = async (entry) => {
    const nextItems = items.map((x) => (x.id === entry.id ? { ...x, hidden: !x.hidden } : x));
    if (editingId === entry.id) setF("hidden", !entry.hidden);
    await persistItems(nextItems);
  };

  const removeItem = async (id) => {
    await persistItems(items.filter((x) => x.id !== id));
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (editId && editingId == null && !loadFailed) {
      setMessage({ text: "This service couldn't be found. Go back to the list and open it again.", type: "error" });
      return;
    }
    let nextItems = items;
    if (editorOnly || form.title?.trim()) {
      if (hasErrors(validateService(form))) {
        setSubmitted(true);
        setMessage({ text: "Fix the service form before saving.", type: "error" });
        return;
      }
      if (editingId == null) {
        nextItems = [...items, { ...form, id: Date.now() + Math.random() }];
      } else {
        nextItems = items.map((x) => (x.id === editingId ? { ...form, id: editingId } : x));
      }
    }

    const invalid = nextItems.find((item) => hasErrors(validateService(item)));
    if (invalid) {
      setMessage({ text: "Every service needs a title.", type: "error" });
      return;
    }

    await persistItems(nextItems, { redirect: editorOnly });
  };

  if (loadingPortfolios || loading) return <LoadingPage message="Loading services…" />;
  if (!primaryPortfolio) return <NoPortfolioPrompt />;

  const isEditing = editingId != null;

  return (
    <form onSubmit={handleSave} className="relative flex flex-col gap-5 pb-[68px]">
      {!editorOnly ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-white/50 px-3 py-1.5 text-[12px] font-medium text-muted backdrop-blur-md dark:bg-white/[0.05]">
              <Sparkles className="h-3.5 w-3.5 text-accent" />
              {items.length ? `${items.length} service${items.length === 1 ? "" : "s"}` : "No services yet"}
            </div>
            <Link href="/dashboard/portfolio/services/new" className={`${dashBtnPrimary} !h-10 !min-h-10`}>
              <Plus className="h-4 w-4" /> New service
            </Link>
          </div>

          {message.text ? <MessageBanner text={message.text} type={message.type} /> : null}

          {items.length === 0 ? (
            <div className="builder-card relative overflow-hidden px-6 py-16 text-center">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(43,108,255,0.12),transparent_55%)]" />
              <div className="relative mx-auto flex max-w-md flex-col items-center">
                <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-[22px] bg-accent text-white shadow-[0_12px_28px_rgba(43,108,255,0.28)]">
                  <Sparkles className="h-7 w-7" />
                </div>
                <h3 className="font-builder text-[20px] font-medium tracking-tight text-ink">Package what you sell</h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
                  Add clear offerings with rates and timelines so clients know exactly how to hire you.
                </p>
                <Link href="/dashboard/portfolio/services/new" className={`${dashBtnPrimary} mt-6`}>
                  <Plus className="h-4 w-4" /> Create your first service
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-[18px] xl:grid-cols-2">
              <AnimatePresence initial={false}>
                {items.map((entry, index) => {
                  const badge = serviceBadge(entry);
                  const tint = CARD_TINTS[index % CARD_TINTS.length];
                  return (
                    <motion.article
                      key={entry.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.97 }}
                      className="builder-card group flex gap-4 !rounded-[22px] p-5 transition-transform duration-200 hover:-translate-y-0.5"
                    >
                      <div className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-[13px] font-medium ${tint.tint} ${tint.ink} overflow-hidden`}>
                        <SavedMedia
                          value={entry.icon}
                          label={entry.title}
                          size={28}
                          fallback={abbrFromTitle(entry.title)}
                        />
                      </div>
                      <div className="min-w-0 flex-1 space-y-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="truncate text-[16px] font-medium text-ink">{entry.title || "Untitled service"}</h3>
                          <span className={`rounded-lg px-2.5 py-1 text-[11px] font-medium ${badge.tint}`}>{badge.label}</span>
                        </div>
                        <p className="line-clamp-2 text-[13px] leading-relaxed text-muted">
                          {entry.description || "No description yet."}
                        </p>
                        <div className="flex flex-wrap gap-5">
                          <div>
                            <div className="text-[11px] font-medium text-muted">Starting at</div>
                            <div className="mt-0.5 text-[15px] font-medium text-ink">{entry.price || "—"}</div>
                          </div>
                          <div>
                            <div className="text-[11px] font-medium text-muted">Timeline</div>
                            <div className="mt-0.5 text-[15px] font-medium text-ink">{entry.timeline || "—"}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 border-t border-border/70 pt-3 dark:border-white/10">
                          <Link
                            href={`/dashboard/portfolio/services/${index}`}
                            className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-accent-soft text-[12.5px] font-medium text-accent transition-colors hover:bg-accent hover:text-white"
                          >
                            <Pencil className="h-3.5 w-3.5" /> Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => toggleHidden(entry)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border text-muted transition-colors hover:text-ink"
                            aria-label={entry.hidden ? "Show" : "Hide"}
                          >
                            {entry.hidden ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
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
          {/* Sticky action bar — save stays reachable however long the form runs. */}
          <div className="builder-card sticky top-3 z-20 flex flex-wrap items-center gap-3 px-4 py-3">
            <Link
              href="/dashboard/portfolio/services"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-white/55 text-muted backdrop-blur-md transition-colors hover:text-ink dark:bg-white/[0.05]"
              aria-label="Back to services"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="min-w-0 flex-1">
              <h1 className="truncate font-builder text-[19px] font-medium tracking-tight text-ink">
                {isEditing ? "Edit service" : "New service"}
              </h1>
              <p className="truncate text-[12px] text-muted">
                Pricing, timeline, and booking — keep it clear.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Link href="/dashboard/portfolio/services" className={dashBtnSecondary}>
                Cancel
              </Link>
              <button type="submit" disabled={saving} className={`${dashBtnPrimary} min-w-[140px]`}>
                {saving ? "Saving…" : isEditing ? "Save service" : "Create service"}
              </button>
            </div>
          </div>

          {message.text ? <MessageBanner text={message.text} type={message.type} /> : null}

          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
            {/* ── Main column ─────────────────────────────────────────── */}
            <div className="min-w-0 space-y-4">
              <FormSection icon={Type} title="Essentials" description="What you offer and how long it takes.">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <IconField
                    icon={Type}
                    label="Service name"
                    required
                    error={submitted ? <FieldError msg={formErrors?.title} /> : null}
                    className="min-w-0"
                  >
                    <input
                      value={form.title}
                      onChange={(e) => setF("title", e.target.value)}
                      placeholder="Design sprint"
                      className={`${inputClass} builder-input-icon ${submitted && formErrors?.title ? "!border-danger" : ""}`}
                    />
                  </IconField>
                  <IconField icon={Clock} label="Timeline" className="min-w-0">
                    <input
                      value={form.timeline || ""}
                      onChange={(e) => setF("timeline", e.target.value)}
                      placeholder="2 weeks"
                      className={`${inputClass} builder-input-icon`}
                    />
                  </IconField>
                  <IconField
                    icon={AlignLeft}
                    label="What's included"
                    className="min-w-0 sm:col-span-2"
                    hint="One line per deliverable works best."
                  >
                    <textarea
                      rows={6}
                      value={form.description || ""}
                      onChange={(e) => setF("description", e.target.value)}
                      placeholder="Workshop, prototype, and handoff docs"
                      className={`${inputClass} !h-auto resize-vertical py-3 pl-11`}
                    />
                  </IconField>
                </div>
              </FormSection>

              <FormSection icon={DollarSign} title="Pricing" description="How this service is billed.">
                <div className="space-y-4">
                  <div className="min-w-0">
                    <label className={labelClass}>Price model</label>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {PRICE_MODES.map((m) => {
                        const active = priceMode === m.id;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setF("priceUnit", m.unit)}
                            className={`inline-flex h-10 w-full items-center justify-center rounded-xl border text-[12.5px] font-medium transition-colors ${
                              active
                                ? "border-accent bg-accent-soft text-accent"
                                : "border-border bg-white/40 text-ink hover:bg-white/70 dark:bg-white/[0.03]"
                            }`}
                          >
                            {m.id}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <IconField icon={DollarSign} label="Rate" className="min-w-0">
                      <input
                        value={form.price || ""}
                        onChange={(e) => setF("price", e.target.value)}
                        placeholder="$4,500"
                        className={`${inputClass} builder-input-icon`}
                      />
                    </IconField>
                    <IconField
                      icon={DollarSign}
                      label="Price unit"
                      className="min-w-0"
                      hint="Shown after the rate — set by the model above, or type your own."
                    >
                      <input
                        value={form.priceUnit || ""}
                        onChange={(e) => setF("priceUnit", e.target.value)}
                        placeholder="e.g. hour, project, month"
                        className={`${inputClass} builder-input-icon`}
                      />
                    </IconField>
                  </div>
                </div>
              </FormSection>
            </div>

            {/* ── Sidebar ─────────────────────────────────────────────── */}
            <div className="min-w-0 space-y-4 lg:sticky lg:top-[92px]">
              <FormSection icon={Sparkles} title="Icon" compact>
                <ServiceIconField form={form} onChange={setForm} />
              </FormSection>

              <FormSection icon={Eye} title="Visibility" compact>
                <button
                  type="button"
                  onClick={() => setF("hidden", !form.hidden)}
                  className="flex w-full min-w-0 items-center gap-3 rounded-2xl border border-border bg-white/40 px-4 py-3 text-left transition-colors hover:bg-white/70 dark:bg-white/[0.03] dark:hover:bg-white/[0.06]"
                >
                  <div className={`relative h-[23px] w-10 shrink-0 rounded-[13px] transition-colors ${form.hidden ? "bg-[#d6d9ea] dark:bg-white/20" : "bg-emerald-500"}`}>
                    <div className={`absolute top-[3px] h-[17px] w-[17px] rounded-full bg-white shadow-sm transition-[left] ${form.hidden ? "left-[3px]" : "left-[20px]"}`} />
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink">
                    {form.hidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    {form.hidden ? "Hidden" : "Visible on portfolio"}
                  </span>
                </button>
                <IconField icon={ListOrdered} label="Order" className="mt-4 min-w-0" hint="Lower numbers show first.">
                  <input
                    type="number"
                    value={form.order ?? 0}
                    onChange={(e) => setF("order", Number(e.target.value) || 0)}
                    className={`${inputClass} builder-input-icon`}
                  />
                </IconField>
              </FormSection>

              <FormSection icon={ExternalLink} title="Booking" compact>
                <IconField icon={ExternalLink} label="Booking / CTA URL" className="min-w-0">
                  <input
                    value={form.ctaUrl || ""}
                    onChange={(e) => setF("ctaUrl", e.target.value)}
                    placeholder="https://cal.com/you, #contact, or mailto:"
                    className={`${inputClass} builder-input-icon`}
                  />
                </IconField>
              </FormSection>
            </div>
          </div>
        </div>
      )}

      {editorOnly ? <SaveBar saving={saving} saved={saved} saveLabel={isEditing ? "Save service" : "Create service"} /> : null}
    </form>
  );
}
