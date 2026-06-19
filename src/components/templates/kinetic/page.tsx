"use client";

/**
 * Kinetic — a GSAP-driven, motion-first portfolio template.
 *
 * Highlights:
 *  • Hero with word-by-word reveal + animated rolling headline
 *  • Infinite marquee skill ticker
 *  • Pinned, scroll-scrubbed project showcase
 *  • Scroll-progress experience timeline
 *  • Magnetic primary CTA, soft custom cursor
 *  • Respects prefers-reduced-motion
 */

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getTemplateIcon, SOCIAL_ORDER } from "@/lib/template-icons";

/* ─────────────────────── helpers ─────────────────────── */

function initials(name = "") {
  return name.split(" ").slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");
}

function formatDate(str?: string) {
  if (!str || typeof str !== "string") return "";
  if (str.toLowerCase() === "present") return "Present";
  const d = new Date(str);
  if (isNaN(d.getTime())) return str;
  return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

function normalizeExperience(item: any) {
  return {
    role: item?.role || item?.title || "",
    company: item?.company || "",
    location: item?.location || "",
    description: item?.description || "",
    startDate: item?.startDate || "",
    endDate: item?.endDate || "",
    currentlyWorking: Boolean(item?.currentlyWorking),
    period: item?.period || "",
    achievements: Array.isArray(item?.achievements) ? item.achievements : [],
  };
}

function normalizeEducation(item: any) {
  return {
    degree: item?.degree || "",
    field: item?.field || "",
    institution: item?.institution || item?.school || "",
    startDate: item?.startDate || "",
    endDate: item?.endDate || "",
    period: item?.period || "",
    description: item?.description || item?.details || "",
    grade: item?.grade || "",
  };
}

function normalizeProject(item: any) {
  return {
    title: item?.title || "",
    description: item?.description || "",
    image: item?.image || item?.thumbnail || "",
    liveUrl: item?.liveUrl || item?.link || item?.url || "",
    githubUrl: item?.githubUrl || "",
    featured: Boolean(item?.featured),
    technologies: Array.isArray(item?.technologies) ? item.technologies : [],
  };
}

/* ─────────────────────── defaults ─────────────────────── */

const DEFAULT_CUSTOMIZATION = {
  primaryColor:    "#e0fe10",
  secondaryColor:  "#ff4d6d",
  backgroundColor: "#0a0a0b",
  textColor:       "#f4f4f5",
  textMutedColor:  "#8b8b95",
  borderRadius:    "20px",
  headingFont:     "",
  bodyFont:        "",
  fontSize:        "16",
  logoUrl:         "",
  faviconUrl:      "",
};

/* ─────────────────────── nav ─────────────────────── */

function KineticNav({
  navLinks,
  name,
  logoUrl,
  email,
}: {
  navLinks: { id: string; label: string }[];
  name?: string;
  logoUrl?: string;
  email?: string;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState("hero");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const top = window.scrollY || doc.scrollTop;
      const h = doc.scrollHeight - doc.clientHeight;
      setScrolled(top > 24);
      setProgress(h > 0 ? Math.min(1, top / h) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const sections = document.querySelectorAll("[data-kn-section]");
    const obs = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting)
            setActiveId((e.target as HTMLElement).dataset.knSection || "hero");
        }),
      { rootMargin: "-30% 0px -60% 0px" }
    );
    sections.forEach((s) => obs.observe(s));
    return () => {
      window.removeEventListener("scroll", onScroll);
      obs.disconnect();
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <>
      <header className={`kn-nav${scrolled ? " kn-nav--scrolled" : ""}`}>
        <div className="kn-nav-progress" style={{ transform: `scaleX(${progress})` }} />
        <div className="kn-nav-inner">
          <a href="#hero" className="kn-brand" onClick={() => setMobileOpen(false)}>
            {logoUrl ? (
              <img src={logoUrl} alt={name || ""} className="kn-brand-logo" />
            ) : (
              <span className="kn-brand-mark" aria-hidden>
                <span /><span /><span /><span />
              </span>
            )}
            <span className="kn-brand-name">{name || "Portfolio"}</span>
          </a>

          <nav className="kn-nav-links" aria-label="Primary">
            {navLinks.map((n, i) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                className={`kn-nav-link${activeId === n.id ? " kn-active" : ""}`}
              >
                <span className="kn-nav-num">{String(i + 1).padStart(2, "0")}</span>
                <span className="kn-nav-label">{n.label}</span>
              </a>
            ))}
          </nav>

          <div className="kn-nav-right">
            {email && (
              <a href={`mailto:${email}`} className="kn-nav-cta">
                <span className="kn-nav-cta-dot" />
                Let&rsquo;s talk
              </a>
            )}
            <button
              className={`kn-burger${mobileOpen ? " kn-burger--open" : ""}`}
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Menu"
            >
              <span /><span /><span />
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <>
          <div className="kn-mobile-backdrop" onClick={() => setMobileOpen(false)} />
          <aside className="kn-mobile-panel">
            <button
              className="kn-mobile-close"
              onClick={() => setMobileOpen(false)}
              aria-label="Close"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" width="22" height="22">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
            <nav className="kn-mobile-links">
              {navLinks.map((n, i) => (
                <a
                  key={n.id}
                  href={`#${n.id}`}
                  className={`kn-mobile-link${activeId === n.id ? " kn-active" : ""}`}
                  onClick={() => setMobileOpen(false)}
                >
                  <span className="kn-mobile-num">{String(i + 1).padStart(2, "0")}</span>
                  <span>{n.label}</span>
                </a>
              ))}
            </nav>
            {email && (
              <a href={`mailto:${email}`} className="kn-mobile-cta" onClick={() => setMobileOpen(false)}>
                Get in touch
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
                  <path d="M5 12h14M13 5l7 7-7 7" />
                </svg>
              </a>
            )}
          </aside>
        </>
      )}
    </>
  );
}

/* ─────────────────────── word-reveal helper ─────────────────────── */

function SplitWords({
  text,
  className = "",
  as: As = "span",
}: {
  text: string;
  className?: string;
  as?: any;
}) {
  return (
    <As className={className}>
      {text.split(" ").map((w, i) => (
        <span key={i} className="kn-word">
          <span className="kn-word-inner" data-kn-word>
            {w}
          </span>
          {i < text.split(" ").length - 1 ? " " : ""}
        </span>
      ))}
    </As>
  );
}

/* ════════════════════ MAIN COMPONENT ════════════════════ */

