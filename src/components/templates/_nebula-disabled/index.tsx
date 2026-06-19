"use client";

import React, { useEffect, useState, useMemo, useCallback } from "react";
import dynamic from "next/dynamic";
import NebulaLayout from "./_layout";

// ─── TYPES ──────────────────────────────────────────

interface Customization {
  primaryColor?: string;
  secondaryColor?: string;
  backgroundColor?: string;
  textColor?: string;
  textMutedColor?: string;
  borderRadius?: string;
  headingFont?: string;
  bodyFont?: string;
  fontSize?: string;
  lineHeight?: string;
  letterSpacing?: string;
  logoUrl?: string;
  faviconUrl?: string;
  ogImageUrl?: string;
}

interface Profile {
  name?: string;
  headline?: string;
  tagline?: string;
  avatar?: string;
  coverImage?: string;
  location?: string;
  email?: string;
  phone?: string;
  website?: string;
  resumeUrl?: string;
  availability?: string;
}

interface About {
  summary?: string;
  description?: string;
  highlights?: string[];
  yearsOfExperience?: number;
}

interface Skill {
  name?: string;
  level?: number;
  category?: string;
  icon?: string;
}

interface Experience {
  company?: string;
  role?: string;
  location?: string;
  type?: string;
  description?: string;
  achievements?: string[];
  startDate?: string;
  endDate?: string;
  currentlyWorking?: boolean;
}

interface Education {
  institution?: string;
  degree?: string;
  field?: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  grade?: string;
  description?: string;
}

interface Project {
  title?: string;
  slug?: string;
  description?: string;
  thumbnail?: string;
  images?: string[];
  technologies?: string[];
  liveUrl?: string;
  githubUrl?: string;
  caseStudy?: string;
  featured?: boolean;
  startDate?: string;
  endDate?: string;
}

interface Certification {
  title?: string;
  issuer?: string;
  issueDate?: string;
  expiryDate?: string;
  credentialUrl?: string;
}

interface Achievement {
  title?: string;
  organization?: string;
  description?: string;
  date?: string;
}

interface Testimonial {
  name?: string;
  role?: string;
  company?: string;
  avatar?: string;
  message?: string;
  rating?: number;
}

interface SocialLink {
  label?: string;
  url?: string;
}

interface SocialLinks {
  github?: string;
  linkedin?: string;
  twitter?: string;
  instagram?: string;
  youtube?: string;
  dribbble?: string;
  behance?: string;
  medium?: string;
  customLinks?: SocialLink[];
}

interface Portfolio {
  profile?: Profile;
  about?: About;
  skills?: Skill[];
  experience?: Experience[];
  education?: Education[];
  projects?: Project[];
  certifications?: Certification[];
  achievements?: Achievement[];
  testimonials?: Testimonial[];
  socialLinks?: SocialLinks;
}

interface TemplateProps {
  portfolio: Portfolio;
  customization?: Customization;
  isDarkMode?: boolean;
  previewViewport?: "mobile" | "tablet" | "desktop" | null;
}

// ─── LAZY LOAD THREE.JS ─────────────────────────────

const ThreeScene = dynamic(() => import("./three-scene"), {
  ssr: false,
  loading: () => null,
});

// ─── DEFAULT CUSTOMIZATION ──────────────────────────

const DEFAULT_CUSTOMIZATION: Customization = {
  primaryColor: "#8b5cf6",
  secondaryColor: "#06b6d4",
  backgroundColor: "#0a0a0f",
  textColor: "#e2e8f0",
  textMutedColor: "#94a3b8",
  borderRadius: "1rem",
  headingFont: "Inter",
  bodyFont: "Inter",
  fontSize: "16px",
  lineHeight: "1.6",
  letterSpacing: "0",
  logoUrl: "",
  faviconUrl: "",
  ogImageUrl: "",
};

// ─── HELPERS ────────────────────────────────────────

function safeDate(dateStr?: string): string {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-US", { year: "numeric", month: "short" });
}

function safeDateRange(start?: string, end?: string, current?: boolean): string {
  const s = safeDate(start);
  const e = current ? "Present" : safeDate(end);
  if (!s && !e) return "";
  if (!e) return s;
  if (!s) return e;
  return `${s} — ${e}`;
}

function getInitials(name?: string): string {
  if (!name) return "A";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

// ─── SVG ICONS (inline, no external deps) ───────────

const IconGithub = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
);

const IconLinkedin = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
);

const IconTwitter = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/></svg>
);

const IconDribbble = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M12 0C5.372 0 0 5.373 0 12s5.372 12 12 12 12-5.373 12-12S18.628 0 12 0zm9.885 11.441c-2.575-.422-4.943-.445-7.103-.073a42.153 42.153 0 00-.767-1.68c2.31-1 4.165-2.358 5.548-4.082a9.863 9.863 0 012.322 5.835zm-3.842-7.282c-1.205 1.554-2.868 2.783-4.986 3.68a46.287 46.287 0 00-3.488-5.438A9.894 9.894 0 0112 2.087c2.275 0 4.368.779 6.043 2.072zM7.527 3.166a44.59 44.59 0 013.537 5.381c-2.43.715-5.331 1.082-8.684 1.105a9.931 9.931 0 015.147-6.486zM2.087 12l.013-.256c3.849-.005 7.169-.448 9.95-1.322.233.475.456.952.67 1.432-3.38 1.057-6.165 3.222-8.337 6.48A9.865 9.865 0 012.087 12zm3.829 7.81c1.969-3.088 4.482-5.098 7.598-6.027a39.137 39.137 0 012.043 7.46c-3.349 1.291-6.953.666-9.641-1.433zm11.586.43a41.098 41.098 0 00-1.92-6.897c1.876-.265 3.94-.196 6.199.196a9.923 9.923 0 01-4.279 6.701z"/></svg>
);

const IconGlobe = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg>
);

const IconMail = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
);

const IconPhone = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>
);

const IconMapPin = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
);

const IconBriefcase = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/></svg>
);

const IconGraduationCap = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M22 10l-10-5L2 10l10 5 10-5z"/><path d="M6 12v5c0 1.657 2.686 3 6 3s6-1.343 6-3v-5"/></svg>
);

const IconCode = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-12 h-12"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
);

const IconShoppingCart = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-12 h-12"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/></svg>
);

const IconChart = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-12 h-12"><path d="M18 20V10"/><path d="M12 20V4"/><path d="M6 20v-6"/></svg>
);

const IconBox = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-12 h-12"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
);

const IconSmartphone = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-12 h-12"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>
);

const IconAward = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>
);

const IconCheck = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><polyline points="20 6 9 17 4 12"/></svg>
);

