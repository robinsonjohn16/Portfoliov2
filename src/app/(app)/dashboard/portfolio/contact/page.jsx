'use client';

import { useState, useEffect, useCallback } from "react";
import { motion } from "motion/react";
import { Plus, Trash2, Link2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { LoadingPage } from "@/components/ui/Loading";
import { useDashboard } from "../../DashboardContext";
import Link from "next/link";
import { SectionPageLayout, SectionCard, MessageBanner, SaveBar, inputClass, labelClass } from "../SectionPageLayout";

const SOCIAL_KEYS = [
  { key: "github", label: "GitHub" },
  { key: "linkedin", label: "LinkedIn" },
  { key: "twitter", label: "Twitter / X" },
  { key: "instagram", label: "Instagram" },
  { key: "youtube", label: "YouTube" },
  { key: "dribbble", label: "Dribbble" },
  { key: "behance", label: "Behance" },
  { key: "medium", label: "Medium" },
];

const DEFAULT_SOCIAL = Object.fromEntries(SOCIAL_KEYS.map(({ key }) => [key, ""]));
DEFAULT_SOCIAL.customLinks = [];

function NoPortfolioPrompt() {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center justify-center min-h-[50vh] text-center px-6">
      <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-accent/20 to-accent/5 flex items-center justify-center mb-6 border border-accent/10 shadow-inner">
        <Link2 className="w-12 h-12 text-accent" />
      </div>
      <h2 className="text-2xl font-bold text-ink mb-2">No portfolio yet</h2>
      <p className="text-muted mb-8 max-w-sm text-base">Create your first portfolio to start editing Contact & Links.</p>
      <Link href="/"><Button className="h-12 px-8 rounded-xl font-semibold shadow-md">Create Portfolio</Button></Link>
    </motion.div>
  );
}

export default function ContactPage() {
  const { primaryPortfolio, showToast } = useDashboard();
  const [socialLinks, setSocialLinks] = useState({ ...DEFAULT_SOCIAL, customLinks: [] });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [customLabel, setCustomLabel] = useState("");
  const [customUrl, setCustomUrl] = useState("");

  const fetchData = useCallback(async () => {
    if (!primaryPortfolio?.id) { setLoading(false); return; }
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}/sections/socialLinks`);
      if (res.ok) {
        const data = await res.json();
        const raw = data.socialLinks || {};
        setSocialLinks({
          ...DEFAULT_SOCIAL,
          ...raw,
          customLinks: Array.isArray(raw.customLinks) ? raw.customLinks : [],
        });
      }
    } catch (_) {}
    setLoading(false);
  }, [primaryPortfolio?.id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const setSocial = (key, value) => {
    if (key === "customLinks") {
      setSocialLinks((p) => ({ ...p, customLinks: value }));
    } else {
      setSocialLinks((p) => ({ ...p, [key]: value }));
    }
  };

  const addCustomLink = () => {
    if (!customLabel.trim() || !customUrl.trim()) return;
    setSocial("customLinks", [...(socialLinks.customLinks || []), { label: customLabel.trim(), url: customUrl.trim() }]);
    setCustomLabel("");
    setCustomUrl("");
  };

  const removeCustomLink = (i) => {
    setSocial("customLinks", (socialLinks.customLinks || []).filter((_, idx) => idx !== i));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ text: "", type: "" });
    const payload = { ...socialLinks };
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}/sections/socialLinks`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data?.success) {
        setMessage({ text: "Contact & links saved.", type: "success" });
        showToast?.("Contact & links updated.", "success");
      } else {
        setMessage({ text: data?.error || "Save failed.", type: "error" });
      }
    } catch {
      setMessage({ text: "Something went wrong.", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  if (!primaryPortfolio && !loading) return <NoPortfolioPrompt />;
  if (loading) return <LoadingPage message="Loading contact & links…" />;

  return (
    <SectionPageLayout title="Contact & Links" description="Social profiles and custom links for your portfolio.">
      <form onSubmit={handleSave} className="space-y-6">
        <SectionCard title="Social profiles" description="Full URLs to your profiles.">
          <div className="space-y-4">
            {SOCIAL_KEYS.map(({ key, label }) => (
              <div key={key}>
                <label className={labelClass}>{label}</label>
                <input
                  type="url"
                  value={socialLinks[key] || ""}
                  onChange={(e) => setSocial(key, e.target.value)}
                  placeholder="https://…"
                  className={inputClass}
                />
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Custom links" description="Additional links (blog, portfolio, etc.).">
          <div className="space-y-4">
            {(socialLinks.customLinks || []).map((link, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl border border-border bg-subtle/30">
                <span className="text-sm font-medium text-ink truncate flex-1">{link.label}</span>
                <a href={link.url} target="_blank" rel="noopener noreferrer" className="text-xs text-accent truncate max-w-[180px]">{link.url}</a>
                <button type="button" onClick={() => removeCustomLink(i)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-muted hover:text-red-500 transition">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={customLabel}
                onChange={(e) => setCustomLabel(e.target.value)}
                placeholder="Label (e.g. Personal Blog)"
                className={`${inputClass} flex-1`}
              />
              <input
                type="url"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addCustomLink(); } }}
                placeholder="https://…"
                className={`${inputClass} flex-1`}
              />
              <Button type="button" variant="outline" onClick={addCustomLink} className="shrink-0 rounded-xl">
                <Plus className="w-4 h-4 mr-1.5" /> Add
              </Button>
            </div>
          </div>
        </SectionCard>
        {message.text && <MessageBanner text={message.text} type={message.type} />}
        <SaveBar saving={saving} saveLabel="Save Contact & Links" />
      </form>
    </SectionPageLayout>
  );
}
