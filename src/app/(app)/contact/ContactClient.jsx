"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Mail,
  MessageSquare,
  Send,
  Users,
} from "lucide-react";
import { APP_CONFIG } from "@/lib/config";
import MkGlassSelect from "@/components/landing/MkGlassSelect";

const TOPICS = [
  "General question",
  "Billing & plans",
  "Custom domain help",
  "Partnership / Studio",
  "Something else",
];

const REACH = [
  {
    icon: Mail,
    label: "Email",
    body: "hello@portfolify.app",
    href: "mailto:hello@portfolify.app",
  },
  {
    icon: Clock,
    label: "Hours",
    body: "Mon–Fri · usually under 24h",
  },
  {
    icon: Users,
    label: "Studio / teams",
    body: "Ask about multi-site plans on the form.",
  },
];

export default function ContactClient() {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    topic: TOPICS[0],
    message: "",
  });

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.message.trim()) {
      setError("Please write a message first.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/support/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email,
          need: `Contact page message\nName: ${form.name || "—"}\nTopic: ${form.topic}\n\n${form.message}`,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) setSent(true);
      else setError(data.error || "Could not send your message. Please email us instead.");
    } catch {
      setError("Could not send your message. Please email us instead.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <header className="mk-hero">
        <span className="mono-label accent">
          <MessageSquare size={13} strokeWidth={2.25} aria-hidden="true" />
          We reply within one business day
        </span>
        <h1 className="section-title">Talk to us</h1>
        <p className="mk-hero-lede">
          Questions about plans, domains, or getting your portfolio live — drop a note. Real humans, no ticket maze.
        </p>
      </header>

      <div className="mk-wrap">
        <div className="mk-split">
          <aside className="mk-panel mk-panel--reach">
            <div className="mk-reach-head">
              <span className="mono-label">Reach us</span>
              <h2 className="mk-reach-title">Prefer email?</h2>
              <p className="mk-reach-lede">
                We read every message. For billing or account issues, include the email on your {APP_CONFIG.appName} account.
              </p>
            </div>

            <div className="mk-contact-list">
              {REACH.map(({ icon: Icon, label, body, href }) => (
                <div key={label} className="mk-contact-item">
                  <span className="mk-contact-ico" aria-hidden="true">
                    <Icon size={16} strokeWidth={2} />
                  </span>
                  <div className="mk-contact-copy">
                    <strong>{label}</strong>
                    {href ? <a href={href}>{body}</a> : <span>{body}</span>}
                  </div>
                </div>
              ))}
            </div>

            <Link href="/pricing" className="btn btn-ghost mk-reach-cta">
              See pricing
              <ArrowUpRight size={15} strokeWidth={2.25} aria-hidden="true" />
            </Link>
          </aside>

          <div className="mk-panel mk-panel--form">
            {sent ? (
              <div className="mk-success">
                <span className="mk-success-ico" aria-hidden="true">
                  <CheckCircle2 size={22} strokeWidth={2} />
                </span>
                <h3>Message sent</h3>
                <p>
                  Thanks{form.name ? `, ${form.name.split(" ")[0]}` : ""}. We&apos;ll get back to{" "}
                  <strong>{form.email}</strong> shortly.
                </p>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    setSent(false);
                    setForm({ name: "", email: "", topic: TOPICS[0], message: "" });
                  }}
                >
                  Send another
                </button>
              </div>
            ) : (
              <form className="mk-form" onSubmit={onSubmit} noValidate>
                <div className="mk-form-head">
                  <h2 className="mk-form-title">Send a message</h2>
                  <p className="mk-form-lede">Usually a reply within one business day.</p>
                </div>

                <div className="mk-form-row">
                  <div className="mk-field">
                    <label htmlFor="name">Name</label>
                    <input
                      id="name"
                      name="name"
                      value={form.name}
                      onChange={onChange}
                      autoComplete="name"
                      required
                      placeholder="Alex Morgan"
                    />
                  </div>
                  <div className="mk-field">
                    <label htmlFor="email">Email</label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={onChange}
                      autoComplete="email"
                      required
                      placeholder="you@studio.com"
                    />
                  </div>
                </div>

                <div className="mk-field">
                  <label htmlFor="topic">Topic</label>
                  <MkGlassSelect
                    id="topic"
                    name="topic"
                    value={form.topic}
                    options={TOPICS}
                    onChange={onChange}
                    required
                    aria-label="Topic"
                  />
                </div>

                <div className="mk-field">
                  <label htmlFor="message">Message</label>
                  <textarea
                    id="message"
                    name="message"
                    value={form.message}
                    onChange={onChange}
                    required
                    placeholder="Tell us what you need help with…"
                  />
                </div>

                <p className="mk-form-note">
                  By sending, you agree we may email you about this request. No marketing spam.
                </p>

                {error && <p className="mk-form-note" role="alert">{error}</p>}

                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? "Sending…" : "Send message"}
                  <Send size={15} strokeWidth={2.25} aria-hidden="true" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
