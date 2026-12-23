// @ts-nocheck
"use client";

/**
 * Behaviour shared by the illustrated templates: data clean-up, menu, picture viewer, contact form.
 * It holds no look. Every template brings its own composition, type and colour.
 */
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import ContactFormRenderer from "@/components/ui/ContactFormRenderer";
import { SavedMedia } from "@/components/ui/SavedMedia";
import { isSectionVisible, getOrderedLiveSections, getSectionTitle } from "@/lib/portfolio-sections";
import { buildAutoNavLinks, resolveNavbar } from "@/lib/navbar";
import { resolvePortfolioLogo } from "@/lib/portfolio-brand-assets";
import { fontHref } from "./fonts";
import { KIT_CSS } from "./kit-css";

const SOCIAL_META = {
  github: ["GitHub", "simple-icons:github"],
  linkedin: ["LinkedIn", "simple-icons:linkedin"],
  twitter: ["X", "simple-icons:x"],
  instagram: ["Instagram", "simple-icons:instagram"],
  youtube: ["YouTube", "simple-icons:youtube"],
  dribbble: ["Dribbble", "simple-icons:dribbble"],
  behance: ["Behance", "simple-icons:behance"],
  medium: ["Medium", "simple-icons:medium"],
};

const has = (v) => typeof v === "string" && v.trim() !== "";
const isUrl = (v) => /^https?:\/\//i.test(String(v || "").trim());
const arr = (v) => (Array.isArray(v) ? v : []);
const list = (v, keep) =>
  arr(v).filter((x) => x && keep(x)).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
