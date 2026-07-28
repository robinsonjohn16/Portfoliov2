'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@iconify/react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Shapes, X, Loader2 } from "lucide-react";
import { suggestIconForLabel } from "@/lib/icon-suggest";
import { SavedMedia } from "@/components/ui/SavedMedia";

const ICON_PICKER_PRESETS = {
  general: [
    {
      label: "Communication & social",
      icons: [
        "logos:slack-icon", "logos:microsoft-teams", "logos:discord-icon",
        "logos:telegram", "logos:whatsapp-icon", "logos:linkedin-icon",
        "logos:twitter", "logos:instagram-icon",
      ],
    },
    {
      label: "Creative & design",
      icons: [
        "logos:figma", "logos:adobe-photoshop", "logos:adobe-illustrator",
        "logos:sketch", "logos:dribbble-icon", "logos:behance",
        "logos:canva", "logos:invision-icon",
      ],
    },
    {
      label: "Business & marketing",
      icons: [
        "logos:salesforce", "logos:hubspot", "logos:stripe", "logos:paypal",
        "logos:shopify", "logos:mailchimp", "logos:intercom-icon", "logos:zapier-icon",
      ],
    },
    {
      label: "Productivity",
      icons: [
        "logos:notion-icon", "logos:google-drive", "logos:dropbox", "logos:trello",
        "logos:asana", "logos:evernote", "logos:todoist-icon", "logos:airtable",
      ],
    },
    {
      label: "Learning & media",
      icons: [
        "logos:coursera-icon", "logos:udemy-icon", "logos:edx", "logos:khan-academy",
        "logos:duolingo", "logos:medium-icon", "logos:youtube-icon", "logos:spotify-icon",
      ],
    },
    {
      label: "Everyday tools",
      icons: [
        "logos:google-icon", "logos:microsoft-icon", "logos:apple", "logos:github-icon",
        "logos:wordpress-icon", "logos:google-analytics", "logos:zoom-icon", "logos:webflow",
      ],
    },
  ],
  services: [
    {
      label: "Design & branding",
      icons: [
        "logos:figma", "logos:adobe-photoshop", "logos:adobe-illustrator",
        "logos:sketch", "logos:canva", "logos:invision-icon",
        "logos:dribbble-icon", "logos:behance",
      ],
    },
    {
      label: "Web & e-commerce",
      icons: [
        "logos:wordpress-icon", "logos:webflow", "logos:shopify", "simple-icons:wix",
        "logos:html-5", "logos:css-3", "logos:vercel-icon", "logos:netlify",
      ],
    },
    {
      label: "Marketing & social",
      icons: [
        "logos:google-analytics", "simple-icons:googleads", "logos:mailchimp",
        "logos:hubspot", "logos:facebook", "logos:instagram-icon",
        "logos:twitter", "simple-icons:tiktok",
      ],
    },
    {
      label: "Content & media",
      icons: [
        "logos:youtube-icon", "logos:vimeo-icon", "logos:medium-icon",
        "logos:spotify-icon", "logos:adobe-premiere", "logos:adobe-after-effects",
        "logos:notion-icon", "logos:obsidian-icon",
      ],
    },
    {
      label: "Business & client work",
      icons: [
        "logos:stripe", "logos:paypal", "logos:salesforce", "logos:zapier-icon",
        "logos:intercom-icon", "simple-icons:calendly", "logos:zoom-icon",
        "logos:slack-icon",
      ],
    },
    {
      label: "Development & cloud",
      icons: [
        "logos:github-icon", "logos:gitlab", "logos:docker-icon", "logos:aws",
        "logos:google-cloud", "logos:heroku-icon", "logos:digital-ocean",
        "logos:cloudflare",
      ],
    },
  ],
  links: [
    {
      label: "Social networks",
      icons: [
        "logos:github-icon", "logos:linkedin-icon", "logos:twitter", "logos:instagram-icon",
        "logos:facebook", "logos:youtube-icon", "simple-icons:tiktok", "logos:discord-icon",
      ],
    },
    {
      label: "Creative & professional",
      icons: [
        "logos:dribbble-icon", "logos:behance", "logos:medium-icon", "simple-icons:substack",
        "logos:stackoverflow-icon", "logos:deviantart-icon", "simple-icons:artstation", "logos:upwork-icon",
      ],
    },
    {
      label: "Publishing & sites",
      icons: [
        "logos:notion-icon", "logos:wordpress-icon", "logos:webflow", "logos:spotify-icon",
        "simple-icons:hashnode", "logos:dev-to-icon", "logos:vercel-icon", "logos:netlify",
      ],
    },
    {
      label: "Contact & messaging",
      icons: [
        "logos:telegram", "logos:whatsapp-icon", "simple-icons:calendly", "logos:zoom-icon",
        "logos:slack-icon", "logos:microsoft-teams", "mdi:email-outline", "mdi:link-variant",
      ],
    },
  ],
  tech: [
    {
      label: "Languages",
      icons: [
        "logos:javascript", "logos:typescript-icon", "logos:python", "logos:java",
        "mdi:language-go", "mdi:language-rust", "logos:php", "logos:ruby",
      ],
    },
    {
      label: "Frameworks",
      icons: [
        "logos:react", "logos:vue", "logos:angular-icon", "simple-icons:nextdotjs",
        "logos:nodejs", "logos:django-icon", "logos:laravel", "logos:flutter",
      ],
    },
    {
      label: "Data & cloud",
      icons: [
        "logos:postgresql", "logos:mongodb-icon", "logos:redis", "logos:docker-icon",
        "logos:kubernetes", "logos:aws", "logos:google-cloud", "logos:azure-icon",
      ],
    },
    {
      label: "Design & tools",
      icons: [
        "logos:figma", "logos:sketch", "simple-icons:tailwindcss", "logos:html-5",
        "logos:css-3", "logos:git-icon", "logos:github-icon", "logos:vercel-icon",
      ],
    },
  ],
};

