'use client';

import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, CheckCircle2, AlertCircle, X, Trash2, ExternalLink, Link2, Globe, ShieldCheck, Zap } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { LoadingPage } from "@/components/ui/Loading";
import { useDashboard } from "../DashboardContext";

export default function DomainsPage() {
  const { portfolios } = useDashboard();
  const [domains, setDomains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newDomain, setNewDomain] = useState("");
  const [targetPortfolioId, setTargetPortfolioId] = useState("");
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchDomains = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/domains");
      if (res.ok) {
        const data = await res.json();
        setDomains(data.domains || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDomains();
  }, [fetchDomains]);

  async function handleAddDomain(e) {
    e.preventDefault();
    if (!newDomain.trim() || !targetPortfolioId) {
      setError("Please enter a domain and select a portfolio.");
      return;
    }
    setAdding(true);
    setError("");
    try {
      const res = await fetch("/api/domains", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain: newDomain.trim(), portfolioId: targetPortfolioId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to connect domain.");
        return;
      }
      setSuccess("Domain connected! Verification is pending.");
      setNewDomain("");
      setTargetPortfolioId("");
      setShowAddForm(false);
      fetchDomains();
    } catch {
      setError("Something went wrong.");
    } finally {
      setAdding(false);
    }
  }

  async function handleRemoveDomain(domainId) {
    if (!confirm("Disconnect this domain?")) return;
    const res = await fetch(`/api/domains/${domainId}`, { method: "DELETE" });
    if (res.ok) {
      setDomains((prev) => prev.filter((d) => d.id !== domainId));
      setSuccess("Domain disconnected.");
    }
  }

  const customDomains = domains.filter((d) => d.type === "custom");
  const subdomains = domains.filter((d) => d.type === "subdomain");

  if (loading) {
    return <LoadingPage message="Loading domains…" />;
  }

  return (
    <div className="space-y-10 pb-10 w-full">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="font-sans text-4xl font-extrabold text-ink mb-2 tracking-tight">Domains</h1>
          <p className="text-muted font-medium text-lg">Manage how people find your portfolio on the web.</p>
        </div>
        <Button onClick={() => setShowAddForm((v) => !v)} className="h-12 px-6 bg-accent hover:bg-accent-hover text-white border-0 rounded-xl shadow-sm font-bold transition-all">
          <Plus className="w-5 h-5 mr-2" /> Connect Domain
        </Button>
      </div>

      {success && (
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-900/50 rounded-2xl p-6 text-sm text-emerald-700 dark:text-emerald-400 shadow-sm transition-colors">
          <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/40 rounded-xl flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0 transition-colors">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <p className="font-bold text-lg mb-0.5 leading-tight tracking-tight text-emerald-800 dark:text-emerald-100">Success!</p>
            <p className="font-medium opacity-80">{success}</p>
          </div>
          <button className="p-2 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 rounded-lg transition-colors" onClick={() => setSuccess("")}>
            <X className="w-5 h-5" />
          </button>
        </motion.div>
      )}

      <AnimatePresence>
        {showAddForm && (
          <motion.div initial={{ opacity: 0, height: 0, y: -20 }} animate={{ opacity: 1, height: "auto", y: 0 }} exit={{ opacity: 0, height: 0, y: -20 }} className="overflow-hidden">
            <form onSubmit={handleAddDomain} className="bg-surface rounded-2xl border border-border p-8 shadow-sm space-y-6 relative overflow-hidden transition-colors">
              <div className="relative z-10">
                <h2 className="text-2xl font-bold text-ink mb-1 tracking-tight">New Custom Domain</h2>
                <p className="text-muted text-sm font-medium mb-6">Enter the domain you already own to connect it.</p>
              </div>
              {error && (
                <div className="text-sm font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900/50 rounded-xl px-6 py-4 flex items-center gap-3 transition-colors">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  {error}
                </div>
              )}
              <div className="grid md:grid-cols-2 gap-6 relative z-10">
                <div className="space-y-3">
                  <label className="text-[11px] font-bold text-muted uppercase tracking-widest px-1">Domain name</label>
                  <div className="relative group">
                    <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted transition-colors group-focus-within:text-accent" />
                    <input type="text" value={newDomain} onChange={(e) => setNewDomain(e.target.value)} placeholder="e.g. johndoe.com" className="w-full pl-12 pr-4 h-14 rounded-xl border border-border bg-subtle focus:bg-surface focus:border-accent outline-none text-base font-medium transition-all text-ink" />
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-[11px] font-bold text-muted uppercase tracking-widest px-1">Point to Portfolio</label>
                  <select value={targetPortfolioId} onChange={(e) => setTargetPortfolioId(e.target.value)} className="w-full px-5 h-14 rounded-xl border border-border bg-subtle focus:bg-surface focus:border-accent outline-none text-base font-medium transition-all appearance-none cursor-pointer text-ink">
                    <option value="">Select a portfolio…</option>
                    {portfolios.map((p) => (
                      <option key={p.id} value={p.id}>{p.title}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex gap-4 pt-4 relative z-10">
                <Button type="submit" disabled={adding} className="h-14 px-8 bg-accent hover:bg-accent-hover text-white border-0 rounded-xl font-bold shadow-sm transition-all">
                  {adding ? <span className="flex items-center gap-2"><span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /></span> : "Connect Domain"}
                </Button>
                <Button type="button" variant="outline" className="h-14 px-8 border-border text-muted hover:bg-subtle rounded-xl font-bold transition-all" onClick={() => { setShowAddForm(false); setError(""); }}>
                  Cancel
                </Button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="bg-surface rounded-2xl border border-border shadow-sm overflow-hidden flex flex-col transition-colors">
          <div className="p-8 border-b border-border flex items-center justify-between bg-subtle/50 transition-colors">
            <div>
              <h2 className="text-2xl font-bold text-ink mb-1 tracking-tight">Subdomains</h2>
              <p className="text-muted text-sm font-medium">Automatic site URLs</p>
            </div>
            <div className="w-12 h-12 bg-surface rounded-xl border border-border flex items-center justify-center text-muted shadow-sm">
              <ShieldCheck className="w-6 h-6" />
            </div>
          </div>
          <div className="flex-1 p-2">
            {subdomains.length === 0 ? (
              <div className="p-16 text-center">
                <div className="w-16 h-16 bg-subtle rounded-xl flex items-center justify-center text-border mx-auto mb-4 transition-colors">
                  <Globe className="w-8 h-8" />
                </div>
                <p className="text-muted font-bold mb-1">No active subdomains</p>
                <p className="text-xs text-muted">Publish your site to get an URL.</p>
              </div>
            ) : (
              <div className="space-y-1">
                {subdomains.map((d) => (
                  <div key={d.id} className="p-6 flex items-center justify-between rounded-xl hover:bg-subtle/50 transition-all group border border-transparent hover:border-border">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl flex items-center justify-center text-emerald-600 dark:text-emerald-400 transition-colors">
                        <Zap className="w-6 h-6 fill-current" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-lg font-bold text-ink">{d.domain}</span>
                          <a href={`https://${d.domain}`} target="_blank" rel="noreferrer" className="text-muted hover:text-ink transition-colors">
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        </div>
                        {d.portfolio && (
                          <div className="flex items-center gap-1.5 text-xs font-medium text-muted">
                            Pointed to <span className="text-ink font-bold uppercase tracking-tighter">{d.portfolio.title}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-900/20 px-3 py-1.5 rounded-full border border-emerald-100 dark:border-emerald-900/50 transition-colors">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-widest">Active</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-surface rounded-2xl border border-border shadow-sm overflow-hidden flex flex-col transition-colors">
          <div className="p-8 border-b border-border flex items-center justify-between bg-subtle/50 transition-colors">
            <div>
              <h2 className="text-2xl font-bold text-ink mb-1 tracking-tight">Custom Domains</h2>
              <p className="text-muted text-sm font-medium">Your own branding</p>
            </div>
            <div className="w-12 h-12 bg-surface rounded-xl border border-border flex items-center justify-center text-muted shadow-sm transition-colors">
              <Globe className="w-6 h-6" />
            </div>
          </div>
          <div className="flex-1 p-2">
            {customDomains.length === 0 ? (
              <div className="p-16 text-center">
                <div className="w-16 h-16 bg-subtle rounded-xl flex items-center justify-center text-border mx-auto mb-4 transition-colors">
                  <Globe className="w-8 h-8" />
                </div>
                <p className="text-muted font-bold mb-4">No custom domains</p>
                <Button variant="outline" className="rounded-lg font-bold border-border text-muted hover:bg-subtle transition-all shadow-sm" onClick={() => setShowAddForm(true)}>
                  Connect Now
                </Button>
              </div>
            ) : (
              <div className="space-y-1">
                {customDomains.map((d) => (
                  <div key={d.id} className="p-6 flex items-center justify-between rounded-xl hover:bg-subtle/50 transition-all group border border-transparent hover:border-border">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 ${d.verified ? "bg-accent/10 text-accent" : "bg-subtle text-muted"} rounded-xl flex items-center justify-center transition-colors group-hover:scale-110 transition-transform`}>
                        <Globe className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-lg font-bold text-ink">{d.domain}</span>
                          <a href={`https://${d.domain}`} target="_blank" rel="noreferrer" className="text-muted hover:text-ink transition-colors">
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest transition-colors ${d.verified ? "text-emerald-500" : "text-indigo-500"}`}>
                            {d.verified ? <ShieldCheck className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                            {d.verified ? "Verified" : "Pending Verification"}
                          </span>
                        </div>
                      </div>
                    </div>
                    <button onClick={() => handleRemoveDomain(d.id)} className="p-3 text-muted hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-all" title="Disconnect Domain">
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
