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

// Templates with a drawn cover are the newest, so they open the gallery.
const isNew = (t) => Boolean(t.image?.startsWith("/templates/covers/"));
const GALLERY = [...TEMPLATES.filter(isNew), ...TEMPLATES.filter((t) => !isNew(t))];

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
          {GALLERY.map((template) => (
            <article key={template.id} className="mk-tpl">
              <div className="mk-tpl-media">
                <img src={template.image} alt={template.name} loading="lazy" />
                <span className="mk-tpl-badge">Free</span>
                <div className="mk-tpl-hover">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => router.push("/builder")}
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
                  {isNew(template) ? (
                    <a href={`/template-demo/${template.machineName}`} target="_blank" rel="noopener noreferrer" aria-label={`See a sample of ${template.name}`} style={{ display: "inline-flex", alignItems: "center", minHeight: 44 }}>
                      See sample
                    </a>
                  ) : null}
                  <button type="button" onClick={() => router.push("/builder")}>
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