export default function KineticTemplate({
  portfolio,
  customization = {},
  isDarkMode = true,
  previewViewport = null,
}: {
  portfolio: any;
  customization?: Record<string, any>;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | null;
}) {
  const {
    profile = {},
    about = {},
    skills = [],
    experience = [],
    education = [],
    projects = [],
    certifications = [],
    achievements = [],
    testimonials = [],
    socialLinks = {},
  } = portfolio || {};

  const c = { ...DEFAULT_CUSTOMIZATION, ...customization };
  const faviconUrl = c.faviconUrl || c.logoUrl || profile?.avatar || "";
  const headingFontStack = c.headingFont ? `'${c.headingFont}', ` : "";
  const bodyFontStack = c.bodyFont ? `'${c.bodyFont}', ` : "";

  const cssVars = `
    :root {
      --kn-accent:    ${c.primaryColor};
      --kn-accent-2:  ${c.secondaryColor};
      --kn-bg:        ${c.backgroundColor};
      --kn-ink:       ${c.textColor};
      --kn-soft:      ${c.textMutedColor};
      --kn-surface:   color-mix(in oklab, ${c.textColor} 5%, ${c.backgroundColor});
      --kn-surface-2: color-mix(in oklab, ${c.textColor} 8%, ${c.backgroundColor});
      --kn-border:    color-mix(in oklab, ${c.textColor} 12%, transparent);
      --kn-border-2:  color-mix(in oklab, ${c.textColor} 22%, transparent);
      --kn-radius:    ${c.borderRadius || "20px"};
      --kn-font-h:    ${headingFontStack}"Space Grotesk", "Inter", ui-sans-serif, system-ui, sans-serif;
      --kn-font-b:    ${bodyFontStack}"Inter", ui-sans-serif, system-ui, sans-serif;
      --kn-font-mono: "JetBrains Mono", "Space Mono", ui-monospace, monospace;
      --kn-font-size: ${c.fontSize ? c.fontSize + "px" : "16px"};
    }
  `;

  const xp = experience.map(normalizeExperience);
  const edu = education.map(normalizeEducation);
  const prj = projects.map(normalizeProject);

  const hasSocial = SOCIAL_ORDER.some((k) => Boolean((socialLinks as any)[k]));
  const hasCustom = Array.isArray(socialLinks?.customLinks) && socialLinks.customLinks.length > 0;
  const hasAwards = certifications.length > 0 || achievements.length > 0;
  const hasTesti = Array.isArray(testimonials) && testimonials.length > 0;

  const navLinks = [
    ...(about.summary || about.bio ? [{ id: "about", label: "About" }] : []),
    ...(skills.length ? [{ id: "skills", label: "Stack" }] : []),
    ...(prj.length ? [{ id: "work", label: "Work" }] : []),
    ...(xp.length ? [{ id: "experience", label: "Path" }] : []),
    ...(edu.length || hasAwards ? [{ id: "education", label: "Studies" }] : []),
    ...(hasTesti ? [{ id: "testimonials", label: "Voices" }] : []),
    { id: "contact", label: "Contact" },
  ];

  const heroStats = [
    about.yearsOfExperience ? { num: `${about.yearsOfExperience}+`, label: "Years shipping" } : null,
    prj.length ? { num: `${prj.length}+`, label: "Projects" } : null,
    xp.length ? { num: `${xp.length}`, label: "Roles" } : null,
  ].filter(Boolean) as { num: string; label: string }[];

  const skillGroups: Record<string, any[]> = skills.reduce((acc: any, s: any) => {
    const cat = (s?.category || "Core").trim() || "Core";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(s);
    return acc;
  }, {});

  const skillFlat = skills.map((s: any) => s?.name).filter(Boolean);
  const tickerWords =
    skillFlat.length > 0
      ? skillFlat
      : ["Design", "Code", "Motion", "Brand", "Product", "Web", "3D", "Strategy"];

  const [firstName, ...rest] = (profile.name || "Your Name").split(" ");
  const lastName = rest.join(" ");

  const previewCls =
    previewViewport === "mobile"
      ? " kn-preview-mobile"
      : previewViewport === "tablet"
        ? " kn-preview-tablet"
        : "";

  const rootRef = useRef<HTMLDivElement>(null);

  /* ── favicon ───────────────────────────────────────────── */
  useEffect(() => {
    if (!faviconUrl || typeof document === "undefined") return;
    const ensure = (sel: string, rel: string) => {
      let link = document.head.querySelector(sel) as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement("link");
        link.rel = rel;
        document.head.appendChild(link);
      }
      link.href = faviconUrl;
    };
    ensure('link[rel="icon"]', "icon");
    ensure('link[rel="shortcut icon"]', "shortcut icon");
    ensure('link[rel="apple-touch-icon"]', "apple-touch-icon");
  }, [faviconUrl]);

  /* ── GSAP animations ───────────────────────────────────── */
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      /* Hero word reveal */
      gsap.set("[data-kn-word]", { yPercent: 110, opacity: 0 });
      gsap.to("[data-kn-word]", {
        yPercent: 0,
        opacity: 1,
        duration: 1.1,
        ease: "expo.out",
        stagger: 0.05,
        delay: 0.2,
      });

      /* Hero photo entrance */
      gsap.from(".kn-hero-photo", {
        scale: 1.15,
        opacity: 0,
        duration: 1.4,
        ease: "expo.out",
        delay: 0.25,
      });
      gsap.from(".kn-hero-pill, .kn-hero-actions, .kn-hero-meta", {
        y: 24,
        opacity: 0,
        duration: 0.9,
        ease: "expo.out",
        stagger: 0.1,
        delay: 0.6,
      });

      /* Rolling word in headline */
      const roller = document.querySelector(".kn-roller");
      if (roller) {
        const items = roller.querySelectorAll(".kn-roller-item");
        if (items.length > 1) {
          gsap.set(items, { yPercent: 100, opacity: 0 });
          gsap.set(items[0], { yPercent: 0, opacity: 1 });
          const tl = gsap.timeline({ repeat: -1, delay: 1.4 });
          items.forEach((_, i) => {
            const next = items[(i + 1) % items.length];
            tl.to(items[i], { yPercent: -100, opacity: 0, duration: 0.7, ease: "expo.inOut" })
              .fromTo(
                next,
                { yPercent: 100, opacity: 0 },
                { yPercent: 0, opacity: 1, duration: 0.7, ease: "expo.inOut" },
                "<"
              )
              .to({}, { duration: 1.6 });
          });
        }
      }

      /* Marquee — bidirectional */
      document.querySelectorAll<HTMLElement>(".kn-marquee-track").forEach((track) => {
        const dir = track.dataset.dir === "rtl" ? 1 : -1;
        const distance = track.scrollWidth / 2;
        gsap.to(track, {
          x: dir * distance,
          duration: 28,
          ease: "none",
          repeat: -1,
          modifiers: { x: gsap.utils.unitize((x) => parseFloat(x) % distance) },
        });
      });

      /* Section reveals */
      gsap.utils.toArray<HTMLElement>("[data-kn-reveal]").forEach((el) => {
        const children = el.querySelectorAll<HTMLElement>("[data-kn-stagger]");
        const targets = children.length ? children : [el];
        gsap.from(targets, {
          y: 40,
          opacity: 0,
          duration: 1,
          ease: "expo.out",
          stagger: 0.08,
          scrollTrigger: {
            trigger: el,
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        });
      });

      /* Pinned project gallery */
      const work = document.querySelector(".kn-work-pin") as HTMLElement | null;
      const wTrack = document.querySelector(".kn-work-track") as HTMLElement | null;
      if (work && wTrack && window.innerWidth > 900) {
        const scrollDist = wTrack.scrollWidth - window.innerWidth + 80;
        if (scrollDist > 0) {
          gsap.to(wTrack, {
            x: -scrollDist,
            ease: "none",
            scrollTrigger: {
              trigger: work,
              start: "top top",
              end: () => `+=${scrollDist}`,
              scrub: 0.6,
              pin: true,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });
        }
      }

      /* Timeline scroll-progress fill */
      const tlEl = document.querySelector(".kn-tl") as HTMLElement | null;
      if (tlEl) {
        gsap.fromTo(
          ".kn-tl-fill",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            transformOrigin: "top",
            scrollTrigger: {
              trigger: tlEl,
              start: "top 70%",
              end: "bottom 70%",
              scrub: 0.4,
            },
          }
        );
        gsap.utils.toArray<HTMLElement>(".kn-tl-row").forEach((row) => {
          gsap.from(row, {
            opacity: 0,
            x: -28,
            duration: 0.9,
            ease: "expo.out",
            scrollTrigger: {
              trigger: row,
              start: "top 78%",
              toggleActions: "play none none reverse",
            },
          });
        });
      }

      /* Soft parallax for hero photo on scroll */
      gsap.to(".kn-hero-photo-wrap", {
        yPercent: -12,
        ease: "none",
        scrollTrigger: {
          trigger: ".kn-hero",
          start: "top top",
          end: "bottom top",
          scrub: 0.6,
        },
      });

      /* Stats counter */
      gsap.utils.toArray<HTMLElement>("[data-kn-count]").forEach((el) => {
        const target = parseFloat(el.dataset.knCount || "0");
        const suffix = el.dataset.knSuffix || "";
        const obj = { v: 0 };
        gsap.to(obj, {
          v: target,
          duration: 1.6,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
          onUpdate: () => {
            el.textContent = Math.round(obj.v) + suffix;
          },
        });
      });

      /* Magnetic primary buttons */
      const magnetics = gsap.utils.toArray<HTMLElement>("[data-kn-magnetic]");
      const mHandlers: Array<{ el: HTMLElement; move: any; leave: any }> = [];
      magnetics.forEach((el) => {
        const strength = 0.35;
        const move = (e: MouseEvent) => {
          const r = el.getBoundingClientRect();
          const x = (e.clientX - r.left - r.width / 2) * strength;
          const y = (e.clientY - r.top - r.height / 2) * strength;
          gsap.to(el, { x, y, duration: 0.5, ease: "power3.out" });
        };
        const leave = () => gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1,0.4)" });
        el.addEventListener("mousemove", move);
        el.addEventListener("mouseleave", leave);
        mHandlers.push({ el, move, leave });
      });

      return () => {
        mHandlers.forEach(({ el, move, leave }) => {
          el.removeEventListener("mousemove", move);
          el.removeEventListener("mouseleave", leave);
        });
      };
    }, rootRef);

    return () => ctx.revert();
  }, []);

  /* ── custom cursor ─────────────────────────────────────── */
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(hover: none)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const cursor = document.createElement("div");
    cursor.className = "kn-cursor";
    cursor.innerHTML = '<span class="kn-cursor-dot"></span><span class="kn-cursor-ring"></span>';
    document.body.appendChild(cursor);

    const xTo = gsap.quickTo(cursor, "x", { duration: 0.25, ease: "power3.out" });
    const yTo = gsap.quickTo(cursor, "y", { duration: 0.25, ease: "power3.out" });

    const onMove = (e: MouseEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
    };
    const onEnter = () => cursor.classList.add("kn-cursor--hot");
    const onLeave = () => cursor.classList.remove("kn-cursor--hot");

    window.addEventListener("mousemove", onMove);
    const hotEls = document.querySelectorAll(
      "a, button, [data-kn-magnetic], .kn-card, .kn-work-card"
    );
    hotEls.forEach((el) => {
      el.addEventListener("mouseenter", onEnter);
      el.addEventListener("mouseleave", onLeave);
    });

    return () => {
      window.removeEventListener("mousemove", onMove);
      hotEls.forEach((el) => {
        el.removeEventListener("mouseenter", onEnter);
        el.removeEventListener("mouseleave", onLeave);
      });
      cursor.remove();
    };
  }, []);

  /* ── rolling headline words ─────────────────────────────── */
  const rollerWords = (() => {
    const base = ["beautiful", "kinetic", "thoughtful", "memorable"];
    if (profile.headline) {
      const w = profile.headline.split(" ")[0].toLowerCase();
      return [w, ...base.filter((b) => b !== w)].slice(0, 4);
    }
    return base;
  })();

  /* ════════════════════ RENDER ════════════════════ */
  return (
    <div ref={rootRef} className={`kn-root${previewCls}`}>
      <style>{KINETIC_CSS}</style>
      <style dangerouslySetInnerHTML={{ __html: cssVars }} />

      <KineticNav
        navLinks={navLinks}
        name={firstName || profile.name}
        logoUrl={c.logoUrl}
        email={profile.email}
      />

      {/* ────────── HERO ────────── */}
      <section className="kn-hero" id="hero" data-kn-section="hero">
        <div className="kn-noise" aria-hidden />
        <div className="kn-grid-bg" aria-hidden />
        <div className="kn-glow kn-glow-1" aria-hidden />
        <div className="kn-glow kn-glow-2" aria-hidden />

        <div className="kn-shell kn-hero-grid">
          <div className="kn-hero-copy">
            <span className="kn-hero-pill">
              <span className="kn-hero-pill-dot" />
              {profile.availability || "Available for new work"}
            </span>

            <h1 className="kn-hero-title">
              <span className="kn-hero-line">
                <SplitWords text="Hi —" />
                <span className="kn-hero-im">&nbsp;I&rsquo;m</span>
              </span>
              <span className="kn-hero-line kn-hero-name">
                <SplitWords text={profile.name || "Your Name"} />
              </span>
              <span className="kn-hero-line kn-hero-roll">
                <span className="kn-word"><span className="kn-word-inner" data-kn-word>Crafting</span></span>{" "}
                <span className="kn-roller" aria-hidden>
                  {rollerWords.map((w, i) => (
                    <span key={i} className="kn-roller-item">
                      {w}
                    </span>
                  ))}
                </span>
              </span>
              <span className="kn-hero-line kn-hero-tail">
                <SplitWords text={profile.headline || "digital experiences."} />
              </span>
            </h1>

            <p className="kn-hero-sub">
              <SplitWords
                text={
                  profile.tagline ||
                  about.summary ||
                  about.bio ||
                  "I design and build interfaces that move with intention — fast, accessible, and a little bit unforgettable."
                }
              />
            </p>

            <div className="kn-hero-actions">
              {profile.email && (
                <a
                  href={`mailto:${profile.email}`}
                  className="kn-btn kn-btn-primary"
                  data-kn-magnetic
                >
                  <span>Start a project</span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
                    <path d="M5 12h14M13 5l7 7-7 7" />
                  </svg>
                </a>
              )}
              {prj.length > 0 && (
                <a href="#work" className="kn-btn kn-btn-ghost">
                  See selected work
                </a>
              )}
              {profile.resumeUrl && (
                <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className="kn-btn kn-btn-ghost">
                  Resume ↗
                </a>
              )}
            </div>

            {hasSocial && (
              <div className="kn-hero-meta">
                <span className="kn-mono kn-muted">Find me</span>
                <div className="kn-hero-socials">
                  {SOCIAL_ORDER.map((key) =>
                    (socialLinks as any)[key] ? (
                      <a
                        key={key}
                        href={(socialLinks as any)[key]}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="kn-social"
                        aria-label={key}
                      >
                        {getTemplateIcon(key, { size: 16 })}
                      </a>
                    ) : null
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="kn-hero-visual">
            <div className="kn-hero-photo-wrap">
              <div className="kn-hero-orbit" aria-hidden>
                <span /><span /><span />
              </div>
              <div className="kn-hero-photo">
                {profile.avatar ? (
                  <Image
                    src={profile.avatar}
                    alt={profile.name || "Profile"}
                    fill
                    className="kn-hero-photo-img"
                    unoptimized
                    priority
                  />
                ) : (
                  <div className="kn-hero-photo-fallback">
                    {initials(profile.name || "YN")}
                  </div>
                )}
                <div className="kn-hero-tape">
                  <span className="kn-mono">PORTFOLIO · {new Date().getFullYear()}</span>
                </div>
              </div>

              {heroStats.length > 0 && (
                <div className="kn-hero-stats">
                  {heroStats.map((s, i) => {
                    const num = parseFloat(s.num);
                    const suffix = s.num.replace(/[0-9.]/g, "");
                    return (
                      <div key={i} className="kn-hero-stat">
                        <div
                          className="kn-hero-stat-num"
                          data-kn-count={isNaN(num) ? 0 : num}
                          data-kn-suffix={suffix}
                        >
                          0{suffix}
                        </div>
                        <div className="kn-hero-stat-label">{s.label}</div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="kn-hero-scroll">
          <span className="kn-mono">scroll</span>
          <span className="kn-hero-scroll-line" />
        </div>
      </section>

      {/* ────────── MARQUEE ────────── */}
      <section className="kn-marquee" aria-hidden>
        <div className="kn-marquee-row">
          <div className="kn-marquee-track" data-dir="ltr">
            {[...tickerWords, ...tickerWords].map((w, i) => (
              <span key={`m1-${i}`} className="kn-marquee-item">
                <span className="kn-marquee-star">✦</span>
                {w}
              </span>
            ))}
          </div>
        </div>
        <div className="kn-marquee-row kn-marquee-row--alt">
          <div className="kn-marquee-track" data-dir="rtl">
            {[...tickerWords, ...tickerWords].reverse().map((w, i) => (
              <span key={`m2-${i}`} className="kn-marquee-item kn-marquee-item--outline">
                {w}
                <span className="kn-marquee-star">✦</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ────────── ABOUT ────────── */}
      {(about.summary || about.bio) && (
        <section
          className="kn-section kn-about"
          id="about"
          data-kn-section="about"
          data-kn-reveal
        >
          <div className="kn-shell">
            <header className="kn-sec-head" data-kn-stagger>
              <span className="kn-sec-tag">
                <span className="kn-mono">01</span> / About
              </span>
              <h2 className="kn-sec-title">
                A little about <span className="kn-grad">the work I do</span>.
              </h2>
            </header>

            <div className="kn-about-grid">
              <div className="kn-about-text" data-kn-stagger>
                <p className="kn-about-lead">{about.summary || about.bio}</p>
                {about.bio && about.summary && about.bio !== about.summary && (
                  <p className="kn-about-body">{about.bio}</p>
                )}
              </div>
              <div className="kn-about-side" data-kn-stagger>
                {profile.location && (
                  <div className="kn-about-meta">
                    <span className="kn-mono kn-muted">Based in</span>
                    <span>{profile.location}</span>
                  </div>
                )}
                {about.yearsOfExperience && (
                  <div className="kn-about-meta">
                    <span className="kn-mono kn-muted">Experience</span>
                    <span>{about.yearsOfExperience}+ years</span>
                  </div>
                )}
                {profile.email && (
                  <div className="kn-about-meta">
                    <span className="kn-mono kn-muted">Email</span>
                    <a href={`mailto:${profile.email}`}>{profile.email}</a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ────────── SKILLS ────────── */}
      {skills.length > 0 && (
        <section
          className="kn-section kn-skills"
          id="skills"
          data-kn-section="skills"
          data-kn-reveal
        >
          <div className="kn-shell">
            <header className="kn-sec-head" data-kn-stagger>
              <span className="kn-sec-tag">
                <span className="kn-mono">02</span> / Stack
              </span>
              <h2 className="kn-sec-title">
                Tools I reach for <span className="kn-grad">first</span>.
              </h2>
            </header>

            <div className="kn-skill-groups">
              {Object.entries(skillGroups).map(([cat, list]) => (
                <div key={cat} className="kn-skill-group" data-kn-stagger>
                  <div className="kn-skill-cat">
                    <span className="kn-mono kn-muted">{cat}</span>
                    <span className="kn-skill-count">{list.length}</span>
                  </div>
                  <div className="kn-skill-list">
                    {list.map((s: any, i: number) => (
                      <span key={i} className="kn-skill-chip">
                        <span className="kn-skill-chip-dot" />
                        {s?.name}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ────────── WORK (pinned) ────────── */}
      {prj.length > 0 && (
        <section
          className="kn-section kn-work"
          id="work"
          data-kn-section="work"
        >
          <div className="kn-shell">
            <header className="kn-sec-head kn-work-head">
              <span className="kn-sec-tag">
                <span className="kn-mono">03</span> / Selected work
              </span>
              <h2 className="kn-sec-title">
                Things I&rsquo;ve <span className="kn-grad">shipped</span>.
              </h2>
            </header>
          </div>

          <div className="kn-work-pin">
            <div className="kn-work-track">
              {prj.map((p, i) => (
                <article key={i} className="kn-work-card">
                  <div className="kn-work-card-media">
                    {p.image ? (
                      <Image
                        src={p.image}
                        alt={p.title}
                        fill
                        className="kn-work-card-img"
                        unoptimized
                      />
                    ) : (
                      <div className="kn-work-card-placeholder">
                        <span className="kn-mono">{String(i + 1).padStart(2, "0")}</span>
                      </div>
                    )}
                    {p.featured && <span className="kn-work-card-badge">Featured</span>}
                  </div>
                  <div className="kn-work-card-body">
                    <div className="kn-work-card-num kn-mono kn-muted">
                      {String(i + 1).padStart(2, "0")} / {String(prj.length).padStart(2, "0")}
                    </div>
                    <h3 className="kn-work-card-title">{p.title}</h3>
                    {p.description && <p className="kn-work-card-desc">{p.description}</p>}
                    {p.technologies?.length > 0 && (
                      <div className="kn-work-card-tags">
                        {p.technologies.slice(0, 5).map((t: string, idx: number) => (
                          <span key={idx} className="kn-work-card-tag">{t}</span>
                        ))}
                      </div>
                    )}
                    <div className="kn-work-card-links">
                      {p.liveUrl && (
                        <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="kn-work-card-link">
                          View live ↗
                        </a>
                      )}
                      {p.githubUrl && (
                        <a href={p.githubUrl} target="_blank" rel="noopener noreferrer" className="kn-work-card-link">
                          Source ↗
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              ))}
              <div className="kn-work-card kn-work-card--end">
                <div className="kn-work-end-inner">
                  <span className="kn-mono kn-muted">end of selection</span>
                  <h3 className="kn-work-end-title">More on request.</h3>
                  {profile.email && (
                    <a href={`mailto:${profile.email}`} className="kn-btn kn-btn-primary">
                      Ask for the deck →
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ────────── EXPERIENCE TIMELINE ────────── */}
      {xp.length > 0 && (
        <section
          className="kn-section kn-experience"
          id="experience"
          data-kn-section="experience"
          data-kn-reveal
        >
          <div className="kn-shell">
            <header className="kn-sec-head" data-kn-stagger>
              <span className="kn-sec-tag">
                <span className="kn-mono">04</span> / Path
              </span>
              <h2 className="kn-sec-title">
                Where I&rsquo;ve <span className="kn-grad">been</span>.
              </h2>
            </header>

            <div className="kn-tl">
              <div className="kn-tl-rail" aria-hidden>
                <div className="kn-tl-fill" />
              </div>
              {xp.map((e, i) => (
                <div key={i} className="kn-tl-row">
                  <div className="kn-tl-dot" />
                  <div className="kn-tl-meta">
                    <span className="kn-mono kn-muted">
                      {e.period || `${formatDate(e.startDate)} — ${e.currentlyWorking ? "Present" : formatDate(e.endDate)}`}
                    </span>
                    {e.location && (
                      <span className="kn-mono kn-muted">{e.location}</span>
                    )}
                  </div>
                  <div className="kn-tl-body">
                    <h3 className="kn-tl-role">{e.role}</h3>
                    {e.company && <div className="kn-tl-company">{e.company}</div>}
                    {e.description && <p className="kn-tl-desc">{e.description}</p>}
                    {e.achievements.length > 0 && (
                      <ul className="kn-tl-achs">
                        {e.achievements.map((a: string, idx: number) => (
                          <li key={idx}>{a}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ────────── EDUCATION + AWARDS ────────── */}
      {(edu.length > 0 || hasAwards) && (
        <section
          className="kn-section kn-education"
          id="education"
          data-kn-section="education"
          data-kn-reveal
        >
          <div className="kn-shell">
            <header className="kn-sec-head" data-kn-stagger>
              <span className="kn-sec-tag">
                <span className="kn-mono">05</span> / Studies
              </span>
              <h2 className="kn-sec-title">
                Education &amp; <span className="kn-grad">recognition</span>.
              </h2>
            </header>

            <div className="kn-edu-grid">
              {edu.length > 0 && (
                <div className="kn-edu-col" data-kn-stagger>
                  <h3 className="kn-edu-col-head">Education</h3>
                  <div className="kn-card-stack">
                    {edu.map((e, i) => (
                      <div key={i} className="kn-card">
                        <div className="kn-card-head">
                          <h4 className="kn-card-title">{e.degree}{e.field ? ` · ${e.field}` : ""}</h4>
                          <span className="kn-mono kn-muted">
                            {e.period || `${formatDate(e.startDate)} — ${formatDate(e.endDate)}`}
                          </span>
                        </div>
                        {e.institution && <div className="kn-card-sub">{e.institution}</div>}
                        {e.grade && <div className="kn-card-grade kn-mono">Grade: {e.grade}</div>}
                        {e.description && <p className="kn-card-desc">{e.description}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {hasAwards && (
                <div className="kn-edu-col" data-kn-stagger>
                  <h3 className="kn-edu-col-head">Awards & Certifications</h3>
                  <div className="kn-card-stack">
                    {certifications.map((cert: any, i: number) => (
                      <div key={`c-${i}`} className="kn-card">
                        <div className="kn-card-head">
                          <h4 className="kn-card-title">{cert?.name || cert?.title || ""}</h4>
                          {cert?.date && (
                            <span className="kn-mono kn-muted">{formatDate(cert.date)}</span>
                          )}
                        </div>
                        {cert?.issuer && <div className="kn-card-sub">{cert.issuer}</div>}
                        {cert?.description && <p className="kn-card-desc">{cert.description}</p>}
                      </div>
                    ))}
                    {achievements.map((a: any, i: number) => (
                      <div key={`a-${i}`} className="kn-card">
                        <div className="kn-card-head">
                          <h4 className="kn-card-title">{a?.title || a?.name || ""}</h4>
                          {a?.date && (
                            <span className="kn-mono kn-muted">{formatDate(a.date)}</span>
                          )}
                        </div>
                        {a?.organization && <div className="kn-card-sub">{a.organization}</div>}
                        {a?.description && <p className="kn-card-desc">{a.description}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ────────── TESTIMONIALS ────────── */}
      {hasTesti && (
        <section
          className="kn-section kn-testi"
          id="testimonials"
          data-kn-section="testimonials"
          data-kn-reveal
        >
          <div className="kn-shell">
            <header className="kn-sec-head" data-kn-stagger>
              <span className="kn-sec-tag">
                <span className="kn-mono">06</span> / Voices
              </span>
              <h2 className="kn-sec-title">
                Kind <span className="kn-grad">words</span>.
              </h2>
            </header>

            <div className="kn-testi-grid">
              {testimonials.map((t: any, i: number) => (
                <figure key={i} className="kn-testi-card" data-kn-stagger>
                  <blockquote className="kn-testi-quote">
                    <span className="kn-testi-mark">&ldquo;</span>
                    {t?.content || t?.quote || ""}
                  </blockquote>
                  <figcaption className="kn-testi-by">
                    {t?.avatar ? (
                      <img src={t.avatar} alt={t?.name || ""} className="kn-testi-avatar" />
                    ) : (
                      <span className="kn-testi-avatar kn-testi-avatar--fallback">
                        {initials(t?.name || "")}
                      </span>
                    )}
                    <span>
                      <strong>{t?.name}</strong>
                      {(t?.role || t?.company) && (
                        <span className="kn-muted"> · {[t.role, t.company].filter(Boolean).join(", ")}</span>
                      )}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ────────── CONTACT CTA ────────── */}
      <section
        className="kn-section kn-contact"
        id="contact"
        data-kn-section="contact"
        data-kn-reveal
      >
        <div className="kn-shell kn-contact-shell">
          <span className="kn-sec-tag" data-kn-stagger>
            <span className="kn-mono">07</span> / Contact
          </span>
          <h2 className="kn-contact-title" data-kn-stagger>
            Let&rsquo;s build <span className="kn-grad">something good</span>.
          </h2>
          {profile.email && (
            <a
              href={`mailto:${profile.email}`}
              className="kn-contact-mail"
              data-kn-magnetic
              data-kn-stagger
            >
              {profile.email}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="22" height="22">
                <path d="M5 12h14M13 5l7 7-7 7" />
              </svg>
            </a>
          )}

          <div className="kn-contact-foot" data-kn-stagger>
            {hasSocial && (
              <div className="kn-contact-socials">
                {SOCIAL_ORDER.map((key) =>
                  (socialLinks as any)[key] ? (
                    <a
                      key={key}
                      href={(socialLinks as any)[key]}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="kn-contact-social"
                      aria-label={key}
                    >
                      {getTemplateIcon(key, { size: 18 })}
                      <span>{key}</span>
                    </a>
                  ) : null
                )}
              </div>
            )}
            {hasCustom && (
              <div className="kn-contact-custom">
                {socialLinks.customLinks.map((l: any, i: number) =>
                  l?.url ? (
                    <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" className="kn-contact-social">
                      {l?.label || l?.title || l.url}
                    </a>
                  ) : null
                )}
              </div>
            )}
          </div>
        </div>

        <footer className="kn-footer">
          <div className="kn-shell kn-footer-inner">
            <span className="kn-mono kn-muted">
              © {new Date().getFullYear()} {profile.name || "Portfolio"}
            </span>
            <span className="kn-mono kn-muted">Built with motion · Kinetic</span>
          </div>
        </footer>
      </section>
    </div>
  );
}

/* ════════════════════ STYLES ════════════════════ */

const KINETIC_CSS = `
  /* ───── base ───── */
  .kn-root {
    background: var(--kn-bg);
    color: var(--kn-ink);
    font-family: var(--kn-font-b);
    font-size: var(--kn-font-size);
    line-height: 1.55;
    overflow-x: clip;
    position: relative;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
  .kn-root *, .kn-root *::before, .kn-root *::after { box-sizing: border-box; }
  .kn-root a { color: inherit; text-decoration: none; }
  .kn-root img { max-width: 100%; height: auto; display: block; }
  .kn-shell { max-width: 1320px; margin: 0 auto; padding: 0 32px; position: relative; }
  .kn-mono { font-family: var(--kn-font-mono); font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; }
  .kn-muted { color: var(--kn-soft); }
  .kn-grad {
    background: linear-gradient(120deg, var(--kn-accent), var(--kn-accent-2));
    -webkit-background-clip: text; background-clip: text; color: transparent;
  }

  /* ───── cursor ───── */
  .kn-cursor {
    position: fixed; top: 0; left: 0; pointer-events: none; z-index: 9999;
    transform: translate3d(-100px,-100px,0);
    mix-blend-mode: difference;
  }
  .kn-cursor-dot {
    position: absolute; left: -3px; top: -3px;
    width: 6px; height: 6px; border-radius: 50%; background: var(--kn-ink);
  }
  .kn-cursor-ring {
    position: absolute; left: -16px; top: -16px;
    width: 32px; height: 32px; border-radius: 50%;
    border: 1px solid var(--kn-ink); opacity: 0.5;
    transition: transform 0.25s cubic-bezier(.2,.8,.2,1), opacity 0.25s;
  }
  .kn-cursor--hot .kn-cursor-ring { transform: scale(1.6); opacity: 1; border-color: var(--kn-accent); }
  .kn-cursor--hot .kn-cursor-dot { background: var(--kn-accent); }
  @media (hover: none) { .kn-cursor { display: none; } }

  /* ───── nav ───── */
  .kn-nav {
    position: fixed; top: 0; left: 0; right: 0; z-index: 100;
    padding: 18px 0;
    transition: padding 0.3s ease, backdrop-filter 0.3s ease, background 0.3s ease;
  }
  .kn-nav--scrolled {
    padding: 10px 0;
    background: color-mix(in oklab, var(--kn-bg) 70%, transparent);
    backdrop-filter: blur(14px) saturate(140%);
    -webkit-backdrop-filter: blur(14px) saturate(140%);
    border-bottom: 1px solid var(--kn-border);
  }
  .kn-nav-progress {
    position: absolute; left: 0; right: 0; bottom: 0; height: 2px;
    background: linear-gradient(90deg, var(--kn-accent), var(--kn-accent-2));
    transform-origin: left; transform: scaleX(0);
  }
  .kn-nav-inner {
    max-width: 1320px; margin: 0 auto; padding: 0 32px;
    display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 24px;
  }
  .kn-brand { display: inline-flex; align-items: center; gap: 12px; font-weight: 600; }
  .kn-brand-logo { width: 32px; height: 32px; border-radius: 8px; object-fit: cover; }
  .kn-brand-mark {
    width: 28px; height: 28px; border-radius: 8px;
    background: var(--kn-surface-2);
    display: grid; grid-template-columns: 1fr 1fr; gap: 2px; padding: 5px;
  }
  .kn-brand-mark span {
    background: var(--kn-ink); border-radius: 2px;
    animation: knBrandPulse 3.6s ease-in-out infinite;
  }
  .kn-brand-mark span:nth-child(1) { animation-delay: 0s; }
  .kn-brand-mark span:nth-child(2) { animation-delay: 0.4s; background: var(--kn-accent); }
  .kn-brand-mark span:nth-child(3) { animation-delay: 0.8s; background: var(--kn-accent-2); }
  .kn-brand-mark span:nth-child(4) { animation-delay: 1.2s; }
  @keyframes knBrandPulse { 0%,100% { opacity: 0.5; } 50% { opacity: 1; } }
  .kn-brand-name { font-family: var(--kn-font-h); letter-spacing: -0.01em; }

  .kn-nav-links {
    display: inline-flex; align-items: center; gap: 6px;
    background: var(--kn-surface);
    border: 1px solid var(--kn-border);
    padding: 6px; border-radius: 999px;
  }
  .kn-nav-link {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 8px 14px; border-radius: 999px;
    color: var(--kn-soft); font-size: 13px; font-weight: 500;
    transition: color 0.25s, background 0.25s;
  }
  .kn-nav-link:hover { color: var(--kn-ink); }
  .kn-nav-link.kn-active { color: var(--kn-bg); background: var(--kn-ink); }
  .kn-nav-link.kn-active .kn-nav-num { color: var(--kn-bg); opacity: 0.6; }
  .kn-nav-num { font-family: var(--kn-font-mono); font-size: 10px; opacity: 0.5; }

  .kn-nav-right { display: inline-flex; align-items: center; gap: 12px; justify-self: end; }
  .kn-nav-cta {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 10px 16px; border-radius: 999px;
    background: var(--kn-ink); color: var(--kn-bg);
    font-size: 13px; font-weight: 600;
    transition: transform 0.25s, box-shadow 0.25s;
  }
  .kn-nav-cta:hover { transform: translateY(-1px); box-shadow: 0 10px 30px -10px var(--kn-accent); }
  .kn-nav-cta-dot {
    width: 6px; height: 6px; border-radius: 50%;
    background: var(--kn-accent);
    box-shadow: 0 0 0 4px color-mix(in oklab, var(--kn-accent) 25%, transparent);
    animation: knDot 1.6s ease-in-out infinite;
  }
  @keyframes knDot { 0%,100% { transform: scale(1); } 50% { transform: scale(1.4); } }

  .kn-burger {
    display: none; width: 40px; height: 40px;
    background: var(--kn-surface); border: 1px solid var(--kn-border);
    border-radius: 12px; cursor: pointer; padding: 0;
    flex-direction: column; align-items: center; justify-content: center; gap: 4px;
  }
  .kn-burger span { display: block; width: 18px; height: 1.5px; background: var(--kn-ink); transition: transform 0.3s, opacity 0.3s; }
  .kn-burger--open span:nth-child(1) { transform: translateY(5.5px) rotate(45deg); }
  .kn-burger--open span:nth-child(2) { opacity: 0; }
  .kn-burger--open span:nth-child(3) { transform: translateY(-5.5px) rotate(-45deg); }

  .kn-mobile-backdrop {
    position: fixed; inset: 0; z-index: 110;
    background: color-mix(in oklab, var(--kn-bg) 60%, transparent);
    backdrop-filter: blur(8px);
  }
  .kn-mobile-panel {
    position: fixed; top: 0; right: 0; bottom: 0; width: min(360px, 88vw);
    z-index: 111; background: var(--kn-bg);
    border-left: 1px solid var(--kn-border);
    padding: 80px 32px 32px; display: flex; flex-direction: column; gap: 16px;
    animation: knSlide 0.4s cubic-bezier(.2,.8,.2,1);
  }
  @keyframes knSlide { from { transform: translateX(100%); } to { transform: translateX(0); } }
  .kn-mobile-close {
    position: absolute; top: 22px; right: 22px;
    width: 40px; height: 40px; border-radius: 12px;
    background: var(--kn-surface); border: 1px solid var(--kn-border);
    color: var(--kn-ink); cursor: pointer;
    display: grid; place-items: center;
  }
  .kn-mobile-links { display: flex; flex-direction: column; gap: 4px; }
  .kn-mobile-link {
    display: flex; align-items: baseline; gap: 14px;
    padding: 14px 0; font-family: var(--kn-font-h);
    font-size: 28px; font-weight: 500; color: var(--kn-soft);
    border-bottom: 1px solid var(--kn-border);
    transition: color 0.2s, padding-left 0.25s;
  }
  .kn-mobile-link:hover, .kn-mobile-link.kn-active { color: var(--kn-ink); padding-left: 8px; }
  .kn-mobile-num { font-family: var(--kn-font-mono); font-size: 11px; color: var(--kn-soft); }
  .kn-mobile-cta {
    margin-top: auto;
    display: inline-flex; align-items: center; justify-content: space-between;
    padding: 16px 20px; border-radius: 14px;
    background: var(--kn-accent); color: #0a0a0b;
    font-weight: 600; font-size: 14px;
  }

  /* ───── hero ───── */
  .kn-hero {
    position: relative;
    min-height: 100vh;
    padding: 160px 0 100px;
    overflow: hidden;
    isolation: isolate;
  }
  .kn-noise {
    position: absolute; inset: 0; z-index: 0; pointer-events: none;
    opacity: 0.04;
    background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence baseFrequency='0.9'/></filter><rect width='200' height='200' filter='url(%23n)'/></svg>");
  }
  .kn-grid-bg {
    position: absolute; inset: -1px; z-index: 0; pointer-events: none;
    background-image:
      linear-gradient(to right, var(--kn-border) 1px, transparent 1px),
      linear-gradient(to bottom, var(--kn-border) 1px, transparent 1px);
    background-size: 80px 80px;
    mask-image: radial-gradient(ellipse 80% 60% at 50% 40%, black 30%, transparent 80%);
    -webkit-mask-image: radial-gradient(ellipse 80% 60% at 50% 40%, black 30%, transparent 80%);
    opacity: 0.6;
  }
  .kn-glow {
    position: absolute; z-index: 0; pointer-events: none; filter: blur(80px); opacity: 0.55;
    border-radius: 50%;
  }
  .kn-glow-1 {
    width: 520px; height: 520px;
    background: radial-gradient(circle, var(--kn-accent) 0%, transparent 70%);
    top: -100px; left: -120px;
    animation: knGlow 14s ease-in-out infinite alternate;
  }
  .kn-glow-2 {
    width: 460px; height: 460px;
    background: radial-gradient(circle, var(--kn-accent-2) 0%, transparent 70%);
    bottom: -100px; right: -80px;
    animation: knGlow 18s ease-in-out infinite alternate-reverse;
  }
  @keyframes knGlow {
    0% { transform: translate(0,0) scale(1); }
    100% { transform: translate(60px,40px) scale(1.15); }
  }

  .kn-hero-grid {
    position: relative; z-index: 1;
    display: grid; grid-template-columns: 1.2fr 1fr; gap: 64px; align-items: center;
  }

  .kn-hero-pill {
    display: inline-flex; align-items: center; gap: 10px;
    padding: 8px 16px; border-radius: 999px;
    background: var(--kn-surface); border: 1px solid var(--kn-border);
    font-size: 12px; font-weight: 500; color: var(--kn-soft);
    margin-bottom: 28px;
  }
  .kn-hero-pill-dot {
    width: 8px; height: 8px; border-radius: 50%;
    background: var(--kn-accent);
    box-shadow: 0 0 0 4px color-mix(in oklab, var(--kn-accent) 25%, transparent);
    animation: knDot 1.6s ease-in-out infinite;
  }

  .kn-hero-title {
    font-family: var(--kn-font-h);
    font-size: clamp(40px, 6.4vw, 92px);
    line-height: 0.98;
    letter-spacing: -0.035em;
    font-weight: 500;
    margin: 0 0 28px;
    display: flex; flex-direction: column;
  }
  .kn-hero-line { display: block; overflow: hidden; }
  .kn-hero-im { color: var(--kn-soft); font-style: italic; font-weight: 400; }
  .kn-hero-name { font-weight: 600; }
  .kn-hero-roll { display: flex; align-items: baseline; gap: 0.25em; flex-wrap: wrap; }
  .kn-hero-tail { color: var(--kn-soft); }
  .kn-word { display: inline-block; overflow: hidden; padding-bottom: 0.05em; }
  .kn-word-inner { display: inline-block; }
  .kn-roller {
    display: inline-block; position: relative;
    height: 1em; line-height: 1; vertical-align: top;
    min-width: 5ch;
    color: var(--kn-accent);
    font-style: italic;
    font-weight: 400;
  }
  .kn-roller-item {
    position: absolute; left: 0; top: 0;
    white-space: nowrap;
  }

  .kn-hero-sub {
    font-size: clamp(15px, 1.15vw, 18px);
    color: var(--kn-soft);
    max-width: 560px;
    margin: 0 0 36px;
    line-height: 1.6;
  }

  .kn-hero-actions { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 40px; }
  .kn-btn {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 14px 22px;
    border-radius: 999px;
    font-size: 14px; font-weight: 600;
    border: 1px solid transparent; cursor: pointer;
    transition: transform 0.25s, box-shadow 0.25s, background 0.25s, color 0.25s, border-color 0.25s;
  }
  .kn-btn-primary {
    background: var(--kn-accent); color: #0a0a0b;
    box-shadow: 0 12px 36px -12px color-mix(in oklab, var(--kn-accent) 80%, transparent);
  }
  .kn-btn-primary:hover { box-shadow: 0 18px 48px -10px color-mix(in oklab, var(--kn-accent) 80%, transparent); }
  .kn-btn-ghost {
    background: transparent; color: var(--kn-ink);
    border-color: var(--kn-border-2);
  }
  .kn-btn-ghost:hover { background: var(--kn-surface); border-color: var(--kn-ink); }

  .kn-hero-meta {
    display: flex; align-items: center; gap: 16px;
    border-top: 1px solid var(--kn-border);
    padding-top: 22px;
  }
  .kn-hero-socials { display: flex; gap: 8px; }
  .kn-social {
    display: inline-grid; place-items: center;
    width: 38px; height: 38px;
    border-radius: 50%;
    background: var(--kn-surface); border: 1px solid var(--kn-border);
    color: var(--kn-ink);
    transition: transform 0.25s, background 0.25s, border-color 0.25s, color 0.25s;
  }
  .kn-social:hover {
    transform: translateY(-2px) rotate(-6deg);
    background: var(--kn-accent); color: #0a0a0b; border-color: var(--kn-accent);
  }

  .kn-hero-visual { position: relative; }
  .kn-hero-photo-wrap { position: relative; aspect-ratio: 4/5; }
  .kn-hero-photo {
    position: absolute; inset: 0;
    border-radius: var(--kn-radius);
    overflow: hidden;
    background: var(--kn-surface-2);
    border: 1px solid var(--kn-border-2);
    box-shadow:
      0 40px 80px -30px rgba(0,0,0,0.7),
      0 0 0 1px var(--kn-border) inset;
  }
  .kn-hero-photo-img { object-fit: cover; }
  .kn-hero-photo-fallback {
    width: 100%; height: 100%;
    display: grid; place-items: center;
    font-family: var(--kn-font-h);
    font-size: clamp(64px, 12vw, 140px);
    font-weight: 600;
    background: linear-gradient(135deg, var(--kn-surface-2), var(--kn-surface));
    color: var(--kn-accent);
  }
  .kn-hero-tape {
    position: absolute; bottom: 24px; left: 24px;
    padding: 8px 14px;
    background: color-mix(in oklab, #000 50%, transparent);
    border: 1px solid var(--kn-border-2);
    border-radius: 999px;
    backdrop-filter: blur(10px);
  }
  .kn-hero-orbit {
    position: absolute; inset: -22px;
    pointer-events: none;
  }
  .kn-hero-orbit span {
    position: absolute; border-radius: 50%;
    border: 1px dashed var(--kn-border-2);
  }
  .kn-hero-orbit span:nth-child(1) { inset: 0; animation: knSpin 24s linear infinite; }
  .kn-hero-orbit span:nth-child(2) { inset: 14px; animation: knSpin 30s linear infinite reverse; }
  .kn-hero-orbit span:nth-child(3) {
    width: 14px; height: 14px;
    top: -7px; left: 50%; margin-left: -7px;
    background: var(--kn-accent); border: none;
    box-shadow: 0 0 24px var(--kn-accent);
    animation: knSpin 24s linear infinite;
    transform-origin: 7px 50%;
  }
  @keyframes knSpin { to { transform: rotate(360deg); } }

  .kn-hero-stats {
    position: absolute; bottom: -28px; right: -10px;
    display: flex; gap: 0;
    background: var(--kn-surface);
    border: 1px solid var(--kn-border-2);
    border-radius: 18px;
    padding: 4px;
    backdrop-filter: blur(10px);
    box-shadow: 0 20px 50px -20px rgba(0,0,0,0.6);
  }
  .kn-hero-stat {
    padding: 14px 18px;
    border-radius: 14px;
    text-align: center;
  }
  .kn-hero-stat + .kn-hero-stat { border-left: 1px solid var(--kn-border); }
  .kn-hero-stat-num {
    font-family: var(--kn-font-h);
    font-size: 26px;
    font-weight: 600;
    color: var(--kn-ink);
    line-height: 1;
  }
  .kn-hero-stat-label {
    font-family: var(--kn-font-mono); font-size: 10px;
    text-transform: uppercase; letter-spacing: 0.12em;
    color: var(--kn-soft); margin-top: 6px;
  }

  .kn-hero-scroll {
    position: absolute; bottom: 30px; left: 50%; transform: translateX(-50%);
    display: flex; flex-direction: column; align-items: center; gap: 10px;
    color: var(--kn-soft);
    z-index: 2;
  }
  .kn-hero-scroll-line {
    width: 1px; height: 40px;
    background: linear-gradient(to bottom, transparent, var(--kn-ink), transparent);
    animation: knScroll 2s ease-in-out infinite;
  }
  @keyframes knScroll {
    0%, 100% { opacity: 0.2; transform: scaleY(0.6); }
    50% { opacity: 1; transform: scaleY(1); }
  }

  /* ───── marquee ───── */
  .kn-marquee {
    border-top: 1px solid var(--kn-border);
    border-bottom: 1px solid var(--kn-border);
    padding: 28px 0;
    background: var(--kn-surface);
    overflow: hidden;
    position: relative;
  }
  .kn-marquee-row { overflow: hidden; }
  .kn-marquee-row + .kn-marquee-row { margin-top: 14px; }
  .kn-marquee-track { display: inline-flex; gap: 60px; white-space: nowrap; will-change: transform; }
  .kn-marquee-item {
    display: inline-flex; align-items: center; gap: 28px;
    font-family: var(--kn-font-h);
    font-size: clamp(28px, 4vw, 56px);
    font-weight: 500;
    letter-spacing: -0.02em;
    color: var(--kn-ink);
  }
  .kn-marquee-item--outline {
    color: transparent;
    -webkit-text-stroke: 1px var(--kn-soft);
  }
  .kn-marquee-star { color: var(--kn-accent); font-size: 0.6em; }

  /* ───── sections ───── */
  .kn-section { padding: 120px 0; position: relative; }
  .kn-sec-head { margin-bottom: 64px; display: flex; flex-direction: column; gap: 14px; }
  .kn-sec-tag {
    display: inline-flex; align-items: center; gap: 10px;
    color: var(--kn-soft); font-size: 13px;
    font-family: var(--kn-font-mono);
  }
  .kn-sec-title {
    font-family: var(--kn-font-h);
    font-size: clamp(34px, 4.6vw, 64px);
    line-height: 1.05;
    letter-spacing: -0.03em;
    font-weight: 500;
    margin: 0;
    max-width: 18ch;
  }

  /* ───── about ───── */
  .kn-about-grid {
    display: grid; grid-template-columns: 2fr 1fr; gap: 64px; align-items: start;
  }
  .kn-about-lead {
    font-family: var(--kn-font-h);
    font-size: clamp(20px, 1.9vw, 28px);
    line-height: 1.4;
    color: var(--kn-ink);
    font-weight: 400;
    margin: 0 0 24px;
  }
  .kn-about-body { color: var(--kn-soft); font-size: 16px; line-height: 1.7; margin: 0; }
  .kn-about-side { display: flex; flex-direction: column; gap: 16px; }
  .kn-about-meta {
    display: flex; flex-direction: column; gap: 4px;
    padding: 16px 18px;
    background: var(--kn-surface);
    border: 1px solid var(--kn-border);
    border-radius: 14px;
  }
  .kn-about-meta a { color: var(--kn-ink); }
  .kn-about-meta a:hover { color: var(--kn-accent); }

  /* ───── skills ───── */
  .kn-skill-groups { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px; }
  .kn-skill-group {
    padding: 28px;
    background: var(--kn-surface);
    border: 1px solid var(--kn-border);
    border-radius: var(--kn-radius);
    transition: border-color 0.3s, transform 0.3s;
  }
  .kn-skill-group:hover { border-color: var(--kn-border-2); transform: translateY(-2px); }
  .kn-skill-cat {
    display: flex; align-items: center; justify-content: space-between;
    margin-bottom: 20px;
    padding-bottom: 14px;
    border-bottom: 1px solid var(--kn-border);
  }
  .kn-skill-count {
    font-family: var(--kn-font-mono);
    font-size: 11px; color: var(--kn-soft);
  }
  .kn-skill-list { display: flex; flex-wrap: wrap; gap: 8px; }
  .kn-skill-chip {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 8px 14px;
    border-radius: 999px;
    background: var(--kn-surface-2);
    border: 1px solid var(--kn-border);
    font-size: 13px; color: var(--kn-ink);
    transition: background 0.25s, transform 0.25s, color 0.25s, border-color 0.25s;
  }
  .kn-skill-chip:hover {
    background: var(--kn-ink); color: var(--kn-bg);
    transform: translateY(-1px);
    border-color: var(--kn-ink);
  }
  .kn-skill-chip-dot {
    width: 6px; height: 6px; border-radius: 50%;
    background: var(--kn-accent);
  }
  .kn-skill-chip:hover .kn-skill-chip-dot { background: var(--kn-bg); }

  /* ───── work pinned ───── */
  .kn-work { padding-bottom: 0; }
  .kn-work-head { margin-bottom: 48px; }
  .kn-work-pin {
    position: relative;
    height: 100vh;
    overflow: hidden;
  }
  .kn-work-track {
    position: absolute; top: 50%; left: 0;
    transform: translateY(-50%);
    display: flex;
    gap: 28px;
    padding-left: max(32px, calc((100vw - 1320px) / 2 + 32px));
    will-change: transform;
  }
  .kn-work-card {
    flex: 0 0 540px;
    height: 72vh; max-height: 640px;
    background: var(--kn-surface);
    border: 1px solid var(--kn-border-2);
    border-radius: 24px;
    overflow: hidden;
    display: flex; flex-direction: column;
    transition: border-color 0.3s, transform 0.3s;
  }
  .kn-work-card:hover { border-color: var(--kn-accent); }
  .kn-work-card-media {
    position: relative;
    flex: 0 0 56%;
    background: var(--kn-surface-2);
    overflow: hidden;
  }
  .kn-work-card-img { object-fit: cover; transition: transform 0.6s ease; }
  .kn-work-card:hover .kn-work-card-img { transform: scale(1.04); }
  .kn-work-card-placeholder {
    width: 100%; height: 100%;
    display: grid; place-items: center;
    background:
      radial-gradient(circle at 30% 30%, color-mix(in oklab, var(--kn-accent) 20%, transparent), transparent 60%),
      var(--kn-surface-2);
    font-family: var(--kn-font-h);
    font-size: 72px; font-weight: 600;
    color: var(--kn-soft);
    opacity: 0.7;
  }
  .kn-work-card-badge {
    position: absolute; top: 18px; left: 18px;
    padding: 6px 12px;
    background: var(--kn-accent); color: #0a0a0b;
    border-radius: 999px;
    font-family: var(--kn-font-mono);
    font-size: 10px; letter-spacing: 0.15em; text-transform: uppercase;
    font-weight: 600;
  }
  .kn-work-card-body {
    padding: 28px;
    flex: 1; display: flex; flex-direction: column;
  }
  .kn-work-card-num { margin-bottom: 12px; }
  .kn-work-card-title {
    font-family: var(--kn-font-h);
    font-size: 28px; line-height: 1.15;
    letter-spacing: -0.02em; font-weight: 500;
    margin: 0 0 10px;
  }
  .kn-work-card-desc {
    color: var(--kn-soft); font-size: 14px; line-height: 1.6;
    margin: 0 0 16px;
    display: -webkit-box;
    -webkit-line-clamp: 3; -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .kn-work-card-tags { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 18px; }
  .kn-work-card-tag {
    padding: 4px 10px;
    background: var(--kn-surface-2);
    border: 1px solid var(--kn-border);
    border-radius: 999px;
    font-family: var(--kn-font-mono);
    font-size: 10px; color: var(--kn-soft);
    letter-spacing: 0.06em;
  }
  .kn-work-card-links { display: flex; gap: 16px; margin-top: auto; }
  .kn-work-card-link {
    font-size: 13px; font-weight: 600; color: var(--kn-accent);
    border-bottom: 1px solid color-mix(in oklab, var(--kn-accent) 30%, transparent);
    padding-bottom: 2px;
    transition: border-color 0.25s;
  }
  .kn-work-card-link:hover { border-bottom-color: var(--kn-accent); }

  .kn-work-card--end {
    background: linear-gradient(135deg,
      color-mix(in oklab, var(--kn-accent) 18%, var(--kn-surface)),
      var(--kn-surface));
    align-items: center; justify-content: center;
    text-align: center;
    flex: 0 0 480px;
  }
  .kn-work-end-inner { padding: 32px; display: flex; flex-direction: column; gap: 16px; align-items: center; }
  .kn-work-end-title {
    font-family: var(--kn-font-h);
    font-size: 40px; font-weight: 500;
    letter-spacing: -0.02em;
    margin: 0;
  }

  /* ───── experience timeline ───── */
  .kn-tl { position: relative; padding-left: 40px; }
  .kn-tl-rail {
    position: absolute; left: 9px; top: 8px; bottom: 8px;
    width: 2px;
    background: var(--kn-border);
    overflow: hidden;
  }
  .kn-tl-fill {
    width: 100%; height: 100%;
    background: linear-gradient(to bottom, var(--kn-accent), var(--kn-accent-2));
    transform-origin: top; transform: scaleY(0);
  }
  .kn-tl-row {
    position: relative;
    display: grid; grid-template-columns: 200px 1fr; gap: 32px;
    padding: 28px 0;
  }
  .kn-tl-row + .kn-tl-row { border-top: 1px solid var(--kn-border); }
  .kn-tl-dot {
    position: absolute; left: -40px; top: 36px;
    width: 20px; height: 20px;
    border-radius: 50%;
    background: var(--kn-bg);
    border: 2px solid var(--kn-accent);
    box-shadow: 0 0 0 4px color-mix(in oklab, var(--kn-accent) 20%, transparent);
  }
  .kn-tl-meta { display: flex; flex-direction: column; gap: 6px; padding-top: 4px; }
  .kn-tl-role {
    font-family: var(--kn-font-h);
    font-size: clamp(22px, 2.2vw, 30px);
    font-weight: 500; letter-spacing: -0.02em;
    margin: 0 0 6px;
  }
  .kn-tl-company { color: var(--kn-accent); font-size: 15px; font-weight: 500; margin-bottom: 12px; }
  .kn-tl-desc { color: var(--kn-soft); font-size: 15px; line-height: 1.6; margin: 0 0 14px; }
  .kn-tl-achs { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 8px; }
  .kn-tl-achs li {
    position: relative; padding-left: 22px;
    color: var(--kn-soft); font-size: 14px; line-height: 1.55;
  }
  .kn-tl-achs li::before {
    content: ""; position: absolute; left: 0; top: 9px;
    width: 12px; height: 1px; background: var(--kn-accent);
  }

  /* ───── education ───── */
  .kn-edu-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 48px; }
  .kn-edu-col-head {
    font-family: var(--kn-font-h);
    font-size: 22px; font-weight: 500;
    letter-spacing: -0.01em;
    margin: 0 0 24px;
    padding-bottom: 14px;
    border-bottom: 1px solid var(--kn-border);
  }
  .kn-card-stack { display: flex; flex-direction: column; gap: 16px; }
  .kn-card {
    padding: 24px;
    background: var(--kn-surface);
    border: 1px solid var(--kn-border);
    border-radius: var(--kn-radius);
    transition: transform 0.3s, border-color 0.3s, background 0.3s;
  }
  .kn-card:hover {
    transform: translateY(-3px);
    border-color: var(--kn-border-2);
  }
  .kn-card-head {
    display: flex; align-items: flex-start; justify-content: space-between;
    gap: 16px; margin-bottom: 10px;
  }
  .kn-card-title {
    font-family: var(--kn-font-h);
    font-size: 18px; font-weight: 500;
    margin: 0; letter-spacing: -0.01em;
  }
  .kn-card-sub { color: var(--kn-accent); font-size: 14px; margin-bottom: 6px; }
  .kn-card-grade { color: var(--kn-soft); margin-bottom: 8px; }
  .kn-card-desc { color: var(--kn-soft); font-size: 14px; line-height: 1.6; margin: 6px 0 0; }

  /* ───── testimonials ───── */
  .kn-testi-grid {
    display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 20px;
  }
  .kn-testi-card {
    padding: 32px;
    background: var(--kn-surface);
    border: 1px solid var(--kn-border);
    border-radius: var(--kn-radius);
    position: relative;
    transition: transform 0.3s, border-color 0.3s;
  }
  .kn-testi-card:hover { transform: translateY(-3px); border-color: var(--kn-border-2); }
  .kn-testi-quote {
    font-family: var(--kn-font-h);
    font-size: 18px; line-height: 1.5; color: var(--kn-ink);
    font-weight: 400; margin: 0 0 24px;
    position: relative;
  }
  .kn-testi-mark {
    position: absolute; top: -22px; left: -12px;
    font-size: 80px; color: var(--kn-accent);
    line-height: 1; opacity: 0.4;
    font-family: var(--kn-font-h);
  }
  .kn-testi-by { display: flex; align-items: center; gap: 12px; font-size: 14px; }
  .kn-testi-avatar {
    width: 40px; height: 40px; border-radius: 50%;
    background: var(--kn-surface-2);
    border: 1px solid var(--kn-border-2);
    display: inline-grid; place-items: center;
    object-fit: cover;
    color: var(--kn-accent); font-weight: 600;
  }
  .kn-testi-avatar--fallback { font-family: var(--kn-font-h); }

  /* ───── contact ───── */
  .kn-contact { padding-bottom: 0; }
  .kn-contact-shell { text-align: center; padding-top: 80px; padding-bottom: 100px; }
  .kn-contact-shell .kn-sec-tag { justify-content: center; }
  .kn-contact-title {
    font-family: var(--kn-font-h);
    font-size: clamp(40px, 7vw, 110px);
    line-height: 1.02;
    letter-spacing: -0.035em;
    font-weight: 500;
    margin: 24px auto 48px;
    max-width: 16ch;
  }
  .kn-contact-mail {
    display: inline-flex; align-items: center; gap: 16px;
    padding: 22px 36px;
    border-radius: 999px;
    background: var(--kn-ink); color: var(--kn-bg);
    font-family: var(--kn-font-h);
    font-size: clamp(18px, 2vw, 26px);
    font-weight: 500;
    transition: background 0.3s, color 0.3s, box-shadow 0.3s;
    will-change: transform;
    cursor: pointer;
  }
  .kn-contact-mail:hover {
    background: var(--kn-accent); color: #0a0a0b;
    box-shadow: 0 30px 80px -20px color-mix(in oklab, var(--kn-accent) 70%, transparent);
  }
  .kn-contact-foot {
    margin-top: 60px;
    display: flex; flex-direction: column; align-items: center; gap: 16px;
  }
  .kn-contact-socials, .kn-contact-custom {
    display: flex; flex-wrap: wrap; justify-content: center; gap: 12px;
  }
  .kn-contact-social {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 10px 18px;
    background: var(--kn-surface);
    border: 1px solid var(--kn-border);
    border-radius: 999px;
    font-family: var(--kn-font-mono);
    font-size: 11px;
    text-transform: uppercase; letter-spacing: 0.12em;
    color: var(--kn-soft);
    transition: color 0.25s, border-color 0.25s, background 0.25s;
  }
  .kn-contact-social:hover { color: var(--kn-ink); border-color: var(--kn-border-2); background: var(--kn-surface-2); }

  .kn-footer {
    border-top: 1px solid var(--kn-border);
    padding: 28px 0;
  }
  .kn-footer-inner { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }

  /* ───── responsive ───── */
  @media (max-width: 980px) {
    .kn-nav-links { display: none; }
    .kn-burger { display: inline-flex; }
    .kn-hero { padding: 120px 0 80px; min-height: auto; }
    .kn-hero-grid { grid-template-columns: 1fr; gap: 48px; }
    .kn-hero-visual { order: -1; max-width: 380px; margin: 0 auto; width: 100%; }
    .kn-hero-stats { right: 0; left: 0; justify-content: center; }
    .kn-about-grid { grid-template-columns: 1fr; gap: 32px; }
    .kn-edu-grid { grid-template-columns: 1fr; gap: 32px; }
    .kn-section { padding: 80px 0; }
    .kn-sec-head { margin-bottom: 40px; }
    .kn-tl-row { grid-template-columns: 1fr; gap: 12px; }
    .kn-work-pin { height: auto; }
    .kn-work-track {
      position: static; transform: none;
      flex-direction: column; gap: 16px;
      padding: 0 24px;
    }
    .kn-work-card { flex: none; width: 100%; height: auto; min-height: 480px; }
  }

  @media (max-width: 640px) {
    .kn-shell { padding: 0 20px; }
    .kn-nav-inner { padding: 0 20px; grid-template-columns: auto 1fr auto; }
    .kn-nav-cta { display: none; }
    .kn-hero { padding: 110px 0 60px; }
    .kn-hero-title { font-size: clamp(36px, 11vw, 60px); }
    .kn-hero-stats { position: static; margin-top: 24px; }
    .kn-section { padding: 64px 0; }
    .kn-testi-card { padding: 22px; }
  }

  /* ───── preview viewports (builder) ───── */
  .kn-preview-mobile .kn-nav-links,
  .kn-preview-tablet .kn-nav-links { display: none; }
  .kn-preview-mobile .kn-burger,
  .kn-preview-tablet .kn-burger { display: inline-flex; }
  .kn-preview-mobile .kn-hero-grid { grid-template-columns: 1fr; gap: 32px; }
  .kn-preview-mobile .kn-about-grid { grid-template-columns: 1fr; }
  .kn-preview-mobile .kn-edu-grid { grid-template-columns: 1fr; }
  .kn-preview-mobile .kn-work-track {
    position: static; transform: none; flex-direction: column; padding: 0 20px;
  }
  .kn-preview-mobile .kn-work-card { flex: none; width: 100%; height: auto; min-height: 420px; }
  .kn-preview-mobile .kn-cursor { display: none; }

  @media (prefers-reduced-motion: reduce) {
    .kn-root * {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
    [data-kn-word] { transform: none !important; opacity: 1 !important; }
  }
`;
