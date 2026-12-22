'use client';

import { useState, useEffect, useCallback, useMemo, Fragment } from "react";
import {
  Menu,
  Plus,
  Trash2,
  GripVertical,
  RefreshCw,
  Pencil,
  ChevronRight,
  Home,
  User,
  Briefcase,
  FolderKanban,
  BookOpen,
  GraduationCap,
  Award,
  MessageSquare,
  Phone,
  Sparkles,
  Link2,
  Mail,
  ExternalLink,
  Layers,
  RotateCcw,
  Eye,
} from "lucide-react";
import Link from "next/link";
import { LoadingPage } from "@/components/ui/Loading";
import {
  dashBtnPrimary,
  dashBtnSecondary,
  dashBtnGhost,
  dashInput,
} from "@/components/dashboard/ui";
import GlassTooltip from "@/components/ui/GlassTooltip";
import { useDashboard } from "../../DashboardContext";
import { MessageBanner, SaveBar, labelClass } from "../SectionPageLayout";
import {
  DEFAULT_NAVBAR,
  NAV_LINK_TYPES,
  NAVBAR_SECTION_OPTIONS,
  newNavbarItem,
  buildAutoNavLinks,
  resolveNavbar,
  autoLinksToNavbarItems,
} from "@/lib/navbar";
import {
  SECTION_VISIBILITY_OPTIONS,
  DEFAULT_SECTION_VISIBILITY,
  DEFAULT_SECTION_TITLES,
  LIVE_SECTION_IDS,
} from "@/lib/portfolio-sections";
import { getPortfolioSubdomainUrl } from "@/lib/portfolio-url";

const SECTION_ICONS = {
  hero: Home,
  about: User,
  skills: Sparkles,
  projects: FolderKanban,
  publications: BookOpen,
  services: Briefcase,
  experience: Briefcase,
  education: GraduationCap,
  credentials: Award,
  testimonials: MessageSquare,
  contact: Phone,
};

function getItemIcon(item) {
  const sid = item.sectionId || item.id;
  return SECTION_ICONS[sid] || Link2;
}

function defaultSectionOrder() {
  return [...LIVE_SECTION_IDS];
}

function normalizeOrder(order = []) {
  const base = Array.isArray(order) ? order.filter((id) => LIVE_SECTION_IDS.includes(id)) : [];
  const missing = LIVE_SECTION_IDS.filter((id) => !base.includes(id));
  return [...base, ...missing];
}

function VisibilityToggle({ on, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={`Toggle ${label} visibility`}
      onClick={() => onChange(!on)}
      className={`builder-switch ${on ? "is-on" : ""}`}
    />
  );
}