function getFlatPresetIcons(preset = "general") {
  const groups = ICON_PICKER_PRESETS[preset] || ICON_PICKER_PRESETS.general;
  const seen = new Set();
  const flat = [];
  for (const group of groups) {
    for (const icon of group.icons) {
      if (!seen.has(icon)) {
        seen.add(icon);
        flat.push(icon);
      }
    }
  }
  return flat;
}

async function searchIcons(query) {
  const q = query.trim();
  if (!q) return { mode: "preset", icons: [] };

  const alias = await suggestIconForLabel(q);
  if (alias) {
    const res = await fetch(
      `https://api.iconify.design/search?query=${encodeURIComponent(q)}&limit=64`
    );
    const extra = res.ok ? (await res.json())?.icons || [] : [];
    return {
      mode: "search",
      icons: [alias, ...extra.filter((id) => id !== alias)].slice(0, 64),
    };
  }

  const res = await fetch(
    `https://api.iconify.design/search?query=${encodeURIComponent(q)}&limit=64`
  );
  if (!res.ok) throw new Error("Search failed");
  const data = await res.json();
  return {
    mode: "search",
    icons: Array.isArray(data?.icons) ? data.icons : [],
  };
}

/**
 * @param {"general"|"tech"|"services"|"links"} preset - Icons shown on first open
 */
