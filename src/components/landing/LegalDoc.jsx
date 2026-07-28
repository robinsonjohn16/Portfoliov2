import Link from "next/link";
import { Scale } from "lucide-react";
import { APP_CONFIG } from "@/lib/config";

const LEGAL_NAV = [
  { href: "/terms", label: "Terms of Service" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/cookies", label: "Cookie Policy" },
  { href: "/contact", label: "Contact" },
];

/**
 * Shared layout for Terms / Privacy / Cookies pages.
 */
export default function LegalDoc({
  eyebrow = "Legal",
  title,
  lede,
  updated,
  currentPath,
  sections = [],
}) {
  const brand = APP_CONFIG.appName.replace(/\.io$/i, "");

  return (
    <>
      <header className="mk-hero mk-hero--legal">
        <span className="mono-label accent">
          <Scale size={13} strokeWidth={2.25} aria-hidden="true" />
          {eyebrow}
        </span>
        <h1 className="section-title">{title}</h1>
        {lede ? <p className="mk-hero-lede">{lede}</p> : null}
        {updated ? (
          <p className="mk-legal-updated">Last updated {updated}</p>
        ) : null}
      </header>

      <div className="mk-wrap mk-wrap--legal">
        <aside className="mk-legal-nav" aria-label="Legal pages">
          <p className="mk-legal-nav-label">{brand} policies</p>
          <nav>
            {LEGAL_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={currentPath === item.href ? "is-active" : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mk-legal-toc">
            <p className="mk-legal-nav-label">On this page</p>
            <nav aria-label="On this page">
              {sections.map((s) => (
                <a key={s.id} href={`#${s.id}`}>
                  {s.title}
                </a>
              ))}
            </nav>
          </div>
        </aside>

        <article className="mk-panel mk-legal-doc">
          {sections.map((s) => (
            <section key={s.id} id={s.id} className="mk-legal-section">
              <h2>{s.title}</h2>
              {s.paragraphs?.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              {s.list?.length ? (
                <ul>
                  {s.list.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : null}
              {s.note ? <p className="mk-legal-note">{s.note}</p> : null}
            </section>
          ))}

          <footer className="mk-legal-foot">
            <p>
              Questions about these policies?{" "}
              <Link href="/contact">Contact us</Link>.
            </p>
          </footer>
        </article>
      </div>
    </>
  );
}
