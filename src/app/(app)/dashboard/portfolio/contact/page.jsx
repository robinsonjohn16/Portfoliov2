'use client';

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Trash2, Link2, Github, Linkedin, Twitter, Instagram, Youtube, Dribbble, Globe, ExternalLink, Mail, Phone as PhoneIcon } from "lucide-react";
import { LoadingPage } from "@/components/ui/Loading";
import { useDashboard } from "../../DashboardContext";
import Link from "next/link";
import { SectionPageLayout, StepSection, MessageBanner, inputClass, labelClass } from "../SectionPageLayout";

const SOCIAL_KEYS = [
  { key: "github",    label: "GitHub",       icon: Github,    placeholder: "https://github.com/username"    },
  { key: "linkedin",  label: "LinkedIn",     icon: Linkedin,  placeholder: "https://linkedin.com/in/username"},
  { key: "twitter",   label: "Twitter / X",  icon: Twitter,   placeholder: "https://twitter.com/username"   },
  { key: "instagram", label: "Instagram",    icon: Instagram, placeholder: "https://instagram.com/username" },
  { key: "youtube",   label: "YouTube",      icon: Youtube,   placeholder: "https://youtube.com/@channel"   },
  { key: "dribbble",  label: "Dribbble",     icon: Dribbble,  placeholder: "https://dribbble.com/username"  },
  { key: "behance",   label: "Behance",      icon: Globe,     placeholder: "https://behance.net/username"   },
  { key: "medium",    label: "Medium",       icon: Globe,     placeholder: "https://medium.com/@username"   },
];
const DEFAULT_SOCIAL = Object.fromEntries(SOCIAL_KEYS.map(({ key }) => [key, ""]));
DEFAULT_SOCIAL.customLinks = [];

const TIPS = [
  "Link your most active social profiles.",
  "Custom links are great for your blog, portfolio site, or resume.",
  "Keep your email visible in your profile settings.",
  "LinkedIn and GitHub are the most-checked by recruiters.",
];

function ContactPreview({ socialLinks }) {
  const filled = SOCIAL_KEYS.filter((s) => socialLinks[s.key]);
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0f0f28] p-5">
      <h3 className="text-[14px] font-semibold text-slate-900 dark:text-white mb-4">Contact Preview</h3>
      {filled.length === 0 ? (
        <div className="flex flex-col items-center py-6 text-center">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-400 mb-3">
            <Link2 className="w-5 h-5" />
          </div>
          <p className="text-[12px] text-slate-400 dark:text-slate-500">Add links to see a preview</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filled.slice(0, 5).map(({ key, label, icon: Icon }) => (
            <div key={key} className="flex items-center gap-2.5 text-[12px]">
              <Icon className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
              <span className="text-slate-600 dark:text-slate-400 font-medium">{label}</span>
              <span className="text-slate-400 dark:text-slate-500 truncate ml-auto text-[11px]">✓ linked</span>
            </div>
          ))}
          {(socialLinks.customLinks || []).length > 0 && (
            <p className="text-[11px] text-slate-400 mt-2">{(socialLinks.customLinks).length} custom link{(socialLinks.customLinks).length !== 1 ? "s" : ""} added</p>
          )}
        </div>
      )}
    </div>
  );
}

function NoPortfolioPrompt() {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center justify-center min-h-[50vh] text-center px-6">
      <div className="w-20 h-20 rounded-3xl bg-violet-500/10 flex items-center justify-center mb-5 text-violet-500">
        <Link2 className="w-10 h-10" />
      </div>
      <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No portfolio yet</h2>
      <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-sm text-sm">Create a portfolio first to edit Contact & Links.</p>
      <Link href="/" className="h-10 px-6 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition-colors">Create Portfolio</Link>
    </motion.div>
  );
}