export function IconPicker({
  value,
  onChange,
  label = "Icon",
  preset = "general",
}) {
  const presetGroups = useMemo(
    () => ICON_PICKER_PRESETS[preset] || ICON_PICKER_PRESETS.general,
    [preset]
  );
  const fallbackFlat = useMemo(() => getFlatPresetIcons(preset), [preset]);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [searchIconsList, setSearchIconsList] = useState([]);
  const [displayMode, setDisplayMode] = useState("preset");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);
  const debounceRef = useRef(null);
  // Portal target: any ancestor with backdrop-filter (.builder-card) becomes the
  // containing block for position:fixed, which would trap the modal inside the card.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const closePicker = useCallback(() => {
    setOpen(false);
    setQuery("");
    setSearchIconsList([]);
    setDisplayMode("preset");
    setError("");
  }, []);

  const runSearch = useCallback(async (q) => {
    if (!q.trim()) {
      setDisplayMode("preset");
      setSearchIconsList([]);
      setError("");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const result = await searchIcons(q);
      setDisplayMode(result.mode);
      setSearchIconsList(result.icons);
      if (!result.icons.length) {
        setError("No icons found. Try another term.");
      }
    } catch {
      setError("Could not search icons. Check your connection.");
      setDisplayMode("search");
      setSearchIconsList([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => inputRef.current?.focus(), 80);
    return () => clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => runSearch(query), 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, open, runSearch]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") closePicker();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, closePicker]);

  const handleSelect = (iconId) => {
    onChange?.(iconId, { manual: true });
    closePicker();
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange?.("", { manual: false });
  };

  const showGrouped = displayMode === "preset" && !query.trim();
  const gridIcons = showGrouped ? fallbackFlat : searchIconsList;

  return (
    <>
      <div className="space-y-1.5">
        {label && (
          <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest block">
            {label}
          </label>
        )}
        <div className="relative group inline-flex">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="h-10 w-10 rounded-xl border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#111128] flex items-center justify-center text-slate-500 dark:text-slate-400 hover:border-violet-400 dark:hover:border-violet-500/50 hover:text-violet-600 dark:hover:text-violet-400 transition-all shrink-0"
            title={value ? `Icon: ${value}` : "Pick an icon"}
          >
            {value ? <SavedMedia value={value} size={20} /> : <Shapes className="w-4 h-4" />}
          </button>
          {value && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-slate-200 dark:bg-slate-600 text-slate-600 dark:text-slate-200 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              aria-label="Clear icon"
            >
              <X className="w-2.5 h-2.5" />
            </button>
          )}
        </div>
      </div>

      {mounted && createPortal(
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4"
            style={{ background: "rgba(15, 10, 30, 0.55)", backdropFilter: "blur(6px)" }}
            onClick={(e) => {
              if (e.target === e.currentTarget) closePicker();
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
              className="relative w-full max-w-lg rounded-2xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#0f0f28] shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-white/[0.06]">
                <div>
                  <h3 className="text-[15px] font-semibold text-slate-900 dark:text-white">Choose an icon</h3>
                  <p className="text-[12px] text-slate-400 dark:text-slate-500 mt-0.5">
                    {showGrouped ? "Browse categories or search anything" : "Search results"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closePicker}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="px-5 py-3 border-b border-slate-100 dark:border-white/[0.06]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={
                      preset === "tech"
                        ? "Search… e.g. react, python, docker"
                        : preset === "services"
                          ? "Search… e.g. branding, SEO, web design"
                          : preset === "links"
                            ? "Search… e.g. blog, portfolio, newsletter"
                            : "Search… e.g. leadership, design, writing"
                    }
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.09] bg-slate-50 dark:bg-[#111128] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-400"
                  />
                </div>
              </div>

              <div className="px-5 py-4 max-h-[360px] overflow-y-auto">
                {loading ? (
                  <div className="flex items-center justify-center py-12 text-slate-400">
                    <Loader2 className="w-5 h-5 animate-spin" />
                  </div>
                ) : (
                  <>
                    {error && (
                      <p className="text-[12px] text-amber-600 dark:text-amber-400 mb-3">{error}</p>
                    )}
                    {showGrouped ? (
                      <div className="space-y-4">
                        {presetGroups.map((group) => (
                          <div key={group.label}>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-2">
                              {group.label}
                            </p>
                            <div className="grid grid-cols-8 gap-1.5">
                              {group.icons.map((iconId) => (
                                <button
                                  key={iconId}
                                  type="button"
                                  onClick={() => handleSelect(iconId)}
                                  title={iconId}
                                  className={`h-10 w-full rounded-lg flex items-center justify-center transition-all ${
                                    value === iconId
                                      ? "bg-violet-100 dark:bg-violet-500/20 ring-2 ring-violet-500/40"
                                      : "hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                                  }`}
                                >
                                  <Icon icon={iconId} width={22} height={22} />
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="grid grid-cols-8 gap-1.5">
                        {gridIcons.map((iconId) => (
                          <button
                            key={iconId}
                            type="button"
                            onClick={() => handleSelect(iconId)}
                            title={iconId}
                            className={`h-10 w-full rounded-lg flex items-center justify-center transition-all ${
                              value === iconId
                                ? "bg-violet-100 dark:bg-violet-500/20 text-violet-600 dark:text-violet-400 ring-2 ring-violet-500/40"
                                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                            }`}
                          >
                            <Icon icon={iconId} width={22} height={22} />
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>

              {value && (
                <div className="px-5 py-3 border-t border-slate-100 dark:border-white/[0.06] bg-slate-50/80 dark:bg-white/[0.02] flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[12px] text-slate-500 dark:text-slate-400">
                    <Icon icon={value} width={18} height={18} />
                    <span className="font-mono truncate max-w-[220px]">{value}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onChange?.("", { manual: false });
                      closePicker();
                    }}
                    className="text-[12px] font-medium text-red-500 hover:text-red-600"
                  >
                    Remove
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
      document.body
      )}
    </>
  );
}
