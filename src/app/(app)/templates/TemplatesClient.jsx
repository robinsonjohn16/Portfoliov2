"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Check,
  Layout,
  Sparkles,
  Zap,
} from "lucide-react";
import { TEMPLATES } from "@/lib/templates";

const PERKS = [
  { icon: Zap, label: "Instant setup" },
  { icon: Layout, label: "Fully customizable" },
  { icon: BarChart3, label: "Built-in analytics" },
];

export default function TemplatesClient() {
  const router = useRouter();

  return (
    <>
      <header className="mk-hero">
        <span className="mono-label accent">
          <Sparkles size={13} strokeWidth={2.25} aria-hidden="true" />
          {TEMPLATES.length} compositions ready
        </span>
        <h1 className="section-title">Find the layout that fits your work</h1>
        <p className="mk-hero-lede">
          Every template is fully customizable. Pick one that speaks to you and make it yours in minutes — no design skills needed.
        </p>
        <Link href="/demo" className="btn btn-primary" style={{ margin: "0 auto 20px" }}>
          See all {TEMPLATES.length} live
          <ArrowRight size={15} strokeWidth={2.25} aria-hidden="true" />
        </Link>
        <div className="mk-hero-meta">
          {PERKS.map(({ icon: Icon, label }) => (
            <span key={label} className="mk-chip">
              <Icon size={13} strokeWidth={2.25} aria-hidden="true" />
              {label}
            </span>
          ))}
        </div>
      </header>

      <div className="mk-wrap">
        <div className="mk-tpl-grid">
          {TEMPLATES.map((template) => (
            <article key={template.id} className="mk-tpl">
              <div className="mk-tpl-media">
                <Link href={`/demo?t=${template.machineName}`} aria-label={`Open a live sample of ${template.name}`}>
                  <img src={template.image} alt={`${template.name} template`} loading="lazy" />
                </Link>
                <span className="mk-tpl-badge">Free</span>
                <div className="mk-tpl-hover">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => router.push(`/builder?template=${template.machineName}`)}
                  >
                    Use this template
                    <ArrowRight size={15} strokeWidth={2.25} aria-hidden="true" />
                  </button>
                </div>
              </div>
              <div className="mk-tpl-body">
                <h3>{template.name}</h3>
                <p>{template.description}</p>
                <div className="mk-tpl-foot">
                  <span>
                    <Check size={13} strokeWidth={2.5} aria-hidden="true" /> Fully customizable
                  </span>
                  <Link href={`/demo?t=${template.machineName}`} aria-label={`See a live sample of ${template.name}`} style={{ minHeight: 44 }}>
                    See live
                  </Link>
                  <button type="button" style={{ minHeight: 44 }} onClick={() => router.push(`/builder?template=${template.machineName}`)}>
                    Use <ArrowRight size={12} strokeWidth={2.5} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mk-cta">
          <div className="cta-panel">
            <div className="cta-copy">
              <span className="cta-kicker">
                <Sparkles size={13} strokeWidth={2.25} aria-hidden="true" />
                No lock-in
              </span>
              <h2>Can&apos;t decide? Start anywhere.</h2>
              <p>Switch templates later from the dashboard — nothing is permanent.</p>
            </div>
            <div className="cta-actions">
              <Link href="/#hero-cta" className="btn btn-primary">
                Start building
                <ArrowUpRight size={15} strokeWidth={2.25} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