export const year = (v) => (has(v) ? v.split("-")[0] : "");
export const span = (x) => {
  const from = year(x?.startDate);
  const to = x?.currentlyWorking || x?.currentlyStudying ? "Present" : year(x?.endDate);
  return from && to && from !== to ? `${from}–${to}` : from || to;
};
export const hrefOf = (v) => (/^(https?:|mailto:|tel:|#|\/)/i.test(v) ? v : `https://${v}`);
const ext = (href) => (isUrl(href) ? { target: "_blank", rel: "noopener noreferrer" } : {});

/** One clean object for a template to draw from. Empty fields come back as "" or []. */
export function usePortfolio(portfolio) {
  return useMemo(() => {
    const p = portfolio || {};
    const profile = p.profile || {};
    const about = p.about || {};
    const social = p.socialLinks || {};
    const skills = list(p.skills, (s) => has(s.name));
    const groups = [];
    for (const s of skills) {
      const name = s.category || "General";
      const g = groups.find((x) => x.name === name);
      if (g) g.items.push(s);
      else groups.push({ name, items: [s] });
    }
    const projects = list(p.projects, (x) => has(x.title) || has(x.description)).map((x) => {
      const gallery = [...new Set([x.thumbnail, ...arr(x.images)].filter(Boolean))];
      return { ...x, title: x.title || "", gallery, cover: gallery[0] || "", years: span(x) };
    });
    return {
      id: p.id,
      raw: p,
      profile,
      about,
      name: profile.name || p.title || "",
      headline: profile.headline || "",
      tagline: profile.tagline || "",
      avatar: profile.avatar || "",
      photo: about.aboutImage || profile.avatar || "",
      paragraphs: String(about.description || "").split(/\n\s*\n/).filter(has),
      highlights: arr(about.highlights).map((h) => (typeof h === "string" ? { text: h } : h)).filter((h) => has(h?.text)),
      languages: arr(profile.languages).filter((l) => has(l?.name)),
      skills,
      groups,
      projects,
      publications: list(p.publications, (x) => has(x.title)),
      services: list(p.services, (x) => has(x.title) && !x.hidden),
      experience: list(p.experience, (x) => has(x.role) || has(x.company)),
      education: list(p.education, (x) => has(x.institution) || has(x.degree)),
      certifications: list(p.certifications, (x) => has(x.title)),
      achievements: list(p.achievements, (x) => has(x.title)),
      testimonials: list(p.testimonials, (x) => has(x.message)),
      socials: Object.keys(SOCIAL_META).filter((k) => has(social[k])).map((k) => ({ key: k, label: SOCIAL_META[k][0], icon: SOCIAL_META[k][1], url: hrefOf(social[k]) })),
      customLinks: arr(social.customLinks).filter((l) => has(l?.url)),
      contactForm: p.contactForm,
      nav: resolveNavbar(p.navbar || {}, p, buildAutoNavLinks(p)),
      logo: resolvePortfolioLogo(p),
      order: getOrderedLiveSections(p.sectionVisibility, p.sectionOrder).filter((id) => isSectionVisible(p.sectionVisibility, id)),
      t: (id, fallback) => getSectionTitle(p.sectionTitles || {}, id, fallback),
    };
  }, [portfolio]);
}

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Keeps the customer's name whole: when a word is wider than its place, the hero heading gets smaller until it fits.
 * Names that already fit are left alone.
 */
function useNameFit() {
  const id = useId();
  const root = useRef(null);
  const rule = useRef(null);
  const fit = useCallback(() => {
    const el = root.current;
    const h1 = el?.querySelector(".sec-hero h1");
    if (!h1 || !rule.current || h1.querySelector("svg")) return;
    const set = (px, wrap) => {
      rule.current.textContent = `[data-fit="${id}"] .sec-hero h1{overflow-wrap:${wrap}!important;${px ? `font-size:${px}px!important` : ""}}`;
    };
    const range = document.createRange();
    range.selectNodeContents(h1);
    const spills = () => {
      const box = el.getBoundingClientRect();
      const ink = range.getBoundingClientRect();
      return ink.right > box.right - 6 || ink.left < box.left - 1 || h1.scrollWidth > h1.clientWidth + 3;
    };
    set(0, "normal");
    let px = parseFloat(getComputedStyle(h1).fontSize);
    for (let i = 0; i < 40 && px > 26 && spills(); i++) set((px = Math.floor(px * 95) / 100), "normal");
    if (spills()) set(px, "anywhere");
  }, [id]);
  useIsoLayoutEffect(fit);
  useEffect(() => {
    let width = 0;
    const seen = new ResizeObserver(() => {
      const w = root.current?.clientWidth || 0;
      if (w === width) return;
      width = w;
      fit();
    });
    seen.observe(root.current);
    document.fonts?.addEventListener?.("loadingdone", fit);
    return () => {
      seen.disconnect();
      document.fonts?.removeEventListener?.("loadingdone", fit);
    };
  }, [fit]);
  return [id, root, rule];
}

/** Page root: fonts, base rules, the template's own CSS, colours as variables, and the picture viewer. */
export function Shell({ name, css, fonts = [], vars, view, viewport, children }) {
  const href = fontHref(fonts);
  const [fitId, root, rule] = useNameFit();
  // The fonts load without holding back the page: text shows in a fallback face first.
  const fontTag = href ? `<link rel="stylesheet" href="${href.replace(/&/g, "&amp;")}" media="print" onload="this.media='all'">` : "";
  const narrow = viewport === "mobile" ? { maxWidth: 400, marginInline: "auto" } : null;
  return (
    <div className={`tk ${name}`} data-fit={fitId} ref={root} style={{ ...vars, ...narrow }}>
      {fontTag ? <span hidden suppressHydrationWarning dangerouslySetInnerHTML={{ __html: fontTag }} /> : null}
      <style dangerouslySetInnerHTML={{ __html: KIT_CSS + css }} />
      <style ref={rule} />
      {children}
      {view?.node}
    </div>
  );
}

/** Turns a customization object into CSS variables: primaryColor becomes --primary. */
export function colorVars(merged) {
  const out = {};
  for (const [k, v] of Object.entries(merged)) if (k.endsWith("Color")) out[`--${k.slice(0, -5)}`] = v;
  return out;
}

const SMALL = ["education", "credentials", "publications"];

/** Draws the visible sections in the customer's order. Small neighbours share one row (`trio`). */
export function Sections({ d, map, trioBefore = null }) {
  const rows = [];
  for (const id of d.order) {
    if (!map[id]) continue;
    const last = rows[rows.length - 1];
    if (SMALL.includes(id) && last?.small) last.ids.push(id);
    else rows.push({ small: SMALL.includes(id), ids: [id] });
  }
  return (
    <main>
      {rows.map((r) => (r.small ? <div className={`trio trio-${r.ids.length}`} key={r.ids[0]}>{trioBefore}{r.ids.map((id) => <Frag key={id}>{map[id]}</Frag>)}</div> : <Frag key={r.ids[0]}>{map[r.ids[0]]}</Frag>))}
    </main>
  );
}
const Frag = ({ children }) => <>{children}</>;

/** One section. `before` is drawn ahead of the heading, for edges and backdrops. */
export function Sec({ id, d, title, className = "", before = null, children }) {
  return (
    <section id={id} data-section={id} className={`sec sec-${id} ${className}`}>
      {before}
      {title ? <h2>{d.t(id, title)}</h2> : null}
      {children}
    </section>
  );
}

export function Pic({ src, alt = "", className = "", fallback = null, eager }) {
  const [bad, setBad] = useState(null);
  // A picture can fail before React is listening, so look once more when the element appears.
  const check = useCallback((el) => { if (el?.complete && !el.naturalWidth) setBad(src); }, [src]);
  if (!src || bad === src) return fallback;
  // eslint-disable-next-line @next/next/no-img-element -- uploads are local paths and remote hosts are not configured
  return <img ref={check} src={src} alt={alt} className={className} loading={eager ? "eager" : "lazy"} decoding="async" onError={() => setBad(src)} />;
}

const jump = (href) => (e) => {
  if (!href?.startsWith("#")) return;
  const el = document.getElementById(href.slice(1));
  if (!el) return;
  e.preventDefault();
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
};

export function Go({ href, tab, event, label, className, children, ...rest }) {
  if (!href) return null;
  const mark = event ? { "data-analytics-event": event, "data-analytics-label": label } : {};
  return (
    <a href={href} className={className} onClick={jump(href)} {...(tab ? { target: "_blank", rel: "noopener noreferrer" } : ext(href))} {...mark} {...rest}>
      {children}
    </a>
  );
}

export function Brand({ d, className = "" }) {
  return (
    <Go href={d.nav.logoHref || "#hero"} className={`brand ${className}`}>
      <Pic src={d.logo} className="brand-mark" eager />
      <span>{d.nav.logoText || d.name}</span>
    </Go>
  );
}

export function Cta({ d, className = "cta" }) {
  if (!d.nav.showCta || !d.nav.ctaHref) return null;
  return <Go href={d.nav.ctaHref} tab={d.nav.ctaOpenInNewTab} className={className} event="contact_click" label="Menu">{d.nav.ctaLabel}</Go>;
}

/** Desktop links plus a phone menu. `max` links show on desktop; the rest stay in the full menu. */
export function Nav({ d, className = "", max = 6, children }) {
  const [open, setOpen] = useState(false);
  const btn = useRef(null);
  const panel = useRef(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    const trigger = btn.current;
    document.body.style.overflow = "hidden";
    panel.current?.querySelector("a,button")?.focus();
    const key = (e) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key !== "Tab") return;
      const f = [...panel.current.querySelectorAll("a,button")];
      const edge = e.shiftKey ? f[0] : f[f.length - 1];
      if (document.activeElement === edge) {
        e.preventDefault();
        (e.shiftKey ? f[f.length - 1] : f[0]).focus();
      }
    };
    window.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", key);
      trigger?.focus();
    };
  }, [open]);
  const links = d.nav.navLinks || [];
  const more = links.length > max;
  return (
    <header className={`nav ${more ? "nav-more" : ""} ${className}`}>
      <Brand d={d} />
      {children}
      <nav className="nav-links" aria-label="Main">
        {links.slice(0, max).map((l) => <Go key={l.id} href={l.href} tab={l.openInNewTab}>{l.label}</Go>)}
      </nav>
      <Cta d={d} className="cta nav-cta" />
      <button ref={btn} type="button" className="nav-btn" aria-expanded={open} onClick={() => setOpen(true)}>Menu</button>
      {open ? (
        <div className="nav-panel" role="dialog" aria-modal="true" aria-label="Menu" ref={panel} onClick={(e) => e.target.closest("a") && setOpen(false)}>
          <button type="button" className="nav-close" onClick={() => setOpen(false)}>Close</button>
          <div className="nav-list">
            {links.map((l) => <Go key={l.id} href={l.href} tab={l.openInNewTab}>{l.label}</Go>)}
            <Cta d={d} />
          </div>
        </div>
      ) : null}
    </header>
  );
}

