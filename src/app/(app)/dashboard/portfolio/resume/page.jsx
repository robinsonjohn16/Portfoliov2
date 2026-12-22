'use client';

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { LoadingPage } from "@/components/ui/Loading";
import { useDashboard } from "../../DashboardContext";
import { MessageBanner, SaveBar } from "../SectionPageLayout";
import { dashBtnPrimary } from "@/components/dashboard/ui";
import ModeCards from "./_components/ModeCards";

const LOAD_FAILED_MESSAGE = "Couldn't load your resume settings. Reload the page before making changes.";

export default function ResumePage() {
  const { primaryPortfolio, loadingPortfolios, showToast } = useDashboard();
  const [portfolio, setPortfolio] = useState(null);
  const [mode, setMode] = useState("none");
  const [uploadUrl, setUploadUrl] = useState("");

  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });

  const load = useCallback(async () => {
    if (!primaryPortfolio?.id) { setLoading(false); return; }
    const id = primaryPortfolio.id;
    let loaded = false;
    try {
      const [fullRes, resRes] = await Promise.all([
        fetch(`/api/portfolios/${id}`),
        fetch(`/api/portfolios/${id}/sections/resume`),
      ]);
      if (fullRes.ok) {
        const d = await fullRes.json();
        setPortfolio(d.portfolio);
      }
      if (resRes.ok) {
        const d = await resRes.json();
        setMode(d.resume?.mode || "none");
        setUploadUrl(d.resume?.uploadUrl || "");
        loaded = true;
      }
    } catch (_) {
      // keep defaults
    }
    // Saving the defaults after a failed load would clear the stored resume
    setLoadFailed(!loaded);
    if (!loaded) setMessage({ text: LOAD_FAILED_MESSAGE, type: "error" });
    setLoading(false);
  }, [primaryPortfolio?.id]);

  useEffect(() => { load(); }, [load]);

  const handleSave = async (e) => {
    e?.preventDefault?.();
    if (!primaryPortfolio?.id) return;
    if (loadFailed) {
      setMessage({ text: LOAD_FAILED_MESSAGE, type: "error" });
      return;
    }
    setSaving(true);
    setMessage({ text: "", type: "" });
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}/sections/resume`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, uploadUrl }),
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

  if (loadingPortfolios || loading) {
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

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-5 pb-2">
      <p className="text-[13px] text-muted">
        Give visitors a resume to download — a link you type, or a file you upload.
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

      <SaveBar saving={saving} saved={saved} saveLabel="Save resume" />
    </form>
  );
}