function NavItemAdvanced({ item, profile, onChange }) {
  const linkType = item.linkType || "section";

  return (
    <div className="space-y-3 pt-1">
      <div className="flex flex-wrap gap-1.5">
        {NAV_LINK_TYPES.map((type) => {
          const Icon = type.id === "section" ? Layers : type.id === "email" ? Mail : ExternalLink;
          const active = linkType === type.id;
          return (
            <button
              key={type.id}
              type="button"
              onClick={() => onChange({ linkType: type.id })}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[11px] text-[11px] font-semibold border transition-all ${
                active
                  ? "bg-accent text-white border-accent"
                  : "bg-white/60 dark:bg-white/[0.05] backdrop-blur-md text-muted border-border hover:border-accent/40 hover:text-accent"
              }`}
            >
              <Icon className="w-3 h-3" />
              {type.label}
            </button>
          );
        })}
      </div>
      {linkType === "section" && (
        <select
          value={item.sectionId || item.id || "about"}
          onChange={(e) => onChange({ sectionId: e.target.value })}
          className={dashInput}
        >
          {NAVBAR_SECTION_OPTIONS.map((s) => (
            <option key={s.id} value={s.id}>{s.label}</option>
          ))}
        </select>
      )}
      {linkType === "email" && (
        <input
          type="email"
          value={item.href || profile?.email || ""}
          onChange={(e) => onChange({ href: e.target.value })}
          placeholder={profile?.email || "you@email.com"}
          className={dashInput}
        />
      )}
      {linkType === "url" && (
        <input
          type="text"
          value={item.href || ""}
          onChange={(e) => onChange({ href: e.target.value })}
          placeholder="https://…"
          className={dashInput}
        />
      )}
      <div className="flex flex-wrap gap-4">
        <label className="flex items-center gap-2 cursor-pointer text-[12px] text-muted">
          <input
            type="checkbox"
            checked={item.visible !== false}
            onChange={(e) => onChange({ visible: e.target.checked })}
            className="rounded border-border text-accent focus:ring-accent/20"
          />
          Visible in navbar
        </label>
        {(linkType === "url" || linkType === "email") && (
          <label className="flex items-center gap-2 cursor-pointer text-[12px] text-muted">
            <input
              type="checkbox"
              checked={!!item.openInNewTab}
              onChange={(e) => onChange({ openInNewTab: e.target.checked })}
              className="rounded border-border text-accent focus:ring-accent/20"
            />
            Open in new tab
          </label>
        )}
      </div>
    </div>
  );
}

function MenuLinksPanel({
  navbar,
  setNav,
  profile,
  fallbackLogo,
  displayItems,
  onAddItem,
  onSync,
  onEnableCustom,
  onChangeItem,
  onRemoveItem,
  onReorderItems,
}) {
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [dragIndex, setDragIndex] = useState(null);
  const useCustom = navbar.useCustomItems;

  const handleDrop = (index) => {
    if (!useCustom || dragIndex === null || dragIndex === index) {
      setDragIndex(null);
      return;
    }
    onReorderItems(dragIndex, index);
    setDragIndex(null);
  };

  return (
    <div className="builder-card p-6 md:p-[26px] space-y-5" data-tour="navbar-menu">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h3 className="text-[15px] font-bold text-ink">Menu links</h3>
            <GlassTooltip
              content="These appear in your site header. Sync from sections or customize freely."
              icon
              side="bottom"
            />
          </div>
          <p className="text-[12.5px] text-muted mt-1 leading-relaxed">
            Logo, header links, and call-to-action.
          </p>
        </div>
        <div className="w-9 h-9 rounded-[14px] bg-accent-soft dark:bg-accent-muted flex items-center justify-center text-accent shrink-0">
          <Menu className="w-4 h-4" />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className={labelClass}>Logo text</label>
        <input
          type="text"
          value={navbar.logoText || ""}
          onChange={(e) => setNav({ logoText: e.target.value })}
          placeholder={fallbackLogo}
          className={dashInput}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="space-y-1.5">
          <label className={labelClass}>CTA label</label>
          <input
            type="text"
            value={navbar.ctaLabel || ""}
            onChange={(e) => setNav({ ctaLabel: e.target.value })}
            placeholder="Get in Touch"
            className={dashInput}
          />
        </div>
        <div className="space-y-1.5">
          <label className={labelClass}>CTA destination</label>
          <select
            value={
              navbar.ctaLinkType === "email"
                ? "email"
                : navbar.ctaLinkType === "url"
                  ? "url"
                  : `section:${navbar.ctaSectionId || "contact"}`
            }
            onChange={(e) => {
              const v = e.target.value;
              if (v === "email") setNav({ ctaLinkType: "email" });
              else if (v === "url") setNav({ ctaLinkType: "url" });
              else setNav({ ctaLinkType: "section", ctaSectionId: v.replace("section:", "") });
            }}
            className={dashInput}
          >
            {NAVBAR_SECTION_OPTIONS.map((s) => (
              <option key={s.id} value={`section:${s.id}`}>{s.label} section</option>
            ))}
            <option value="email">Email</option>
            <option value="url">Custom URL</option>
          </select>
        </div>
      </div>

      {(navbar.ctaLinkType === "email" || navbar.ctaLinkType === "url") && (
        <input
          type={navbar.ctaLinkType === "email" ? "email" : "text"}
          value={navbar.ctaHref || ""}
          onChange={(e) => setNav({ ctaHref: e.target.value })}
          placeholder={navbar.ctaLinkType === "email" ? (profile?.email || "you@email.com") : "https://…"}
          className={dashInput}
        />
      )}

      <label className="flex items-center gap-2 cursor-pointer text-[12.5px] text-muted">
        <input
          type="checkbox"
          checked={navbar.showCta !== false}
          onChange={(e) => setNav({ showCta: e.target.checked })}
          className="rounded border-border text-accent focus:ring-accent/20"
        />
        Show CTA in header
      </label>

      <div className="flex flex-wrap gap-2">
        {!useCustom ? (
          <button type="button" onClick={onEnableCustom} className={dashBtnPrimary}>
            <Pencil className="w-3.5 h-3.5" />
            Customize links
          </button>
        ) : (
          <button type="button" onClick={onAddItem} className={dashBtnPrimary}>
            <Plus className="w-3.5 h-3.5" />
            Add link
          </button>
        )}
        <button type="button" onClick={onSync} className={dashBtnSecondary}>
          <RefreshCw className="w-3.5 h-3.5" />
          Sync from sections
        </button>
        <GlassTooltip
          content="Rebuild menu links from sections that are currently visible on your site"
          icon
          side="top"
        />
      </div>

      <div className="space-y-2">
        {!displayItems.length ? (
          <div className="rounded-[16px] border border-dashed border-border py-10 px-4 text-center">
            <p className="text-[13px] font-medium text-ink mb-1">No navigation items yet</p>
            <p className="text-[12px] text-muted">Add items or sync from your live sections.</p>
          </div>
        ) : (
          displayItems.map((item, index) => {
            const Icon = getItemIcon(item);
            const isEditing = editingId === item.id;
            return (
              <Fragment key={item.id}>
                <div
                  draggable={useCustom}
                  onDragStart={() => useCustom && setDragIndex(index)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => handleDrop(index)}
                  className={`rounded-[16px] border border-border bg-subtle/40 dark:bg-white/[0.02] p-3 space-y-2.5 transition-opacity ${
                    dragIndex === index ? "opacity-50" : ""
                  } ${item.visible === false ? "opacity-50" : ""}`}
                >
                  <div className="flex items-center gap-2">
                    {useCustom && (
                      <GripVertical className="w-4 h-4 text-muted shrink-0 cursor-grab active:cursor-grabbing" />
                    )}
                    <div className="w-8 h-8 rounded-[12px] bg-accent-soft dark:bg-accent-muted flex items-center justify-center text-accent shrink-0">
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <input
                      type="text"
                      value={item.label}
                      disabled={!useCustom}
                      onChange={(e) => onChangeItem(item.id, { label: e.target.value })}
                      className={`${dashInput} !h-9 flex-1 min-w-0`}
                    />
                    {useCustom && (
                      <>
                        <button
                          type="button"
                          onClick={() => setEditingId(isEditing ? null : item.id)}
                          className={`p-2 rounded-[11px] transition-colors ${
                            isEditing
                              ? "bg-accent-soft text-accent dark:bg-accent-muted"
                              : "text-muted hover:text-accent hover:bg-accent-soft/60"
                          }`}
                          aria-label="More link options"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          className="p-2 rounded-[11px] text-muted hover:text-danger hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
                          aria-label="Remove link"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                  {useCustom && (
                    <select
                      value={
                        item.linkType === "email"
                          ? "email"
                          : item.linkType === "url"
                            ? "url"
                            : `section:${item.sectionId || item.id || "about"}`
                      }
                      onChange={(e) => {
                        const v = e.target.value;
                        if (v === "email") onChangeItem(item.id, { linkType: "email" });
                        else if (v === "url") onChangeItem(item.id, { linkType: "url", href: item.href || "" });
                        else onChangeItem(item.id, { linkType: "section", sectionId: v.replace("section:", "") });
                      }}
                      className={`${dashInput} !h-9`}
                    >
                      {NAVBAR_SECTION_OPTIONS.map((s) => (
                        <option key={s.id} value={`section:${s.id}`}>{s.label} section</option>
                      ))}
                      <option value="email">Email</option>
                      <option value="url">Custom URL</option>
                    </select>
                  )}
                  {isEditing && useCustom && (
                    <NavItemAdvanced
                      item={item}
                      profile={profile}
                      onChange={(updates) => onChangeItem(item.id, updates)}
                    />
                  )}
                </div>
              </Fragment>
            );
          })
        )}
      </div>

      {/* Advanced logo / CTA fields — keep full schema */}
      <div className="border-t border-border dark:border-white/[0.06] pt-3">
        <button
          type="button"
          onClick={() => setAdvancedOpen((v) => !v)}
          className="w-full flex items-center justify-between text-left py-1"
        >
          <span className="text-[13px] font-semibold text-ink">More</span>
          <ChevronRight
            className={`w-4 h-4 text-muted transition-transform ${advancedOpen ? "rotate-90" : ""}`}
          />
        </button>
        {advancedOpen && (
          <div className="mt-3 space-y-3.5">
            <div className="space-y-1.5">
              <label className={labelClass}>Logo link</label>
              <select
                value={
                  navbar.logoLinkType === "email"
                    ? "email"
                    : navbar.logoLinkType === "url"
                      ? "url"
                      : `section:${navbar.logoSectionId || "hero"}`
                }
                onChange={(e) => {
                  const v = e.target.value;
                  if (v === "email") setNav({ logoLinkType: "email" });
                  else if (v === "url") setNav({ logoLinkType: "url" });
                  else setNav({ logoLinkType: "section", logoSectionId: v.replace("section:", "") });
                }}
                className={dashInput}
              >
                {NAVBAR_SECTION_OPTIONS.map((s) => (
                  <option key={s.id} value={`section:${s.id}`}>{s.label} section</option>
                ))}
                <option value="email">Email</option>
                <option value="url">Custom URL</option>
              </select>
              {(navbar.logoLinkType === "email" || navbar.logoLinkType === "url") && (
                <input
                  type={navbar.logoLinkType === "email" ? "email" : "text"}
                  value={navbar.logoHref || ""}
                  onChange={(e) => setNav({ logoHref: e.target.value })}
                  placeholder={navbar.logoLinkType === "email" ? "you@email.com" : "https://…"}
                  className={dashInput}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SectionVisibilityPanel({
  orderedSections,
  visibility,
  titles,
  onToggle,
  onTitleChange,
  onReorder,
  onReset,
}) {
  const [dragIndex, setDragIndex] = useState(null);

  const handleDrop = (index) => {
    if (dragIndex === null || dragIndex === index) {
      setDragIndex(null);
      return;
    }
    onReorder(dragIndex, index);
    setDragIndex(null);
  };

  return (
    <div className="builder-card p-6 md:p-[26px] space-y-5" data-tour="navbar-sections">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h3 className="text-[15px] font-bold text-ink">Section visibility</h3>
            <GlassTooltip
              content="Hidden sections stay in your dashboard but won’t show on the live site."
              icon
              side="bottom"
            />
          </div>
          <p className="text-[12.5px] text-muted mt-1 leading-relaxed">
            Show, hide, reorder, and rename section headings on your live site.
          </p>
        </div>
        <div className="w-9 h-9 rounded-[14px] bg-accent-soft dark:bg-accent-muted flex items-center justify-center text-accent shrink-0">
          <Layers className="w-4 h-4" />
        </div>
      </div>

      <div className="space-y-2">
        {orderedSections.map((section, index) => {
          const Icon = SECTION_ICONS[section.id] || Layers;
          const on = visibility[section.id] !== false;
          const placeholder =
            DEFAULT_SECTION_TITLES[section.id] || section.label;
          return (
            <div
              key={section.id}
              draggable
              onDragStart={() => setDragIndex(index)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDrop(index)}
              className={`rounded-[16px] border border-border bg-subtle/40 dark:bg-white/[0.02] p-3.5 overflow-visible transition-opacity ${
                dragIndex === index ? "opacity-50" : ""
              }`}
            >
              <div className="flex items-center gap-3">
                <GripVertical className="w-4 h-4 text-muted shrink-0 cursor-grab active:cursor-grabbing" />
                <div
                  className={`w-9 h-9 rounded-[12px] border flex items-center justify-center shrink-0 ${
                    on
                      ? "border-accent/25 bg-accent-soft dark:bg-accent-muted text-accent"
                      : "border-border bg-subtle text-muted"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold text-ink">{section.label}</p>
                  <p className="text-[12px] text-muted truncate">{section.description}</p>
                </div>
                <VisibilityToggle
                  on={on}
                  onChange={(v) => onToggle(section.id, v)}
                  label={section.label}
                />
              </div>
              {section.id !== "hero" ? (
                <div className="mt-3 pt-3 border-t border-border/70 dark:border-white/[0.06]">
                  <label className={`${labelClass} !mb-1.5`}>On-page heading</label>
                  <input
                    type="text"
                    value={titles[section.id] || ""}
                    onChange={(e) => onTitleChange(section.id, e.target.value)}
                    placeholder={placeholder}
                    maxLength={80}
                    className={`${dashInput}`}
                  />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-3 pt-1">
        <p className="text-[12px] text-muted flex items-center gap-1.5">
          <GripVertical className="w-3.5 h-3.5 text-accent/70" />
          Drag to reorder
        </p>
        <button type="button" onClick={onReset} className={`${dashBtnSecondary} !h-9`}>
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>
    </div>
  );
}

const LOAD_FAILED_MESSAGE = "Couldn't load your navigation settings. Reload the page before making changes.";

export default function NavbarPage() {
  const { primaryPortfolio, loadingPortfolios, showToast } = useDashboard();
  const [portfolio, setPortfolio] = useState(null);
  const [navbar, setNavbar] = useState({ ...DEFAULT_NAVBAR, items: [] });
  const [visibility, setVisibility] = useState({ ...DEFAULT_SECTION_VISIBILITY });
  const [sectionTitles, setSectionTitles] = useState({});
  const [sectionOrder, setSectionOrder] = useState(defaultSectionOrder);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });

  const fetchData = useCallback(async () => {
    if (!primaryPortfolio?.id) {
      setLoading(false);
      return;
    }
    let loaded = false;
    try {
      const [fullRes, navRes, visRes, orderRes, titlesRes] = await Promise.all([
        fetch(`/api/portfolios/${primaryPortfolio.id}`),
        fetch(`/api/portfolios/${primaryPortfolio.id}/sections/navbar`),
        fetch(`/api/portfolios/${primaryPortfolio.id}/sections/sectionVisibility`),
        fetch(`/api/portfolios/${primaryPortfolio.id}/sections/sectionOrder`),
        fetch(`/api/portfolios/${primaryPortfolio.id}/sections/sectionTitles`),
      ]);
      if (fullRes.ok) {
        const data = await fullRes.json();
        setPortfolio(data.portfolio);
      }
      if (navRes.ok) {
        const data = await navRes.json();
        setNavbar({
          ...DEFAULT_NAVBAR,
          ...(data.navbar || {}),
          items: Array.isArray(data.navbar?.items)
            ? data.navbar.items.map((item, i) => ({
                ...newNavbarItem(),
                ...item,
                order: item.order ?? i,
              }))
            : [],
        });
      }
      if (visRes.ok) {
        const data = await visRes.json();
        setVisibility({
          ...DEFAULT_SECTION_VISIBILITY,
          ...(data.sectionVisibility || {}),
        });
      }
      if (orderRes.ok) {
        const data = await orderRes.json();
        setSectionOrder(normalizeOrder(data.sectionOrder));
      }
      if (titlesRes.ok) {
        const data = await titlesRes.json();
        // `typeof null === "object"` — treat null/array as empty map
        const raw = data.sectionTitles;
        setSectionTitles(
          raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {}
        );
      }
      loaded = navRes.ok && visRes.ok && orderRes.ok && titlesRes.ok;
    } catch (_) {}
    // Saving replaces the whole section, so defaults left by a failed load must not be saved
    setLoadFailed(!loaded);
    if (!loaded) setMessage({ text: LOAD_FAILED_MESSAGE, type: "error" });
    setLoading(false);
  }, [primaryPortfolio?.id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const profile = portfolio?.profile || {};
  const fallbackLogo = profile?.name?.split(" ")?.[0] || portfolio?.title || "Portfolio";

  const resolved = useMemo(
    () => resolveNavbar(navbar, portfolio || {}, buildAutoNavLinks(portfolio || {})),
    [navbar, portfolio]
  );

  const orderedSections = useMemo(() => {
    const byId = Object.fromEntries(SECTION_VISIBILITY_OPTIONS.map((s) => [s.id, s]));
    return sectionOrder.map((id) => byId[id]).filter(Boolean);
  }, [sectionOrder]);

  const setNav = (patch) => setNavbar((prev) => ({ ...prev, ...patch }));

  const syncFromSections = async () => {
    let source = portfolio;
    // Full portfolio is required to detect which sections have content. If the
    // initial load missed it, refetch before claiming "no sections".
    if (!source?.profile && !source?.projects?.length && !source?.about) {
      try {
        const res = await fetch(`/api/portfolios/${primaryPortfolio.id}`);
        if (res.ok) {
          const data = await res.json();
          source = data.portfolio || source;
          if (data.portfolio) setPortfolio(data.portfolio);
        }
      } catch (_) {}
    }
    const auto = buildAutoNavLinks({
      ...(source || {}),
      sectionVisibility: visibility,
    });
    if (!auto.length) {
      showToast?.("Add content to your sections first.", "error");
      return;
    }
    setNav({
      useCustomItems: true,
      items: autoLinksToNavbarItems(auto),
    });
    showToast?.("Menu synced from your live sections.", "success");
  };

  const enableCustom = () => {
    if (!navbar.items?.length) syncFromSections();
    else setNav({ useCustomItems: true });
  };

  const addItem = () => {
    setNav({
      useCustomItems: true,
      items: [...(navbar.items || []), newNavbarItem({ order: navbar.items?.length || 0 })],
    });
  };

  const updateItem = (id, updates) => {
    setNav({
      items: (navbar.items || []).map((x) => (x.id === id ? { ...x, ...updates } : x)),
    });
  };

  const removeItem = (id) => {
    setNav({ items: (navbar.items || []).filter((x) => x.id !== id) });
  };

  const reorderItems = (from, to) => {
    const items = [...(navbar.items || [])];
    const [moved] = items.splice(from, 1);
    items.splice(to, 0, moved);
    setNav({ items: items.map((item, i) => ({ ...item, order: i })) });
  };

  const toggleSection = (id, value) => {
    setVisibility((prev) => ({ ...prev, [id]: value }));
  };

  const updateSectionTitle = (id, value) => {
    setSectionTitles((prev) => ({ ...prev, [id]: value }));
  };

  const reorderSections = (from, to) => {
    setSectionOrder((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  const resetSections = () => {
    setVisibility({ ...DEFAULT_SECTION_VISIBILITY });
    setSectionOrder(defaultSectionOrder());
    setSectionTitles({});
    showToast?.("Section layout reset to defaults.", "success");
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (loadFailed) {
      setMessage({ text: LOAD_FAILED_MESSAGE, type: "error" });
      return;
    }
    setSaving(true);
    setMessage({ text: "", type: "" });
    try {
      const navPayload = {
        ...navbar,
        items: (navbar.items || []).map(({ id, ...rest }, i) => ({ id, ...rest, order: i })),
      };
      const titlesPayload = Object.fromEntries(
        LIVE_SECTION_IDS.filter((id) => id !== "hero")
          .map((id) => [id, String(sectionTitles[id] || "").trim().slice(0, 80)])
          .filter(([, value]) => value.length > 0)
      );
      const [navRes, visRes, orderRes, titlesRes] = await Promise.all([
        fetch(`/api/portfolios/${primaryPortfolio.id}/sections/navbar`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(navPayload),
        }),
        fetch(`/api/portfolios/${primaryPortfolio.id}/sections/sectionVisibility`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(visibility),
        }),
        fetch(`/api/portfolios/${primaryPortfolio.id}/sections/sectionOrder`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(sectionOrder),
        }),
        fetch(`/api/portfolios/${primaryPortfolio.id}/sections/sectionTitles`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(titlesPayload),
        }),
      ]);
      const [navData, visData, orderData, titlesData] = await Promise.all([
        navRes.json().catch(() => ({})),
        visRes.json().catch(() => ({})),
        orderRes.json().catch(() => ({})),
        titlesRes.json().catch(() => ({})),
      ]);
      if (navData?.success && visData?.success && orderData?.success && titlesData?.success) {
        setMessage({ text: "Navigation & sections saved.", type: "success" });
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
        if (navData.portfolio) setPortfolio(navData.portfolio);
        const savedTitles = titlesData.portfolio?.sectionTitles;
        setSectionTitles(
          savedTitles && typeof savedTitles === "object" && !Array.isArray(savedTitles)
            ? savedTitles
            : titlesPayload
        );
      } else {
        setMessage({
          text:
            titlesData?.error ||
            navData?.error ||
            visData?.error ||
            orderData?.error ||
            "Save failed.",
          type: "error",
        });
      }
    } catch {
      setMessage({ text: "Something went wrong.", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const liveUrl = primaryPortfolio?.slug
    ? getPortfolioSubdomainUrl(primaryPortfolio.slug)
    : null;

  const displayItems = navbar.useCustomItems
    ? navbar.items || []
    : resolved.navLinks.map((link, i) => ({
        id: link.id,
        label: link.label,
        linkType: "section",
        sectionId: link.activeId || link.id,
        href: link.href,
        visible: true,
        order: i,
      }));

  if (loadingPortfolios || loading) return <LoadingPage message="Loading navigation…" />;
  if (!primaryPortfolio) {
    return (
      <div className="builder-card p-10 text-center">
        <h2 className="text-xl font-bold text-ink mb-2">No portfolio yet</h2>
        <Link href="/" className={`${dashBtnPrimary} mt-4 inline-flex`}>Create Portfolio</Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-5 pb-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-muted">
          Menu links and which sections appear on your live site — one place to save.
        </p>
        <div className="flex items-center gap-2">
          {liveUrl && (
            <a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${dashBtnGhost} !h-9`}
            >
              <Eye className="w-3.5 h-3.5" />
              View live site
            </a>
          )}
        </div>
      </div>

      {message.text && <MessageBanner text={message.text} type={message.type} />}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
        <MenuLinksPanel
          navbar={navbar}
          setNav={setNav}
          profile={profile}
          fallbackLogo={fallbackLogo}
          displayItems={displayItems}
          onAddItem={addItem}
          onSync={syncFromSections}
          onEnableCustom={enableCustom}
          onChangeItem={updateItem}
          onRemoveItem={removeItem}
          onReorderItems={reorderItems}
        />
        <SectionVisibilityPanel
          orderedSections={orderedSections}
          visibility={visibility}
          titles={sectionTitles}
          onToggle={toggleSection}
          onTitleChange={updateSectionTitle}
          onReorder={reorderSections}
          onReset={resetSections}
        />
      </div>

      <SaveBar saving={saving} saved={saved} saveLabel="Save all" />

    </form>
  );
}