export default function ContactPage() {
  const { primaryPortfolio, loadingPortfolios, showToast } = useDashboard();
  const [socialLinks, setSocialLinks] = useState({ ...DEFAULT_SOCIAL, customLinks: [] });
  const [loading,     setLoading]     = useState(true);
  const [saving,      setSaving]      = useState(false);
  const [message,     setMessage]     = useState({ text: "", type: "" });
  const [customLabel, setCustomLabel] = useState("");
  const [customUrl,   setCustomUrl]   = useState("");

  const fetchData = useCallback(async () => {
    if (!primaryPortfolio?.id) { setLoading(false); return; }
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}/sections/socialLinks`);
      if (res.ok) {
        const data = await res.json();
        const raw  = data.socialLinks || {};
        setSocialLinks({ ...DEFAULT_SOCIAL, ...raw, customLinks: Array.isArray(raw.customLinks) ? raw.customLinks : [] });
      }
    } catch (_) {}
    setLoading(false);
  }, [primaryPortfolio?.id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const setSocial = (key, value) => setSocialLinks((p) => ({ ...p, [key]: value }));

  const addCustomLink = () => {
    if (!customLabel.trim() || !customUrl.trim()) return;
    setSocial("customLinks", [...(socialLinks.customLinks || []), { label: customLabel.trim(), url: customUrl.trim() }]);
    setCustomLabel(""); setCustomUrl("");
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    setSaving(true);
    setMessage({ text: "", type: "" });
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}/sections/socialLinks`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(socialLinks),
      });
      const data = await res.json();
      if (data?.success) { setMessage({ text: "Contact & links saved.", type: "success" }); showToast?.("Contact & links updated.", "success"); }
      else setMessage({ text: data?.error || "Save failed.", type: "error" });
    } catch { setMessage({ text: "Something went wrong.", type: "error" }); }
    finally  { setSaving(false); }
  };

  if (loadingPortfolios || loading) return <LoadingPage message="Loading your links…" />;
  if (!primaryPortfolio) return <NoPortfolioPrompt />;

  const step1Done = SOCIAL_KEYS.some((s) => !!socialLinks[s.key]);
  const step2Done = (socialLinks.customLinks || []).length > 0;

  return (
    <form onSubmit={handleSave}>
      <SectionPageLayout
        title="Contact & Links"
        description="Connect your digital presence and make it easy for people to reach you."
        icon={<Link2 className="w-7 h-7" />}
        preview={<ContactPreview socialLinks={socialLinks} />}
        tips={TIPS}
        tipsTitle="Tips for Your Links"
        saving={saving}
      >
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0f0f28] p-6 md:p-7 space-y-8">

            {/* Step 1 — Social Profiles */}
            <StepSection number={1} title="Social Profiles" completed={step1Done}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {SOCIAL_KEYS.map(({ key, label, icon: Icon, placeholder }) => (
                  <div key={key} className="space-y-1.5">
                    <label className={`${labelClass} flex items-center gap-2`}>
                      <Icon className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                      {label}
                    </label>
                    <div className="relative">
                      <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500 pointer-events-none" />
                      <input type="url" value={socialLinks[key] || ""}
                        onChange={(e) => setSocial(key, e.target.value)}
                        placeholder={placeholder}
                        className={`${inputClass} pl-10`} />
                    </div>
                  </div>
                ))}
              </div>
            </StepSection>

            <div className="border-t border-slate-100 dark:border-white/[0.06]" />

            {/* Step 2 — Custom Links */}
            <StepSection number={2} title="Custom Links" completed={step2Done}>
              <div className="space-y-3">
                <AnimatePresence initial={false}>
                  {(socialLinks.customLinks || []).map((link, i) => (
                    <motion.div key={`${link.label}-${i}`} initial={{ opacity:0, x:-8 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, scale:0.95 }}
                      className="flex items-center gap-3 p-4 rounded-xl border border-slate-200 dark:border-white/[0.07] bg-slate-50 dark:bg-white/[0.02] group/link">
                      <div className="w-9 h-9 rounded-lg bg-violet-500/10 flex items-center justify-center text-violet-600 dark:text-violet-400 shrink-0">
                        <Link2 className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-semibold text-slate-900 dark:text-white truncate">{link.label}</p>
                        <p className="text-[11px] text-slate-400 dark:text-slate-500 truncate">{link.url}</p>
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover/link:opacity-100 transition-opacity">
                        <a href={link.url} target="_blank" rel="noopener noreferrer"
                          className="p-1.5 rounded-lg hover:bg-violet-50 dark:hover:bg-violet-500/10 text-slate-400 hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                        <button type="button" onClick={() => setSocial("customLinks", socialLinks.customLinks.filter((_, j) => j !== i))}
                          className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-500 transition-colors">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <input type="text" value={customLabel} onChange={(e) => setCustomLabel(e.target.value)}
                    placeholder="Label (e.g. My Medium Blog)" className={`${inputClass} flex-1`} />
                  <input type="url" value={customUrl} onChange={(e) => setCustomUrl(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addCustomLink(); } }}
                    placeholder="https://…" className={`${inputClass} flex-1`} />
                  <button type="button" onClick={addCustomLink}
                    className="h-10 px-5 rounded-xl bg-slate-100 dark:bg-white/[0.06] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 text-[13px] font-semibold hover:bg-violet-50 hover:border-violet-300 dark:hover:bg-violet-500/10 dark:hover:border-violet-500/40 transition-all shrink-0 flex items-center gap-1.5">
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                </div>
              </div>
            </StepSection>
          </div>

          {message.text && <MessageBanner text={message.text} type={message.type} />}
        </div>
      </SectionPageLayout>
    </form>
  );
}
