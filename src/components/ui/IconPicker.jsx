'use client';

import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@iconify/react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Shapes, X, Loader2 } from "lucide-react";

const DEFAULT_ICONS = [
  "logos:react",
  "logos:nodejs",
  "logos:python",
  "logos:javascript",
  "logos:typescript-icon",
  "logos:html-5",
  "logos:css-3",
  "logos:docker-icon",
  "logos:figma",
  "logos:github-icon",
  "logos:postgresql",
  "logos:mongodb-icon",
  "simple-icons:tailwindcss",
  "simple-icons:nextdotjs",
  "mdi:language-go",
  "mdi:language-rust",
  "mdi:database",
  "mdi:cloud-outline",
  "mdi:palette",
  "mdi:lightning-bolt",
  "mdi:brain",
  "mdi:code-braces",
  "mdi:chart-line",
  "mdi:account-group",
];

async function searchIcons(query) {
  const q = query.trim();
  if (!q) return DEFAULT_ICONS;

  const res = await fetch(
    `https://api.iconify.design/search?query=${encodeURIComponent(q)}&limit=64`
  );
  if (!res.ok) throw new Error("Search failed");
  const data = await res.json();
  return Array.isArray(data?.icons) ? data.icons : [];
}

/**
 * Searchable icon picker powered by Iconify.
 * Stores values as "collection:icon-name" (e.g. "logos:react").
 */
export function IconPicker({ value, onChange, label = "Icon" }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [icons, setIcons] = useState(DEFAULT_ICONS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);
  const debounceRef = useRef(null);

  const runSearch = useCallback(async (q) => {
    setLoading(true);
    setError("");
    try {
      const results = await searchIcons(q);
      setIcons(results.length ? results : DEFAULT_ICONS);
      if (q.trim() && !results.length) setError("No icons found. Try another term.");
    } catch {
      setError("Could not search icons. Check your connection.");
      setIcons(DEFAULT_ICONS);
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
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const handleSelect = (iconId) => {
    onChange?.(iconId);
    setOpen(false);
    setQuery("");
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange?.("");
  };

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
            {value ? <Icon icon={value} width={20} height={20} /> : <Shapes className="w-4 h-4" />}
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
              if (e.target === e.currentTarget) setOpen(false);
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
                  <p className="text-[12px] text-slate-400 dark:text-slate-500 mt-0.5">Search Iconify collections</p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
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
                    placeholder="Search icons… e.g. react, python, design"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.09] bg-slate-50 dark:bg-[#111128] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-400"
                  />
                </div>
              </div>

              <div className="px-5 py-4 max-h-[320px] overflow-y-auto">
                {loading ? (
                  <div className="flex items-center justify-center py-12 text-slate-400">
                    <Loader2 className="w-5 h-5 animate-spin" />
                  </div>
                ) : (
                  <>
                    {error && (
                      <p className="text-[12px] text-amber-600 dark:text-amber-400 mb-3">{error}</p>
                    )}
                    <div className="grid grid-cols-8 gap-1.5">
                      {icons.map((iconId) => (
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
                      onChange?.("");
                      setOpen(false);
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
      </AnimatePresence>
    </>
  );
}