/** Full-screen picture viewer. `const view = useViewer()`, then `view.open(list, index, title)`. */
export function useViewer() {
  const [s, setS] = useState(null);
  const open = useCallback((pics, i = 0, title = "") => pics?.length && setS({ pics, i, title, from: document.activeElement }), []);
  return { open, node: s ? <Viewer s={s} setS={setS} /> : null };
}

function Viewer({ s, setS }) {
  const box = useRef(null);
  const { pics, i, title, from } = s;
  const step = useCallback((n) => setS((v) => v && { ...v, i: (v.i + n + v.pics.length) % v.pics.length }), [setS]);
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    box.current?.focus();
    const key = (e) => {
      if (e.key === "Escape") setS(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", key);
      from?.focus?.();
    };
  }, [setS, step, from]);
  return (
    <div className="viewer" role="dialog" aria-modal="true" aria-label={title || "Picture"} tabIndex={-1} ref={box} onClick={(e) => e.target === e.currentTarget && setS(null)}>
      <Pic src={pics[i]} alt={`${title} ${i + 1}`} eager fallback={<p>This picture could not be loaded.</p>} />
      <div className="viewer-bar">
        {pics.length > 1 ? <button type="button" onClick={() => step(-1)}>Previous</button> : null}
        <span>{i + 1} / {pics.length}</span>
        {pics.length > 1 ? <button type="button" onClick={() => step(1)}>Next</button> : null}
        <button type="button" onClick={() => setS(null)}>Close</button>
      </div>
    </div>
  );
}