const IconTrophy = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><path d="M6 9H4.5a2.5 2.5 0 010-5H6"/><path d="M18 9h1.5a2.5 2.5 0 000-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 006 6 6 6 0 006-6V2z"/></svg>
);

const IconStar = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
);

const IconSparkles = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M12 3L9 9l-6 3 6 3 3 6 3-6 6-3-6-3-3-6z"/></svg>
);

const IconChevronDown = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><polyline points="6 9 12 15 18 9"/></svg>
);

const IconArrowRight = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
);

const IconExternalLink = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
);

const IconFileText = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
);

const IconLayers = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>
);

const IconMenu = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
);

const IconX = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
);

const IconSun = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
);

const IconMoon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
);

const IconSend = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
);

// ─── SOCIAL ICON MAP ────────────────────────────────

function getSocialIcon(key: string): React.FC {
  const icons: Record<string, React.FC> = {
    github: IconGithub,
    linkedin: IconLinkedin,
    twitter: IconTwitter,
    instagram: IconGlobe,
    youtube: IconGlobe,
    dribbble: IconDribbble,
    behance: IconGlobe,
    medium: IconGlobe,
  };
  return icons[key] || IconGlobe;
}

// ─── MAIN COMPONENT ─────────────────────────────────

export default function NebulaTemplate({
  portfolio,
  customization = {},
  isDarkMode = false,
  previewViewport = null,
}: TemplateProps) {
  const c = { ...DEFAULT_CUSTOMIZATION, ...customization };
  const { profile, about, skills, experience, education, projects, certifications, achievements, testimonials, socialLinks } = portfolio || {};

  const [loaded, setLoaded] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");
  const [reducedMotion, setReducedMotion] = useState(false);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const [cursorHover, setCursorHover] = useState(false);
  const [typewriterText, setTypewriterText] = useState("");
  const [formState, setFormState] = useState<"idle" | "sending" | "sent">("idle");

  // Typewriter words
  const words = useMemo(() => ["Interactive", "Immersive", "Innovative", "Intuitive"], []);
  const [wordIndex, setWordIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  // Loading screen
  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  // Reduced motion
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // Custom cursor
  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleMouseMove = (e: MouseEvent) => {
      setCursorPos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Hover triggers for cursor
  useEffect(() => {
    if (typeof window === "undefined") return;
    const triggers = document.querySelectorAll(".nb-hover-trigger");
    const enter = () => setCursorHover(true);
    const leave = () => setCursorHover(false);
    triggers.forEach((el) => {
      el.addEventListener("mouseenter", enter);
      el.addEventListener("mouseleave", leave);
    });
    return () => {
      triggers.forEach((el) => {
        el.removeEventListener("mouseenter", enter);
        el.removeEventListener("mouseleave", leave);
      });
    };
  }, [loaded]);

  // Intersection observer for active section
  useEffect(() => {
    if (typeof window === "undefined") return;
    const sections = document.querySelectorAll("[data-section]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.getAttribute("data-section") || "hero");
          }
        });
      },
      { threshold: 0.3 }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [loaded]);

  // Typewriter effect
  useEffect(() => {
    const type = () => {
      const w = words[wordIndex];
      if (isDeleting) {
        setTypewriterText(w.substring(0, charIndex - 1));
        setCharIndex((prev) => prev - 1);
      } else {
        setTypewriterText(w.substring(0, charIndex + 1));
        setCharIndex((prev) => prev + 1);
      }

      let speed = isDeleting ? 40 : 100;
      if (!isDeleting && charIndex === w.length) {
        speed = 2000;
        setIsDeleting(true);
      } else if (isDeleting && charIndex === 0) {
        setIsDeleting(false);
        setWordIndex((prev) => (prev + 1) % words.length);
        speed = 400;
      }

      setTimeout(type, speed);
    };
    const timer = setTimeout(type, 1000);
    return () => clearTimeout(timer);
  }, [wordIndex, charIndex, isDeleting, words]);

  // Scroll reveal
  useEffect(() => {
    if (typeof window === "undefined" || reducedMotion) return;

    const revealElements = document.querySelectorAll(".nb-reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("nb-reveal-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -50px 0px" }
    );
    revealElements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [loaded, reducedMotion]);

  // Magnetic buttons
  const handleMagneticMove = useCallback((e: React.MouseEvent<HTMLElement>) => {
    const btn = e.currentTarget;
    const rect = btn.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * 0.2;
    const y = (e.clientY - rect.top - rect.height / 2) * 0.2;
    btn.style.transform = `translate(${x}px, ${y}px)`;
  }, []);

  const handleMagneticLeave = useCallback((e: React.MouseEvent<HTMLElement>) => {
    e.currentTarget.style.transform = "translate(0,0)";
  }, []);

  // Click particles
  const handleClick = useCallback((e: React.MouseEvent) => {
    if (typeof window === "undefined") return;
    for (let i = 0; i < 8; i++) {
      const particle = document.createElement("div");
      const size = Math.random() * 8 + 4;
      const colors = [c.primaryColor, c.secondaryColor, "#8b5cf6"];
      const color = colors[Math.floor(Math.random() * colors.length)];
      const tx = (Math.random() - 0.5) * 200;
      const ty = (Math.random() - 0.5) * 200;

      particle.style.cssText = `
        position: fixed;
        pointer-events: none;
        border-radius: 50%;
        width: ${size}px;
        height: ${size}px;
        background: ${color};
        left: ${e.clientX}px;
        top: ${e.clientY}px;
        z-index: 9999;
        animation: nb-particle-fade 1s ease-out forwards;
        --nb-tx: ${tx}px;
        --nb-ty: ${ty}px;
      `;
      document.body.appendChild(particle);
      setTimeout(() => particle.remove(), 1000);
    }
  }, [c.primaryColor, c.secondaryColor]);

  // Form submit
  const handleFormSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    setFormState("sending");
    setTimeout(() => setFormState("sent"), 1500);
    setTimeout(() => setFormState("idle"), 3500);
  }, []);

  // Group skills by category
  const skillsByCategory = useMemo(() => {
    if (!skills?.length) return {};
    return skills.reduce<Record<string, Skill[]>>((acc, skill) => {
      const cat = skill.category || "General";
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(skill);
      return acc;
    }, {});
  }, [skills]);

  // Featured projects or first 4
  const displayProjects = useMemo(() => {
    if (!projects?.length) return [];
    const featured = projects.filter((p) => p.featured);
    return featured.length > 0 ? featured.slice(0, 4) : projects.slice(0, 4);
  }, [projects]);

  // Project icons
  const projectIcons = [IconShoppingCart, IconChart, IconBox, IconSmartphone];

  // Nav links
  const navLinks = useMemo(() => {
    const links: { label: string; href: string }[] = [];
    if (about?.summary || about?.description) links.push({ label: "About", href: "#about" });
    if (skills?.length) links.push({ label: "Skills", href: "#skills" });
    if (experience?.length) links.push({ label: "Experience", href: "#experience" });
    if (displayProjects.length) links.push({ label: "Projects", href: "#projects" });
    if (certifications?.length || achievements?.length) links.push({ label: "Credentials", href: "#credentials" });
    if (testimonials?.length) links.push({ label: "Testimonials", href: "#testimonials" });
    if (profile?.email) links.push({ label: "Contact", href: "#contact" });
    return links;
  }, [about, skills, experience, displayProjects, certifications, achievements, testimonials, profile]);

  const hasHero = !!profile?.name || !!profile?.headline || !!profile?.tagline;

  const viewportClass = previewViewport
    ? previewViewport === "mobile"
      ? "nb-viewport-mobile"
      : previewViewport === "tablet"
      ? "nb-viewport-tablet"
      : ""
    : "";

  return (
    <div
      className={`nb-root ${isDarkMode ? "nb-dark" : "nb-light"} ${viewportClass}`}
      onClick={handleClick}
    >
      {/* ─── GLOBAL STYLES ─── */}
      <style jsx global>{`
        :root {
          --nb-primary: ${c.primaryColor};
          --nb-secondary: ${c.secondaryColor};
          --nb-bg: ${c.backgroundColor};
          --nb-text: ${c.textColor};
          --nb-muted: ${c.textMutedColor};
          --nb-radius: ${c.borderRadius};
        }
        .nb-root {
          font-family: 'Inter', system-ui, -apple-system, sans-serif;
          background: var(--nb-bg);
          color: var(--nb-text);
          overflow-x: hidden;
          min-height: 100vh;
        }
        .nb-root * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        /* Custom scrollbar */
        .nb-root ::-webkit-scrollbar { width: 8px; }
        .nb-root ::-webkit-scrollbar-track { background: #0f172a; }
        .nb-root ::-webkit-scrollbar-thumb { background: var(--nb-primary); border-radius: 4px; }
        .nb-root ::-webkit-scrollbar-thumb:hover { background: var(--nb-secondary); }
        
        /* Glass */
        .nb-glass {
          background: rgba(15, 23, 42, 0.6);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid rgba(99, 102, 241, 0.1);
        }
        .nb-glass-card {
          background: rgba(15, 23, 42, 0.7);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid rgba(99, 102, 241, 0.15);
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .nb-glass-card:hover {
          border-color: rgba(99, 102, 241, 0.4);
          transform: translateY(-8px);
          box-shadow: 0 20px 40px rgba(99, 102, 241, 0.15);
        }
        
        /* Gradient text */
        .nb-gradient-text {
          background: linear-gradient(135deg, var(--nb-primary) 0%, var(--nb-secondary) 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        
        /* Glow */
        .nb-glow {
          box-shadow: 0 0 20px rgba(99, 102, 241, 0.3);
        }
        .nb-glow-text {
          text-shadow: 0 0 30px rgba(99, 102, 241, 0.5);
        }
        
        /* Magnetic button */
        .nb-magnetic-btn {
          position: relative;
          overflow: hidden;
          transition: all 0.3s ease;
        }
        .nb-magnetic-btn::before {
          content: '';
          position: absolute;
          top: 50%; left: 50%;
          width: 0; height: 0;
          border-radius: 50%;
          background: rgba(255,255,255,0.1);
          transform: translate(-50%, -50%);
          transition: width 0.6s, height 0.6s;
        }
        .nb-magnetic-btn:hover::before {
          width: 300px; height: 300px;
        }
        
        /* Skill bar shimmer */
        .nb-skill-bar {
          position: relative;
          overflow: hidden;
        }
        .nb-skill-bar::after {
          content: '';
          position: absolute;
          top: 0; left: -100%;
          width: 100%; height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
          animation: nb-shimmer 2s infinite;
        }
        @keyframes nb-shimmer {
          100% { left: 100%; }
        }
        
        /* Float */
        @keyframes nb-float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        .nb-float { animation: nb-float 6s ease-in-out infinite; }
        
        /* Cursor blink */
        .nb-cursor-blink {
          display: inline-block;
          width: 3px; height: 1.2em;
          background: var(--nb-primary);
          margin-left: 5px;
          animation: nb-blink 1s infinite;
        }
        @keyframes nb-blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        
        /* Particle fade */
        @keyframes nb-particle-fade {
          0% { transform: translate(0, 0) scale(1); opacity: 1; }
          100% { transform: translate(var(--nb-tx), var(--nb-ty)) scale(0); opacity: 0; }
        }
        
        /* Timeline */
        .nb-timeline-line {
          position: absolute;
          left: 50%; top: 0; bottom: 0;
          width: 2px;
          background: linear-gradient(to bottom, var(--nb-primary), var(--nb-secondary));
          transform: translateX(-50%);
        }
        @media (max-width: 768px) {
          .nb-timeline-line { left: 20px; }
        }
        
        /* Cert flip */
        .nb-cert-card { perspective: 1000px; }
        .nb-cert-inner {
          transition: transform 0.8s;
          transform-style: preserve-3d;
        }
        .nb-cert-card:hover .nb-cert-inner {
          transform: rotateY(180deg);
        }
        .nb-cert-front, .nb-cert-back {
          backface-visibility: hidden;
        }
        .nb-cert-back {
          transform: rotateY(180deg);
        }
        
        /* Noise */
        .nb-noise {
          position: fixed;
          top: 0; left: 0;
          width: 100%; height: 100%;
          pointer-events: none;
          z-index: 2;
          opacity: 0.03;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
        }
        
        /* Loader */
        .nb-loader {
          position: fixed;
          inset: 0;
          background: #020617;
          z-index: 10000;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          transition: opacity 0.8s ease;
        }
        .nb-loader.hidden {
          opacity: 0;
          pointer-events: none;
        }
        .nb-loader-ring {
          width: 64px; height: 64px;
          border: 4px solid rgba(99, 102, 241, 0.1);
          border-top-color: var(--nb-primary);
          border-radius: 50%;
          animation: nb-spin 1s linear infinite;
        }
        @keyframes nb-spin {
          to { transform: rotate(360deg); }
        }
        
        /* Reveal */
        .nb-reveal {
          opacity: 0;
          transform: translateY(50px);
          transition: all 0.8s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .nb-reveal-visible {
          opacity: 1;
          transform: translateY(0);
        }
        
        /* Custom cursor */
        .nb-custom-cursor {
          width: 20px; height: 20px;
          border: 2px solid var(--nb-primary);
          border-radius: 50%;
          position: fixed;
          pointer-events: none;
          z-index: 9998;
          transition: transform 0.1s, opacity 0.3s;
          mix-blend-mode: difference;
        }
        .nb-custom-cursor.hover {
          transform: scale(2);
          background: rgba(99, 102, 241, 0.1);
        }
        .nb-cursor-dot {
          width: 6px; height: 6px;
          background: var(--nb-primary);
          border-radius: 50%;
          position: fixed;
          pointer-events: none;
          z-index: 9999;
        }
        
        /* Nav active */
        .nb-nav-link {
          position: relative;
        }
        .nb-nav-link::after {
          content: '';
          position: absolute;
          bottom: -4px; left: 0;
          width: 0; height: 2px;
          background: linear-gradient(90deg, var(--nb-primary), var(--nb-secondary));
          transition: width 0.3s ease;
        }
        .nb-nav-link:hover::after,
        .nb-nav-link.active::after {
          width: 100%;
        }
        .nb-nav-link.active {
          color: var(--nb-primary);
        }
        
        /* Viewport */
        .nb-viewport-mobile {
          max-width: 375px;
          margin: 0 auto;
        }
        .nb-viewport-tablet {
          max-width: 768px;
          margin: 0 auto;
        }
        
        /* Selection */
        .nb-root ::selection {
          background: var(--nb-primary);
          color: white;
        }
      `}</style>

      {/* ─── LOADER ─── */}
      <div className={`nb-loader ${loaded ? "hidden" : ""}`}>
        <div className="nb-loader-ring mb-4" />
        <div className="text-[#6366f1] font-mono text-xl font-bold tracking-wider">LOADING</div>
        <div className="text-slate-500 text-sm mt-2">Preparing Experience...</div>
      </div>

      {/* ─── CUSTOM CURSOR ─── */}
      {!reducedMotion && (
        <>
          <div
            className={`nb-custom-cursor hidden md:block ${cursorHover ? "hover" : ""}`}
            style={{
              left: cursorPos.x - 10,
              top: cursorPos.y - 10,
            }}
          />
          <div
            className="nb-cursor-dot hidden md:block"
            style={{
              left: cursorPos.x - 3,
              top: cursorPos.y - 3,
            }}
          />
        </>
      )}

      {/* ─── NOISE OVERLAY ─── */}
      <div className="nb-noise" />

      {/* ─── THREE.JS BACKGROUND ─── */}
      {!reducedMotion && <ThreeScene />}

      {/* ─── NAVIGATION ─── */}
      <NebulaLayout
        profile={profile}
        navLinks={navLinks}
        activeSection={activeSection}
        isDarkMode={isDarkMode}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
      />

      {/* ─── HERO SECTION ─── */}
      {hasHero && (
        <section id="hero" data-section="hero" className="relative min-h-screen flex items-center pt-20 overflow-hidden">
          <div className="max-w-7xl mx-auto px-6 lg:px-12 w-full">
            <div className="grid lg:grid-cols-12 gap-12 items-center">
              {/* Left: Text */}
              <div className="lg:col-span-7 text-center lg:text-left z-10">
                {/* Availability Badge */}
                {profile?.availability && (
                  <div className="nb-reveal inline-flex items-center gap-2 px-4 py-2 rounded-full nb-glass mb-8">
                    <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                    <span className="text-sm font-medium text-slate-300 tracking-wide uppercase">{profile.availability}</span>
                  </div>
                )}

                {/* Name */}
                {profile?.name && (
                  <h1 className="nb-reveal text-6xl md:text-8xl lg:text-9xl font-black leading-[0.9] mb-8 tracking-tighter">
                    <span className="block text-white">{profile.name}</span>
                  </h1>
                )}

                {/* Headline */}
                {profile?.headline && (
                  <h2 className="nb-reveal text-2xl md:text-4xl font-bold mb-6 nb-gradient-text nb-glow-text tracking-tight">
                    {profile.headline}
                  </h2>
                )}

                {/* Tagline with Typewriter */}
                {profile?.tagline && (
                  <div className="nb-reveal text-xl md:text-2xl text-slate-400 max-w-2xl mx-auto lg:mx-0 mb-12 font-light leading-relaxed">
                    <p>
                      I craft <span className="text-[var(--nb-primary)] font-bold">{typewriterText}</span>
                      <span className="nb-cursor-blink" />
                    </p>
                    <p className="mt-2">experiences that merge art with technology.</p>
                  </div>
                )}

                {/* CTAs */}
                <div className="nb-reveal flex flex-wrap gap-5 justify-center lg:justify-start mb-16">
                  {displayProjects.length > 0 && (
                    <a
                      href="#projects"
                      className="nb-hover-trigger nb-magnetic-btn px-10 py-5 bg-gradient-to-r from-[var(--nb-primary)] to-[var(--nb-secondary)] rounded-full font-bold text-white hover:shadow-2xl hover:shadow-[var(--nb-primary)]/40 transition-all flex items-center justify-center gap-3 group text-lg"
                      onMouseMove={handleMagneticMove}
                      onMouseLeave={handleMagneticLeave}
                    >
                      View My Work
                      <IconArrowRight />
                    </a>
                  )}
                  {profile?.email && (
                    <a
                      href="#contact"
                      className="nb-hover-trigger nb-magnetic-btn px-10 py-5 nb-glass rounded-full font-bold text-white hover:bg-white/10 transition-all flex items-center justify-center gap-3 text-lg"
                      onMouseMove={handleMagneticMove}
                      onMouseLeave={handleMagneticLeave}
                    >
                      <IconMail />
                      Get in Touch
                    </a>
                  )}
                </div>

                {/* Social Links */}
                {socialLinks && Object.keys(socialLinks).length > 0 && (
                  <div className="nb-reveal flex items-center gap-8 justify-center lg:justify-start">
                    <div className="flex items-center gap-5">
                      {Object.entries(socialLinks).map(([key, url]) => {
                        if (key === "customLinks" || !url) return null;
                        const Icon = getSocialIcon(key);
                        return (
                          <a
                            key={key}
                            href={url as string}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="nb-hover-trigger text-slate-400 hover:text-[var(--nb-primary)] transition-all hover:scale-110"
                            aria-label={key}
                          >
                            <Icon />
                          </a>
                        );
                      })}
                    </div>
                    <div className="h-8 w-px bg-slate-800" />
                    <span className="text-slate-500 text-sm font-mono tracking-widest uppercase">Follow me</span>
                  </div>
                )}
              </div>

              {/* Right: Stats Cards */}
              <div className="lg:col-span-5 nb-reveal relative hidden lg:block">
                <div className="relative w-full max-w-md ml-auto nb-float">
                  <div className="absolute inset-0 bg-gradient-to-br from-[var(--nb-primary)]/20 to-[var(--nb-secondary)]/20 rounded-[3rem] blur-3xl" />
                  <div className="relative nb-glass rounded-[3rem] p-10 border border-white/10 shadow-2xl">
                    <div className="grid grid-cols-2 gap-6">
                      {projects && projects.length > 0 && (
                        <div className="nb-glass-card rounded-3xl p-8 text-center border-white/5">
                          <div className="text-4xl font-black nb-gradient-text mb-2">{projects.length}+</div>
                          <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">Projects</div>
                        </div>
                      )}
                      {about?.yearsOfExperience !== undefined && about.yearsOfExperience > 0 && (
                        <div className="nb-glass-card rounded-3xl p-8 text-center border-white/5">
                          <div className="text-4xl font-black nb-gradient-text mb-2">{about.yearsOfExperience}+</div>
                          <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">Years</div>
                        </div>
                      )}
                      {testimonials && testimonials.length > 0 && (
                        <div className="nb-glass-card rounded-3xl p-8 text-center border-white/5">
                          <div className="text-4xl font-black nb-gradient-text mb-2">{testimonials.length}+</div>
                          <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">Clients</div>
                        </div>
                      )}
                      {achievements && achievements.length > 0 && (
                        <div className="nb-glass-card rounded-3xl p-8 text-center border-white/5">
                          <div className="text-4xl font-black nb-gradient-text mb-2">{achievements.length}+</div>
                          <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">Awards</div>
                        </div>
                      )}
                    </div>
                    
                    {/* Featured Item */}
                    <div className="mt-8 nb-glass-card rounded-3xl p-6 flex items-center gap-5 border-white/5 bg-white/5">
                      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[var(--nb-primary)] to-[var(--nb-secondary)] flex items-center justify-center shadow-lg shadow-[var(--nb-primary)]/20">
                        <IconCode />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-[var(--nb-primary)] uppercase tracking-widest mb-1">Status</div>
                        <div className="font-bold text-white text-lg leading-tight">Currently building Next-gen Experiences</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Scroll Indicator */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
            <a href="#about" className="text-slate-500 hover:text-[#6366f1] transition-colors">
              <IconChevronDown />
            </a>
          </div>
        </section>
      )}

      {/* ─── ABOUT SECTION ─── */}
      {(about?.summary || about?.description || about?.highlights?.length) && (
        <section id="about" data-section="about" className="py-32 relative">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <div className="grid lg:grid-cols-2 gap-24 items-center">
              {/* Left: Text */}
              <div className="nb-reveal">
                <div className="inline-block px-4 py-1 rounded-full bg-[var(--nb-primary)]/10 text-[var(--nb-primary)] text-xs font-bold mb-6 border border-[var(--nb-primary)]/20 uppercase tracking-widest">
                  About Me
                </div>
                <h2 className="text-4xl md:text-6xl font-black mb-8 tracking-tighter leading-tight">
                  {about?.summary ? (
                    <>{about.summary}</>
                  ) : (
                    <>Building Digital <span className="nb-gradient-text">Experiences</span> That Matter</>
                  )}
                </h2>
                {about?.description && (
                  <p className="text-slate-400 text-xl leading-relaxed mb-10 font-light">{about.description}</p>
                )}
                {about?.highlights && about.highlights.length > 0 && (
                  <ul className="grid sm:grid-cols-2 gap-4 mb-12">
                    {about.highlights.map((h, i) => (
                      <li key={i} className="flex items-center gap-3 text-slate-300 nb-glass-card p-4 rounded-2xl border-white/5">
                        <div className="text-[var(--nb-primary)]">
                          <IconSparkles />
                        </div>
                        <span className="text-sm font-medium">{h}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="grid grid-cols-2 gap-6">
                  {education && education.length > 0 && education[0]?.institution && (
                    <div className="nb-glass-card rounded-3xl p-6 border-white/5">
                      <div className="text-[var(--nb-primary)] mb-3">
                        <IconGraduationCap />
                      </div>
                      <div className="font-bold text-white mb-1">Education</div>
                      <div className="text-sm text-slate-400 leading-snug">
                        {education[0].degree && <span className="block text-slate-300 font-medium">{education[0].degree}</span>}
                        {education[0].institution}
                      </div>
                    </div>
                  )}
                  {profile?.location && (
                    <div className="nb-glass-card rounded-3xl p-6 border-white/5">
                      <div className="text-[var(--nb-primary)] mb-3">
                        <IconMapPin />
                      </div>
                      <div className="font-bold text-white mb-1">Location</div>
                      <div className="text-sm text-slate-400">{profile.location}</div>
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Info Cards */}
              <div className="nb-reveal relative">
                <div className="absolute inset-0 bg-gradient-to-br from-[var(--nb-primary)]/20 to-[var(--nb-secondary)]/20 rounded-[3rem] blur-3xl" />
                <div className="relative nb-glass rounded-[3rem] p-10 border border-white/10 shadow-2xl">
                  <div className="space-y-8">
                    {skills && skills.length > 0 && (
                      <div className="flex items-start gap-6 group">
                        <div className="w-14 h-14 rounded-2xl bg-[var(--nb-primary)]/20 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                          <IconCode />
                        </div>
                        <div>
                          <h3 className="font-bold text-white text-xl mb-2">Frontend Development</h3>
                          <p className="text-sm text-slate-400 leading-relaxed">
                            {skills
                              .filter((s) => s.category?.toLowerCase().includes("frontend") || s.category?.toLowerCase().includes("front-end"))
                              .slice(0, 5)
                              .map((s) => s.name)
                              .join(", ") || "React, Vue, Next.js, Three.js, Tailwind CSS"}
                          </p>
                        </div>
                      </div>
                    )}
                    {skills && skills.length > 0 && (
                      <div className="flex items-start gap-6 group">
                        <div className="w-14 h-14 rounded-2xl bg-[var(--nb-secondary)]/20 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                          <IconLayers />
                        </div>
                        <div>
                          <h3 className="font-bold text-white text-xl mb-2">Backend Development</h3>
                          <p className="text-sm text-slate-400 leading-relaxed">
                            {skills
                              .filter((s) => s.category?.toLowerCase().includes("backend") || s.category?.toLowerCase().includes("back-end"))
                              .slice(0, 5)
                              .map((s) => s.name)
                              .join(", ") || "Node.js, Python, PostgreSQL, MongoDB, GraphQL"}
                          </p>
                        </div>
                      </div>
                    )}
                    <div className="flex items-start gap-6 group">
                      <div className="w-14 h-14 rounded-2xl bg-cyan-500/20 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                        <IconSparkles />
                      </div>
                      <div>
                        <h3 className="font-bold text-white text-xl mb-2">UI/UX Design</h3>
                        <p className="text-sm text-slate-400 leading-relaxed">Figma, Adobe XD, Prototyping, User Research, Design Systems</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ─── SKILLS SECTION ─── */}
      {skills && skills.length > 0 && (
        <section id="skills" data-section="skills" className="py-32 relative">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <div className="text-center mb-20 nb-reveal">
              <div className="inline-block px-4 py-1 rounded-full bg-[var(--nb-primary)]/10 text-[var(--nb-primary)] text-xs font-bold mb-6 border border-[var(--nb-primary)]/20 uppercase tracking-widest">
                My Arsenal
              </div>
              <h2 className="text-4xl md:text-6xl font-black mb-6 tracking-tighter">
                Technical <span className="nb-gradient-text">Skills</span>
              </h2>
              <p className="text-slate-400 max-w-2xl mx-auto text-lg font-light">
                A comprehensive toolkit built over years of hands-on development and continuous learning.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {Object.entries(skillsByCategory).map(([category, catSkills], catIdx) => (
                <div key={category} className="nb-reveal nb-glass-card rounded-[2rem] p-8 border-white/5">
                  <div className="flex items-center gap-4 mb-8">
                    <div className="w-12 h-12 rounded-2xl bg-[var(--nb-primary)]/20 flex items-center justify-center text-[var(--nb-primary)]">
                      <IconCode />
                    </div>
                    <h3 className="font-black text-2xl text-white tracking-tight">{category}</h3>
                  </div>
                  <div className="space-y-6">
                    {catSkills.slice(0, 6).map((skill, i) => (
                      <div key={`${skill.name}-${i}`}>
                        <div className="flex justify-between mb-2">
                          <span className="text-sm font-bold text-slate-300 uppercase tracking-wider">{skill.name}</span>
                          <span className="text-sm font-black text-[var(--nb-primary)]">{skill.level || 80}%</span>
                        </div>
                        <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="nb-skill-bar h-full bg-gradient-to-r from-[var(--nb-primary)] to-[var(--nb-secondary)] rounded-full"
                            style={{ width: `${skill.level || 80}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Tech Stack Icons */}
            <div className="mt-20 nb-reveal">
              <div className="nb-glass rounded-[2.5rem] p-12 border border-white/10 shadow-2xl">
                <div className="text-center mb-10">
                  <h3 className="text-3xl font-black text-white mb-3 tracking-tight">Technologies I Work With</h3>
                  <p className="text-slate-400 font-light">Always expanding my toolkit with modern technologies</p>
                </div>
                <div className="flex flex-wrap justify-center gap-4">
                  {skills.map((skill, i) => (
                    <div
                      key={`tech-${skill.name}-${i}`}
                      className="nb-hover-trigger nb-glass-card px-6 py-3 rounded-2xl text-sm font-bold text-slate-300 border-white/5 hover:border-[var(--nb-primary)]/30 hover:text-[var(--nb-primary)] transition-all"
                    >
                      {skill.name}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ─── EXPERIENCE SECTION ─── */}
      {experience && experience.length > 0 && (
        <section id="experience" data-section="experience" className="py-32 relative">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <div className="text-center mb-20 nb-reveal">
              <div className="inline-block px-4 py-1 rounded-full bg-[var(--nb-primary)]/10 text-[var(--nb-primary)] text-xs font-bold mb-6 border border-[var(--nb-primary)]/20 uppercase tracking-widest">
                Career Path
              </div>
              <h2 className="text-4xl md:text-6xl font-black mb-6 tracking-tighter">
                Work <span className="nb-gradient-text">Experience</span>
              </h2>
            </div>

            <div className="relative max-w-4xl mx-auto">
              {/* Vertical line - moved to left for better mobile/desktop consistency */}
              <div className="absolute left-0 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-[var(--nb-primary)] via-[var(--nb-secondary)] to-transparent opacity-30 md:-translate-x-1/2" />
              
              {experience.map((exp, i) => (
                <div key={i} className={`relative mb-20 pl-10 md:pl-0 nb-reveal ${i % 2 === 0 ? "md:pr-[50%]" : "md:pl-[50%]"}`}>
                  {/* Timeline dot */}
                  <div className="absolute left-[-5px] md:left-1/2 top-0 w-3 h-3 rounded-full bg-[var(--nb-primary)] shadow-[0_0_15px_rgba(99,102,241,0.5)] md:-translate-x-1/2 z-10" />
                  
                  <div className={`md:px-12 ${i % 2 === 0 ? "md:text-right" : "md:text-left"}`}>
                    <div className="nb-glass-card rounded-[2rem] p-8 border-white/5 hover:border-[var(--nb-primary)]/20 transition-all">
                      <div className={`flex items-center gap-3 mb-4 text-[var(--nb-primary)] ${i % 2 === 0 ? "md:justify-end" : "md:justify-start"}`}>
                        <IconBriefcase />
                        <span className="text-xs font-black uppercase tracking-widest">{safeDateRange(exp.startDate, exp.endDate, exp.currentlyWorking)}</span>
                      </div>
                      <h3 className="text-2xl font-black text-white mb-2 tracking-tight">{exp.role}</h3>
                      <p className="text-lg font-bold text-[var(--nb-secondary)] mb-4">
                        {exp.company}
                        {exp.location && <span className="text-slate-500 font-normal"> · {exp.location}</span>}
                      </p>
                      {exp.description && <p className="text-slate-400 font-light leading-relaxed mb-6">{exp.description}</p>}
                      {exp.achievements && exp.achievements.length > 0 && (
                        <ul className={`space-y-3 ${i % 2 === 0 ? "md:items-end" : "md:items-start"} flex flex-col`}>
                          {exp.achievements.map((a, j) => (
                            <li key={j} className="text-sm text-slate-400 flex items-start gap-3 font-light">
                              <span className="text-[var(--nb-primary)] mt-1">
                                <IconCheck />
                              </span>
                              {a}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── EDUCATION SECTION ─── */}
      {education && education.length > 0 && (
        <section id="education" data-section="education" className="py-32 relative">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <div className="text-center mb-20 nb-reveal">
              <div className="inline-block px-4 py-1 rounded-full bg-cyan-500/10 text-cyan-400 text-xs font-bold mb-6 border border-cyan-500/20 uppercase tracking-widest">
                Education
              </div>
              <h2 className="text-4xl md:text-6xl font-black mb-6 tracking-tighter">
                Academic <span className="nb-gradient-text">Background</span>
              </h2>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              {education.map((edu, i) => (
                <div key={i} className="nb-reveal nb-glass-card rounded-[2.5rem] p-10 border-white/5 hover:border-cyan-500/20 transition-all">
                  <div className="flex items-center gap-4 mb-6 text-cyan-400">
                    <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 flex items-center justify-center">
                      <IconGraduationCap />
                    </div>
                    <span className="text-xs font-black uppercase tracking-[0.2em]">{safeDateRange(edu.startDate, edu.endDate)}</span>
                  </div>
                  <h3 className="text-3xl font-black text-white mb-2 tracking-tight">{edu.degree}</h3>
                  <p className="text-xl font-bold text-slate-400 mb-2">{edu.field}</p>
                  <p className="text-lg font-black text-cyan-500 mb-6 uppercase tracking-wider">{edu.institution}</p>
                  
                  {edu.grade && (
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10">
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Result:</span>
                      <span className="text-sm font-black text-white">{edu.grade}</span>
                    </div>
                  )}
                  
                  {edu.description && (
                    <p className="mt-6 text-slate-400 font-light leading-relaxed">{edu.description}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── PROJECTS SECTION ─── */}
      {displayProjects.length > 0 && (
        <section id="projects" data-section="projects" className="py-32 relative">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <div className="text-center mb-20 nb-reveal">
              <div className="inline-block px-4 py-1 rounded-full bg-cyan-500/10 text-cyan-400 text-xs font-bold mb-6 border border-cyan-500/20 uppercase tracking-widest">
                Portfolio
              </div>
              <h2 className="text-4xl md:text-6xl font-black mb-6 tracking-tighter">
                Featured <span className="nb-gradient-text">Projects</span>
              </h2>
              <p className="text-slate-400 max-w-2xl mx-auto text-lg font-light">
                A selection of my recent work, showcasing my expertise in web development, 3D graphics, and UI/UX design.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-10">
              {displayProjects.map((project, i) => {
                const Icon = projectIcons[i % projectIcons.length];
                return (
                  <div
                    key={project.slug || i}
                    className="nb-reveal group nb-glass-card rounded-[2.5rem] overflow-hidden border-white/5 hover:border-[var(--nb-primary)]/20 shadow-2xl"
                  >
                    {/* Thumbnail */}
                    <div className="relative h-80 overflow-hidden">
                      {project.thumbnail ? (
                        <img
                          src={project.thumbnail}
                          alt={project.title || "Project"}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-[var(--nb-primary)]/20 to-[var(--nb-secondary)]/20 flex items-center justify-center text-[var(--nb-primary)]">
                          <div className="scale-150">
                            <Icon />
                          </div>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0f] via-[#0a0a0f]/20 to-transparent opacity-80" />
                      
                      {/* Project overlay info */}
                      <div className="absolute bottom-0 left-0 right-0 p-8">
                        {project.featured && (
                          <div className="inline-block px-3 py-1 rounded-full bg-[var(--nb-primary)] text-white text-[10px] font-black uppercase tracking-widest mb-4 shadow-lg shadow-[var(--nb-primary)]/40">
                            Featured Project
                          </div>
                        )}
                        <h3 className="text-3xl font-black text-white mb-2 tracking-tight group-hover:text-[var(--nb-primary)] transition-colors">
                          {project.title}
                        </h3>
                      </div>
                    </div>

                    <div className="p-8">
                      {/* Tech tags */}
                      {project.technologies && project.technologies.length > 0 && (
                        <div className="flex flex-wrap gap-3 mb-6">
                          {project.technologies.slice(0, 4).map((tech, j) => (
                            <span key={j} className="text-[10px] font-bold px-3 py-1 rounded-lg bg-white/5 text-slate-300 uppercase tracking-wider border border-white/5">
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}

                      {project.description && (
                        <p className="text-slate-400 mb-8 font-light leading-relaxed line-clamp-3 text-lg">{project.description}</p>
                      )}

                      <div className="flex items-center justify-between">
                        <div className="flex gap-6">
                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm font-bold text-[var(--nb-primary)] hover:text-[var(--nb-secondary)] transition-colors inline-flex items-center gap-2 uppercase tracking-widest"
                            >
                              Live Demo <IconExternalLink />
                            </a>
                          )}
                          {project.githubUrl && (
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm font-bold text-slate-400 hover:text-white transition-colors inline-flex items-center gap-2 uppercase tracking-widest"
                            >
                              <IconGithub /> Source
                            </a>
                          )}
                        </div>
                        
                        <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-slate-500 group-hover:bg-[var(--nb-primary)]/20 group-hover:text-[var(--nb-primary)] transition-all">
                          <IconArrowRight />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {projects && projects.length > 4 && (
              <div className="text-center mt-20 nb-reveal">
                <a
                  href="#"
                  className="nb-hover-trigger nb-magnetic-btn px-12 py-5 nb-glass rounded-full font-bold text-white hover:bg-white/10 transition-all inline-flex items-center gap-3 text-lg border-white/10"
                  onMouseMove={handleMagneticMove}
                  onMouseLeave={handleMagneticLeave}
                >
                  View All Projects <IconArrowRight />
                </a>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ─── CREDENTIALS SECTION (Certs + Achievements) ─── */}
      {(certifications?.length || achievements?.length) ? (
        <section id="credentials" data-section="credentials" className="py-32 relative">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <div className="text-center mb-20 nb-reveal">
              <div className="inline-block px-4 py-1 rounded-full bg-[var(--nb-secondary)]/10 text-[var(--nb-secondary)] text-xs font-bold mb-6 border border-[var(--nb-secondary)]/20 uppercase tracking-widest">
                Credentials
              </div>
              <h2 className="text-4xl md:text-6xl font-black mb-6 tracking-tighter">
                Certificates & <span className="nb-gradient-text">Achievements</span>
              </h2>
            </div>

            {/* Certificates */}
            {certifications && certifications.length > 0 && (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
                {certifications.map((cert, i) => (
                  <div key={i} className="nb-reveal nb-cert-card h-80">
                    <div className="nb-cert-inner relative w-full h-full">
                      {/* Front */}
                      <div className="nb-cert-front absolute inset-0 nb-glass-card rounded-[2rem] p-10 flex flex-col items-center justify-center text-center border-white/5">
                        <div className="text-[var(--nb-primary)] scale-150 mb-8">
                          <IconAward />
                        </div>
                        <h4 className="text-xl font-black text-white mb-2 tracking-tight">{cert.title}</h4>
                        <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">{cert.issuer}</p>
                        {cert.issueDate && (
                          <div className="mt-6 px-4 py-1.5 rounded-full bg-[var(--nb-primary)]/10 text-[var(--nb-primary)] text-[10px] font-black uppercase tracking-widest border border-[var(--nb-primary)]/20">
                            {safeDate(cert.issueDate)}
                          </div>
                        )}
                      </div>
                      {/* Back */}
                      <div className="nb-cert-back absolute inset-0 nb-glass-card rounded-[2rem] p-10 flex flex-col items-center justify-center text-center border-[var(--nb-primary)]/30 bg-[var(--nb-primary)]/5">
                        <div className="w-16 h-16 rounded-2xl bg-green-500/20 flex items-center justify-center mb-6 text-green-400">
                          <IconCheck />
                        </div>
                        <p className="text-lg font-black text-white mb-2 tracking-tight uppercase">Verified Credential</p>
                        {cert.expiryDate && (
                          <p className="text-sm font-bold text-slate-500 mb-6 uppercase tracking-widest">Valid until {safeDate(cert.expiryDate)}</p>
                        )}
                        {cert.credentialUrl && (
                          <a
                            href={cert.credentialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-6 py-3 rounded-xl bg-white text-black text-xs font-black uppercase tracking-widest hover:bg-[var(--nb-primary)] hover:text-white transition-all shadow-xl"
                          >
                            View Original →
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Achievements */}
            {achievements && achievements.length > 0 && (
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {achievements.map((ach, i) => (
                  <div key={i} className="nb-reveal nb-glass-card rounded-3xl p-8 text-center border-white/5 hover:bg-white/5 transition-all">
                    <div className="text-[var(--nb-secondary)] mb-4 flex justify-center">
                      <IconTrophy />
                    </div>
                    <h4 className="font-black text-white text-lg mb-2 tracking-tight">{ach.title}</h4>
                    {ach.organization && <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">{ach.organization}</p>}
                    {ach.date && <div className="text-[10px] font-black text-[var(--nb-secondary)] uppercase tracking-widest">{safeDate(ach.date)}</div>}
                    {ach.description && <p className="text-sm text-slate-400 mt-4 font-light leading-relaxed">{ach.description}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      ) : null}

      {/* ─── TESTIMONIALS SECTION ─── */}
      {testimonials && testimonials.length > 0 && (
        <section id="testimonials" data-section="testimonials" className="py-32 relative">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <div className="text-center mb-20 nb-reveal">
              <div className="inline-block px-4 py-1 rounded-full bg-[var(--nb-primary)]/10 text-[var(--nb-primary)] text-xs font-bold mb-6 border border-[var(--nb-primary)]/20 uppercase tracking-widest">
                Testimonials
              </div>
              <h2 className="text-4xl md:text-6xl font-black mb-6 tracking-tighter">
                What People <span className="nb-gradient-text">Say</span>
              </h2>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {testimonials.map((t, i) => (
                <div key={i} className="nb-reveal nb-glass-card rounded-[2.5rem] p-10 border-white/5 flex flex-col h-full">
                  {/* Rating */}
                  {t.rating && t.rating > 0 && (
                    <div className="flex gap-1 mb-8">
                      {Array.from({ length: 5 }).map((_, j) => (
                        <span key={j} className={j < t.rating! ? "text-yellow-400" : "text-slate-700"}>
                          <IconStar />
                        </span>
                      ))}
                    </div>
                  )}

                  {t.message && (
                    <p className="text-xl text-slate-300 mb-10 font-light leading-relaxed flex-grow italic">
                      "{t.message}"
                    </p>
                  )}

                  <div className="flex items-center gap-5 pt-8 border-t border-white/5">
                    {t.avatar ? (
                      <img src={t.avatar} alt={t.name || "Testimonial"} className="w-14 h-14 rounded-2xl object-cover border-2 border-white/10" />
                    ) : (
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[var(--nb-primary)] to-[var(--nb-secondary)] flex items-center justify-center text-white text-xl font-black">
                        {getInitials(t.name)}
                      </div>
                    )}
                    <div>
                      {t.name && <p className="text-lg font-black text-white tracking-tight">{t.name}</p>}
                      {(t.role || t.company) && (
                        <p className="text-sm font-bold text-[var(--nb-primary)] uppercase tracking-widest">
                          {t.role}
                          {t.role && t.company && " @ "}
                          {t.company}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── CONTACT SECTION ─── */}
      {profile?.email && (
        <section id="contact" data-section="contact" className="py-32 relative">
          <div className="max-w-4xl mx-auto px-6 lg:px-12 text-center">
            <div className="nb-reveal nb-glass rounded-[3rem] p-16 border border-white/10 shadow-2xl relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-[var(--nb-primary)]/10 to-[var(--nb-secondary)]/10 opacity-50" />
              
              <div className="relative z-10">
                <div className="inline-block px-4 py-1 rounded-full bg-cyan-500/10 text-cyan-400 text-xs font-bold mb-8 border border-cyan-500/20 uppercase tracking-widest">
                  Get In Touch
                </div>
                <h2 className="text-4xl md:text-7xl font-black mb-8 tracking-tighter leading-tight">
                  Let's Work <span className="nb-gradient-text">Together</span>
                </h2>
                <p className="text-xl text-slate-400 mb-12 font-light max-w-2xl mx-auto">
                  {profile.availability
                    ? `Currently ${profile.availability.toLowerCase()}.`
                    : "Open for new opportunities."}{" "}
                  Reach out and let's build something amazing.
                </p>

                <a
                  href={`mailto:${profile.email}`}
                  className="nb-hover-trigger nb-magnetic-btn px-12 py-6 bg-gradient-to-r from-[var(--nb-primary)] to-[var(--nb-secondary)] rounded-full text-xl font-black text-white hover:shadow-2xl hover:shadow-[var(--nb-primary)]/40 transition-all inline-flex items-center gap-4 mb-12 uppercase tracking-widest"
                  onMouseMove={handleMagneticMove}
                  onMouseLeave={handleMagneticLeave}
                >
                  <IconMail />
                  {profile.email}
                </a>

                {/* Socials */}
                {socialLinks && (
                  <div className="flex flex-wrap justify-center gap-x-10 gap-y-4">
                    {Object.entries(socialLinks).map(([key, url]) => {
                      if (key === "customLinks" || !url) return null;
                      return (
                        <a
                          key={key}
                          href={url as string}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-slate-500 hover:text-[var(--nb-primary)] transition-all text-sm font-black uppercase tracking-widest"
                        >
                          {key}
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ─── FOOTER ─── */}
      <footer className="py-12 border-t border-white/5 bg-[#0a0a0f]/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--nb-primary)] to-[var(--nb-secondary)] flex items-center justify-center text-white font-black">
              {getInitials(profile?.name)}
            </div>
            <div className="font-black text-white tracking-tighter uppercase">
              {profile?.name || "Portfolio"}
            </div>
          </div>
          
          <div className="font-mono text-xs text-slate-500 tracking-widest uppercase">
            {profile?.name ? `© 2024 ${profile.name}` : "© 2024"} — ALL RIGHTS RESERVED
          </div>
          
          <div className="font-mono text-[10px] text-slate-600 tracking-[0.2em] uppercase">
            Nebula Edition
          </div>
        </div>
      </footer>
    </div>
  );
}