/** The project's cover as a button. `art` is drawn when there is no picture. */
export function Cover({ p, view, art = null, className = "", children }) {
  const inner = <><Pic src={p.cover} alt="" fallback={art} />{children}{p.mediaType === "video" || has(p.videoUrl) ? <span className="play" aria-hidden="true" /> : null}</>;
  if (!p.gallery.length) return <div className={`cover ${className}`}>{inner}</div>;
  return (
    <button type="button" className={`cover ${className}`} aria-label={`Open pictures of ${p.title || "this project"}`} onClick={() => view.open(p.gallery, 0, p.title)} data-analytics-event="project_click" data-analytics-label={p.title}>
      {inner}
    </button>
  );
}

export function Thumbs({ p, view }) {
  if (p.gallery.length < 2) return null;
  return (
    <div className="thumbs">
      {p.gallery.slice(1).map((g, i) => (
        <button key={g} type="button" aria-label={`Picture ${i + 2} of ${p.title || "this project"}`} onClick={() => view.open(p.gallery, i + 1, p.title)} data-analytics-event="project_click" data-analytics-label={p.title}><Pic src={g} /></button>
      ))}
    </div>
  );
}

/** Everything a customer can enter for a project, below its title and cover. */
export function ProjectBits({ p, view, skip = "", visit = "Visit site" }) {
  const facts = [["Client", p.client], ["Role", p.role], ["Type", p.category], ["Year", p.years]].filter(([k, v]) => v && !skip.includes(k.toLowerCase()));
  const links = [[visit, p.liveUrl], ["Code", p.githubUrl], ["Watch", p.videoUrl], ["More", p.externalUrl]].filter(([, v]) => has(v));
  const tags = arr(p.tags).filter(Boolean);
  const tech = arr(p.technologies).map((t) => (typeof t === "string" ? { name: t } : t)).filter((t) => t?.name);
  return (
    <div className="pb">
      {has(p.description) && !skip.includes("description") ? <p className="pb-text">{p.description}</p> : null}
      {facts.length ? <dl className="pb-facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl> : null}
      {tech.length || tags.length || p.featured ? (
        <ul className="pb-tags">
          {p.featured ? <li className="pb-feat">Featured</li> : null}
          {tech.map((t, i) => <li key={`t${i}`}><SavedMedia value={t.icon} label={t.name} size={14} />{t.name}</li>)}
          {tags.map((t, i) => <li key={`g${i}`}>{t}</li>)}
        </ul>
      ) : null}
      {has(p.caseStudy) && !isUrl(p.caseStudy) ? <details className="pb-case"><summary>Read the case study</summary><p>{p.caseStudy}</p></details> : null}
      <Thumbs p={p} view={view} />
      {links.length || isUrl(p.caseStudy) ? (
        <p className="pb-links">
          {links.map(([k, v]) => <Go key={k} href={hrefOf(v)} event="project_click" label={p.title}>{k}</Go>)}
          {isUrl(p.caseStudy) ? <Go href={p.caseStudy} event="project_click" label={p.title}>Case study</Go> : null}
        </p>
      ) : null}
    </div>
  );
}

export const Logo = ({ src, name, size = 36 }) => (
  <span className="logo" style={{ width: size, height: size }} aria-hidden="true"><Pic src={src} fallback={<b>{(name || "?").trim()[0]}</b>} /></span>
);

/** Skill level as words or, for a number, a bar with its value. */
export function Level({ s, bar = true }) {
  if (s.level === undefined || s.level === null || s.level === "") return null;
  const n = Number(s.level);
  if (!Number.isFinite(n)) return <span className="lvl">{s.level}</span>;
  const pct = Math.max(0, Math.min(100, n));
  // A template that draws the level itself passes bar={false}; the number then stays for screen readers.
  if (!bar) return <span className="sr-only">{pct}%</span>;
  return <span className="lvl"><i className="lvl-bar"><i style={{ width: `${pct}%` }} /></i>{pct}%</span>;
}
/** 0..1 strength for drawings that scale with skill. */
export function strength(s) {
  const n = Number(s.level);
  if (s.level !== "" && s.level != null && Number.isFinite(n)) return Math.max(0.15, Math.min(1, n / 100));
  return { beginner: 0.35, basic: 0.35, intermediate: 0.6, advanced: 0.82, expert: 1 }[String(s.level || "").toLowerCase()] ?? 0.7;
}

export function SkillIcon({ s, size = 18 }) {
  return <SavedMedia value={s.icon} label={s.name} size={size} />;
}

export function XpBits({ x }) {
  const ach = arr(x.achievements).filter(Boolean);
  return (
    <div className="xb">
      {x.logo ? <Logo src={x.logo} name={x.company} /> : null}
      {x.type || x.location ? <p className="xb-meta">{[x.type, x.location].filter(Boolean).join(", ")}</p> : null}
      {has(x.description) ? <p>{x.description}</p> : null}
      {ach.length ? <ul>{ach.map((a, i) => <li key={i}>{a}</li>)}</ul> : null}
    </div>
  );
}

export function EduItem({ x }) {
  return (
    <article className="edu">
      {x.logo ? <Logo src={x.logo} name={x.institution} /> : null}
      <h3>{[x.degree, x.field].filter(Boolean).join(", ") || x.institution}</h3>
      <p className="edu-at">{x.degree || x.field ? x.institution : ""}{x.location ? `, ${x.location}` : ""}</p>
      <p className="edu-meta">{[span(x), x.grade].filter(Boolean).join(", ")}</p>
      {has(x.description) ? <p className="edu-text">{x.description}</p> : null}
    </article>
  );
}

/** Certifications and achievements as one list of plain items. */
export function credits(d) {
  return [
    ...d.certifications.map((c) => ({ kind: "Certificate", title: c.title, by: c.issuer, logo: c.logo, when: [year(c.issueDate), c.expiryDate ? `valid to ${year(c.expiryDate)}` : ""].filter(Boolean).join(", "), url: c.credentialUrl })),
    ...d.achievements.map((a) => ({ kind: "Award", title: a.title, by: a.organization, when: year(a.date), text: a.description })),
  ];
}
export function CredItem({ c }) {
  return (
    <article className="cred" data-kind={c.kind}>
      {c.logo ? <Logo src={c.logo} name={c.by} /> : null}
      <h3>{c.title}</h3>
      <p className="cred-by">{[c.by, c.when].filter(Boolean).join(", ")}</p>
      {has(c.text) ? <p className="cred-text">{c.text}</p> : null}
      {has(c.url) ? <Go href={hrefOf(c.url)} className="cred-link">View certificate</Go> : null}
    </article>
  );
}

export function PubItem({ x, pic = true }) {
  const title = has(x.url) ? <Go href={hrefOf(x.url)}>{x.title}</Go> : x.title;
  return (
    <article className="pub">
      {pic && x.thumbnail ? <Pic src={x.thumbnail} className="pub-pic" /> : null}
      <div>
        <h3>{title}</h3>
        <p className="pub-by">{[x.publisher, x.author, year(x.date)].filter(Boolean).join(", ")}</p>
        {has(x.description) ? <p className="pub-text">{x.description}</p> : null}
      </div>
    </article>
  );
}

export function SvcItem({ x, cta = "Ask about this" }) {
  return (
    <article className="svc">
      {x.icon ? <span className="svc-icon"><SavedMedia value={x.icon} label={x.title} size={26} /></span> : null}
      <h3>{x.title}</h3>
      {has(x.description) ? <p className="svc-text">{x.description}</p> : null}
      {x.price || x.timeline ? <p className="svc-price">{x.price ? <b>{x.price}</b> : null}{x.priceUnit ? <span> {x.priceUnit}</span> : null}{x.timeline ? <em>{x.timeline}</em> : null}</p> : null}
      <Go href={has(x.ctaUrl) ? hrefOf(x.ctaUrl) : "#contact"} className="svc-cta" event="service_click" label={x.title}>{cta}</Go>
    </article>
  );
}

export function Stars({ n }) {
  if (!n) return null;
  return (
    <span className="stars" role="img" aria-label={`${n} out of 5`}>
      {Array.from({ length: 5 }).map((_, i) => <svg key={i} viewBox="0 0 20 20" width="16" height="16" className={i < n ? "on" : ""}><path d="M10 1.5l2.6 5.5 6 .8-4.4 4.1 1.1 6L10 15l-5.3 2.9 1.1-6L1.4 7.8l6-.8z" fill="currentColor" /></svg>)}
    </span>
  );
}
export function Quote({ x }) {
  return (
    <figure className="quote">
      <Stars n={x.rating} />
      <blockquote>{x.message}</blockquote>
      <figcaption>
        {x.avatar ? <Pic src={x.avatar} className="quote-pic" /> : null}
        <span><b>{x.name}</b>{x.role || x.company ? <span>{[x.role, x.company].filter(Boolean).join(", ")}</span> : null}</span>
      </figcaption>
    </figure>
  );
}

export function Highlights({ d }) {
  if (!d.highlights.length) return null;
  return <ul className="hl">{d.highlights.map((h, i) => <li key={i}><SavedMedia value={h.icon} label={h.text} size={20} /><span>{h.text}</span></li>)}</ul>;
}
export function Languages({ d }) {
  if (!d.languages.length) return null;
  return <p className="langs">{d.languages.map((l) => (l.level ? `${l.name} (${l.level})` : l.name)).join(", ")}</p>;
}
export function Years({ d, unit = "years of work" }) {
  return d.about.yearsOfExperience ? <p className="yrs"><b>{d.about.yearsOfExperience}+</b> <span>{unit}</span></p> : null;
}
export function Resume({ d, className = "resume", children = "Download résumé" }) {
  return has(d.profile.resumeUrl) ? <Go href={hrefOf(d.profile.resumeUrl)} className={className} event="resume_download" label="Résumé">{children}</Go> : null;
}
export const Available = ({ d }) => (has(d.profile.availability) ? <p className="avail">{d.profile.availability}</p> : null);

export function Socials({ d }) {
  if (!d.socials.length && !d.customLinks.length) return null;
  return (
    <ul className="socials">
      {d.socials.map((s) => <li key={s.key}><Go href={s.url} aria-label={s.label} title={s.label}><SavedMedia value={s.icon} label={s.label} size={18} /></Go></li>)}
      {d.customLinks.map((l, i) => <li key={i} className="wide"><Go href={hrefOf(l.url)}><SavedMedia value={l.icon} label={l.label} size={16} />{l.label || l.url}</Go></li>)}
    </ul>
  );
}
export function Reach({ d }) {
  const { email, phone, location, website } = d.profile;
  return (
    <address className="reach">
      {has(email) ? <Go href={`mailto:${email}`} className="reach-mail" style={{ "--m": email.length }} event="contact_click" label="Email">{email}</Go> : null}
      {has(phone) ? <Go href={`tel:${phone.replace(/[^+\d]/g, "")}`} event="contact_click" label="Phone">{phone}</Go> : null}
      {has(website) ? <Go href={hrefOf(website)}>{website.replace(/^https?:\/\//, "").replace(/\/$/, "")}</Go> : null}
      {has(location) ? <span>{location}</span> : null}
    </address>
  );
}
/** `send` names the button in the template's own voice. */
export function Form({ d, send }) {
  if (!d.contactForm?.isEnabled || !d.contactForm?.fields?.length) return null;
  return <div className="form"><ContactFormRenderer portfolioId={d.id} contactForm={d.contactForm} submitLabel={send} /></div>;
}
export const Foot = ({ d }) => <footer className="foot">© {new Date().getFullYear()} {d.name}</footer>;

/** Steady pseudo-random numbers, so drawings match on server and browser. */
export function seeded(text) {
  let h = 2166136261;
  for (const c of String(text || "x")) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}
/** Round for stable SVG output between server and browser. */
export const r1 = (n) => Math.round(n * 10) / 10;

/** Font size that lets the longest word fill `w` percent of the screen, capped by height. */
export function fitWords(text, { w = 92, ratio = 0.62, h = 60, stack = true, max = 40 } = {}) {
  const parts = words(text);
  const longest = stack ? Math.max(3, ...parts.map((x) => x.length)) : Math.max(4, String(text || "").length);
  const lines = stack ? Math.max(1, parts.length) : 1;
  return { fontSize: `min(${r1(w / (longest * ratio))}vw, ${r1(h / lines)}vh, ${max}vw)` };
}
/** Words of a name. A long double-barrelled name also breaks after its hyphen, so it can take two lines. */
export const words = (text) => String(text || "").trim().split(/\s+/).filter(Boolean).flatMap((w) => (w.length > 12 ? w.split(/(?<=-)/) : [w]));

/** The person's own words, facts and languages, in one block. */
export function Story({ d }) {
  return (
    <div className="story">
      {has(d.about.summary) ? <p className="say">{d.about.summary}</p> : null}
      {d.paragraphs.length ? <div className="copy">{d.paragraphs.map((x, i) => <p key={i}>{x}</p>)}</div> : null}
      <Highlights d={d} />
      <Years d={d} />
      <Languages d={d} />
    </div>
  );
}
export const hasAbout = (d) => Boolean(has(d.about.summary) || d.paragraphs.length || d.about.aboutImage || d.highlights.length || d.about.yearsOfExperience);

/** The shorter sections as titled lists. `titles` names them; a template replaces any it draws itself. */
export function listSections(d, titles, { cta } = {}) {
  const make = (id, items, Item) =>
    items.length ? <Sec id={id} d={d} title={titles[id]} className={SMALL.includes(id) ? "mini" : ""}><div className="items">{items.map((x, i) => <Item key={i} x={x} c={x} cta={cta} />)}</div></Sec> : null;
  return {
    services: make("services", d.services, SvcItem),
    education: make("education", d.education, EduItem),
    credentials: make("credentials", credits(d), CredItem),
    testimonials: make("testimonials", d.testimonials, Quote),
    publications: make("publications", d.publications, PubItem),
  };
}

/** False when the customer has given no way to reach them, so no heading stands over nothing. */
export function canContact(d) {
  const { email, phone, location, website } = d.profile;
  const form = d.contactForm?.isEnabled && d.contactForm?.fields?.length;
  return Boolean([email, phone, location, website].some(has) || d.socials.length || d.customLinks.length || form);
}

/** `look`: "split" (default), "flip" (form first), "center" (one column) or "wide" (address as one huge line). */
export function Contact({ d, title, before, children, look = "split", send }) {
  if (!canContact(d)) return <Sec id="contact" d={d} before={before}><Foot d={d} /></Sec>;
  return (
    <Sec id="contact" d={d} title={title} before={before}>
      {children}
      <div className={`contact-grid look-${look}`}><div className="contact-side"><Reach d={d} /><Socials d={d} /></div><Form d={d} send={send} /></div>
      <Foot d={d} />
    </Sec>
  );
}

export function displayVars(merged) {
  return { ...colorVars(merged), "--display": `"${merged.displayFont}"` };
}
