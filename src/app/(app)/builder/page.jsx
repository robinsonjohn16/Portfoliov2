'use client';

import { Suspense, useState, useEffect, useMemo, useRef, useCallback } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn, useSession } from "next-auth/react";
import {
  ChevronLeft,
  Monitor,
  Smartphone,
  Tablet,
  Eye,
  EyeOff,
  Rocket,
  User,
  Type,
  Code2,
  Briefcase,
  GraduationCap,
  Palette,
  LayoutTemplate,
  Sparkles,
  Plus,
  Trash2,
  X,
  Globe,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Mail,
  Link2,
  Github,
  Linkedin,
  Twitter,
  Instagram,
  Youtube,
  Dribbble,
  Sun,
  Moon,
} from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/Button";
import { LoadingSpinner } from "@/components/ui/Loading";
import TemplateCustomizationFields from "@/components/ui/TemplateCustomizationFields";
import { APP_CONFIG, STORAGE_KEYS } from "@/lib/config";
import { normalizeSlug } from "@/lib/slug-helpers";
import {
  ELEGANCE_DEFAULT_CUSTOMIZATION,
  getCustomizationInitialValues,
  getCustomizationOverrides,
} from "@/lib/template-customization";
import { IPadMockup, IPhoneMockup } from "react-device-mockup";
import {
  BuilderSkillsEditor,
  BuilderExperienceEditor,
  BuilderEducationEditor,
} from "@/components/builder/BuilderSectionEditors";
import BuilderAuthPanel from "@/components/builder/BuilderAuthPanel";
import { AutoIconField } from "@/components/ui/AutoIconField";
import { resolveIconFromLabelSync } from "@/lib/icon-suggest";
import "@/components/landing/awesomic-landing.css";
import "@/components/landing/glass-cinema.css";
import "@/components/landing/glass-marketing.css";
import "./builder-page.css";

const PENDING_KEY = STORAGE_KEYS.pendingPortfolio;

function BuilderAtmosphere() {
  return (
    <>
      <div className="aw-atmos" aria-hidden="true">
        <span className="aw-atmos-orb aw-atmos-orb--a" />
        <span className="aw-atmos-orb aw-atmos-orb--b" />
        <span className="aw-atmos-orb aw-atmos-orb--c" />
        <span className="aw-atmos-grain" />
        <span className="aw-atmos-vignette" />
      </div>
      <div className="aw-beam" aria-hidden="true">
        <i />
      </div>
    </>
  );
}

function BuilderThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) {
    return <span className="inline-flex h-9 w-9 shrink-0" aria-hidden />;
  }
  const isDark = resolvedTheme === "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="inline-flex h-9 w-9 items-center justify-center rounded-xl bp-chrome text-muted hover:text-ink transition-colors border border-transparent"
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Light mode" : "Dark mode"}
    >
      {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
    </button>
  );
}

const BUILDER_DATA_KEY = STORAGE_KEYS.builderInitial;

const EDIT_SECTIONS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "about", label: "About / Bio", icon: Type },
  { id: "skills", label: "Skills", icon: Code2 },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "contact", label: "Contact & Links", icon: Link2 },
  { id: "theme", label: "Theme & Design", icon: Palette },
];

const SOCIAL_KEYS = [
  { key: "github",    label: "GitHub",      icon: Github,    placeholder: "https://github.com/username"     },
  { key: "linkedin",  label: "LinkedIn",    icon: Linkedin,  placeholder: "https://linkedin.com/in/username" },
  { key: "twitter",   label: "Twitter / X", icon: Twitter,   placeholder: "https://twitter.com/username"    },
  { key: "instagram", label: "Instagram",   icon: Instagram, placeholder: "https://instagram.com/username"  },
  { key: "youtube",   label: "YouTube",     icon: Youtube,   placeholder: "https://youtube.com/@channel"    },
  { key: "dribbble",  label: "Dribbble",    icon: Dribbble,  placeholder: "https://dribbble.com/username"   },
  { key: "behance",   label: "Behance",     icon: Globe,     placeholder: "https://behance.net/username"    },
  { key: "medium",    label: "Medium",      icon: Globe,     placeholder: "https://medium.com/@username"    },
];

const DEFAULT_SOCIAL_LINKS = Object.fromEntries(SOCIAL_KEYS.map(({ key }) => [key, ""]));
DEFAULT_SOCIAL_LINKS.customLinks = [];

const defaultProfile = {
  fullName: "",
  professionalTitle: "",
  email: "",
  phone: "",
  location: "",
  profileImageUrl: null,
};

const normalizeMachineName = (value) =>
  (typeof value === "string" ? value.trim().toLowerCase() : "");

function BuilderPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status: sessionStatus } = useSession();
  const { resolvedTheme } = useTheme();
  const [themeMounted, setThemeMounted] = useState(false);
  useEffect(() => setThemeMounted(true), []);
  const theme = themeMounted && resolvedTheme === "dark" ? "dark" : "light";
  const autoPubTriggered = useRef(false);

  const [selectedSection, setSelectedSection] = useState("profile");
  const [device, setDevice] = useState("desktop");
  const [previewVisible, setPreviewVisible] = useState(true);

  const containerRef = useRef(null);
  // Fixed initial scale — never read window during render (SSR hydration).
  const [scale, setScale] = useState(0.5);

  useEffect(() => {
    if (window.innerWidth < 1024) {
      setPreviewVisible(false);
    }
  }, []);

  const updateScale = useCallback(() => {
    if (!containerRef.current) return;
    const { width, height } = containerRef.current.getBoundingClientRect();
    if (!width || !height) return;
    const [tw, th] = device === "mobile" ? [450, 950] : device === "tablet" ? [880, 1250] : [1280, 800];
    setScale(Math.min((width - 64) / tw, (height - 64) / th, 1));
  }, [device]);

  useEffect(() => {
    updateScale();
    const obs = new ResizeObserver(updateScale);
    if (containerRef.current) obs.observe(containerRef.current);
    return () => obs.disconnect();
  }, [updateScale]);

  const [templates, setTemplates] = useState([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState("elegance");
  const [selectedMachineName, setSelectedMachineName] = useState("elegance");
  const [customization, setCustomization] = useState(ELEGANCE_DEFAULT_CUSTOMIZATION);
  const [showTemplateChooser, setShowTemplateChooser] = useState(false);

  const [profile, setProfile] = useState(defaultProfile);
  const [about, setAbout] = useState({ bio: "", summary: "" });
  const [socialLinks, setSocialLinks] = useState({ ...DEFAULT_SOCIAL_LINKS, customLinks: [] });
  const [draftCustomLink, setDraftCustomLink] = useState({
    label: "",
    url: "",
    icon: "",
    iconManual: false,
  });
  const [skills, setSkills] = useState([
    { id: "1", name: "React", level: "Advanced", category: "Frontend", icon: "", iconManual: false, order: 0 },
    { id: "2", name: "Node.js", level: "Intermediate", category: "Backend", icon: "", iconManual: false, order: 1 },
  ]);
  const [experience, setExperience] = useState([
    {
      id: "1",
      title: "Senior Designer",
      company: "Tech Inc.",
      location: "",
      type: "Full-time",
      startDate: "2021",
      endDate: "",
      currentlyWorking: true,
      description: "Led product redesign and design system.",
      achievements: [],
      order: 0,
    },
  ]);
  const [education, setEducation] = useState([
    {
      id: "1",
      school: "University of California",
      degree: "B.S. Computer Science",
      field: "Computer Science",
      location: "",
      startDate: "2014",
      endDate: "2018",
      grade: "",
      details: "Dean's List, CS Club President.",
      order: 0,
    },
  ]);
  const [subdomain, setSubdomain] = useState("");

  // Publish state
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [publishLoading, setPublishLoading] = useState(false);
  const [publishError, setPublishError] = useState("");
  const [publishErrorCode, setPublishErrorCode] = useState("");
  const [publishedPortfolio, setPublishedPortfolio] = useState(null);

  const selectTemplate = (template) => {
    const machine = normalizeMachineName(template?.machineName) || "elegance";
    const templateId = template?._id?.toString?.() || machine;
    setSelectedTemplateId(templateId);
    setSelectedMachineName(machine);
    // A different template starts with its own colours, not the last one's.
    setCustomization((prev) =>
      getCustomizationInitialValues(template?.defaultCustomization || {}, machine === selectedMachineName ? prev : {})
    );
  };

  useEffect(() => {
    fetch("/api/templates")
      .then((res) => res.ok && res.json())
      .then((data) => {
        if (!data?.templates?.length) return;
        setTemplates(data.templates);
        // "Use this template" links arrive as /builder?template=<machineName>
        const url = new URL(window.location.href);
        const wanted = url.searchParams.get("template");
        const picked = wanted && data.templates.find((t) => t.machineName === wanted);
        if (!picked) return;
        selectTemplate(picked);
        // Used once: a refresh must keep whatever the person chooses after this.
        url.searchParams.delete("template");
        window.history.replaceState(null, "", url);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!templates.length) return;

    const byId = templates.find(
      (t) => t?._id?.toString?.() === selectedTemplateId
    );
    const fallbackMachine =
      selectedTemplateId && selectedTemplateId.length !== 24
        ? normalizeMachineName(selectedTemplateId)
        : "";
    const resolved =
      normalizeMachineName(byId?.machineName) || fallbackMachine || "elegance";

    if (resolved !== selectedMachineName) {
      setSelectedMachineName(resolved);
    }
  }, [templates, selectedTemplateId, selectedMachineName]);

  const selectedTemplate = useMemo(() => {
    const byId = templates.find((template) => template?._id?.toString?.() === selectedTemplateId);
    if (byId) return byId;
    return templates.find(
      (template) =>
        normalizeMachineName(template?.machineName) === selectedMachineName
    ) || null;
  }, [templates, selectedTemplateId, selectedMachineName]);

  useEffect(() => {
    if (!selectedTemplate?.defaultCustomization) return;
    setCustomization((prev) =>
      getCustomizationInitialValues(selectedTemplate.defaultCustomization, prev)
    );
  }, [selectedTemplate]);

  // Hydrate from the landing flow, or from our own draft after a refresh / login redirect.
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(BUILDER_DATA_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        setProfile((prev) => ({
          ...prev,
          fullName: data.fullName ?? prev.fullName,
          professionalTitle: data.professionalTitle ?? prev.professionalTitle,
          email: data.email ?? prev.email,
          phone: data.phone ?? prev.phone,
          location: data.location ?? prev.location,
        }));
        if (data.aboutOrResume) {
          setAbout((prev) => ({ ...prev, bio: data.aboutOrResume, summary: data.aboutOrResume }));
        }
        if (data.subdomain != null) setSubdomain(data.subdomain);
        if (data.templateId != null) {
          const tid = typeof data.templateId === "string" ? data.templateId : data.templateId?.toString?.();
          setSelectedTemplateId(tid || "elegance");
          setSelectedMachineName(tid && tid.length !== 24 ? tid : "elegance");
        }
        if (data.customization && typeof data.customization === "object") {
          setCustomization((prev) => ({
            ...prev,
            ...data.customization,
          }));
        }
        if (Array.isArray(data.skills) && (data.draft || data.skills.length > 0)) {
          setSkills(
            data.skills.map((s, idx) => ({
              id: s.id || String(Date.now()) + Math.random(),
              name: s.name || "",
              level: s.level || "Intermediate",
              category: s.category || "",
              icon: s.icon || "",
              iconManual: Boolean(s.iconManual ?? s.icon),
              order: s.order ?? idx,
            }))
          );
        }
        if (Array.isArray(data.experience) && (data.draft || data.experience.length > 0)) {
          setExperience(
            data.experience.map((e, idx) => ({
              id: e.id || String(Date.now()) + Math.random(),
              title: e.title || e.role || "",
              company: e.company || "",
              logo: e.logo || "",
              location: e.location || "",
              type: e.type || "",
              startDate: e.startDate || e.period?.split("–")[0]?.trim() || "",
              endDate: e.endDate || (e.currentlyWorking ? "" : e.period?.split("–")[1]?.trim() || ""),
              currentlyWorking: Boolean(e.currentlyWorking) || /present/i.test(e.period || e.endDate || ""),
              description: e.description || "",
              achievements: Array.isArray(e.achievements) ? e.achievements : [],
              order: e.order ?? idx,
            }))
          );
        }
        if (Array.isArray(data.education) && (data.draft || data.education.length > 0)) {
          setEducation(
            data.education.map((e, idx) => ({
              id: e.id || String(Date.now()) + Math.random(),
              school: e.school || e.institution || "",
              logo: e.logo || "",
              degree: e.degree || "",
              field: e.field || "",
              location: e.location || "",
              startDate: e.startDate || e.period?.split("–")[0]?.trim() || "",
              endDate: e.endDate || e.period?.split("–")[1]?.trim() || "",
              grade: e.grade || "",
              details: e.details || e.description || "",
              order: e.order ?? idx,
            }))
          );
        }
        if (data.socialLinks && typeof data.socialLinks === "object") {
          setSocialLinks((prev) => ({
            ...prev,
            ...data.socialLinks,
            customLinks: Array.isArray(data.socialLinks.customLinks)
              ? data.socialLinks.customLinks.map((l) => ({
                  label: l.label || "",
                  url: l.url || "",
                  icon: l.icon || "",
                  iconManual: Boolean(l.iconManual ?? l.icon),
                }))
              : prev.customLinks,
          }));
        }
        setShowTemplateChooser(!data.draft);
      }
    } catch (_) {}
  }, []);

  // Auto-save the draft for this tab, in the shape the hydrate effect above reads
  useEffect(() => {
    if (publishedPortfolio) return;
    const timer = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(
          BUILDER_DATA_KEY,
          JSON.stringify({
            draft: true,
            fullName: profile.fullName,
            professionalTitle: profile.professionalTitle,
            email: profile.email,
            phone: profile.phone,
            location: profile.location,
            aboutOrResume: about.bio,
            subdomain,
            templateId: selectedTemplateId,
            customization,
            skills,
            experience,
            education,
            socialLinks,
          })
        );
      } catch (_) {}
    }, 500);
    return () => window.clearTimeout(timer);
  }, [profile, about.bio, subdomain, selectedTemplateId, customization, skills, experience, education, socialLinks, publishedPortfolio]);

  // Build portfolio shape for template preview (matches template props)
  const previewPortfolio = useMemo(
    () => ({
      profile: {
        name: profile.fullName,
        headline: profile.professionalTitle,
        email: profile.email,
        location: profile.location,
        avatar: profile.profileImageUrl || null,
        tagline: null,
        resumeUrl: null,
        availability: null,
      },
      about: { bio: about.bio, summary: about.summary },
      skills: skills.map((s) => ({
        name: s.name,
        level: s.level,
        category: s.category || "",
        icon: s.icon || "",
        order: s.order ?? 0,
      })),
      experience: experience.map((e) => ({
        role: e.title,
        title: e.title,
        company: e.company,
        logo: e.logo || "",
        location: e.location || "",
        type: e.type || "",
        startDate: e.startDate || "",
        endDate: e.currentlyWorking ? "" : e.endDate || "",
        currentlyWorking: Boolean(e.currentlyWorking),
        description: e.description || "",
        achievements: e.achievements || [],
        period: [e.startDate, e.currentlyWorking ? "Present" : e.endDate].filter(Boolean).join(" – "),
      })),
      education: education.map((e) => ({
        school: e.school,
        institution: e.school,
        logo: e.logo || "",
        degree: e.degree,
        field: e.field || "",
        location: e.location || "",
        startDate: e.startDate || "",
        endDate: e.endDate || "",
        grade: e.grade || "",
        details: e.details || "",
        description: e.details || "",
        period: [e.startDate, e.endDate].filter(Boolean).join(" – "),
      })),
      certifications: [],
      achievements: [],
      testimonials: [],
      socialLinks,
    }),
    [profile, about, skills, experience, education, socialLinks]
  );

  // iframe-based live preview
  const previewIframeRef = useRef(null);
  const previewDataRef = useRef(null);
  previewDataRef.current = { portfolio: previewPortfolio, customization, machineName: selectedMachineName };

  // When the preview iframe's useEffect runs it sends PREVIEW_READY.
  // We respond via e.source so there's no timing race with onLoad.
  useEffect(() => {
    const handler = (e) => {
      if (e.origin !== window.location.origin) return;
      if (e.data?.type !== "PREVIEW_READY") return;
      e.source?.postMessage(
        { type: "PREVIEW_UPDATE", ...previewDataRef.current },
        window.location.origin
      );
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, []);

  // Push state changes to an already-loaded preview iframe
  useEffect(() => {
    previewIframeRef.current?.contentWindow?.postMessage(
      { type: "PREVIEW_UPDATE", portfolio: previewPortfolio, customization, machineName: selectedMachineName },
      window.location.origin
    );
  }, [previewPortfolio, customization, selectedMachineName]);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handleAboutChange = (e) => {
    const { name, value } = e.target;
    // Templates render `summary`; it must follow the one text field shown here
    setAbout((prev) => ({ ...prev, [name]: value, ...(name === "bio" ? { summary: value } : {}) }));
  };

  const getSubdomainSlug = () =>
    normalizeSlug(subdomain) ||
    normalizeSlug((profile.fullName || "").replace(/\s+/g, "-")) ||
    "";

  const subdomainValid = Boolean(normalizeSlug(subdomain));

  const suggestSubdomain = () => {
    if (subdomain.trim()) return;
    const suggestion = normalizeSlug((profile.fullName || "").replace(/\s+/g, "-"));
    if (suggestion) setSubdomain(suggestion);
  };

  const handleSubdomainChange = (value) => {
    const cleaned = value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    setSubdomain(cleaned.slice(0, 63));
    setPublishError("");
    setPublishErrorCode("");
  };

   // ── Helpers ──────────────────────────────────────────────────────────────

  const buildPortfolioPayload = () => {
    const name = profile.fullName?.trim() || profile.professionalTitle?.trim() || "My Portfolio";
    return {
      title: name ? `${name}'s Portfolio` : "My Portfolio",
      slug: getSubdomainSlug(),
      description: about.bio?.substring(0, 500) || "",
      templateId: selectedTemplateId,
      customization: getCustomizationOverrides(
        customization,
        selectedTemplate?.defaultCustomization || ELEGANCE_DEFAULT_CUSTOMIZATION,
        selectedTemplate?.customizationFields || []
      ),
      profile: {
        fullName: profile.fullName,
        professionalTitle: profile.professionalTitle,
        email: profile.email,
        phone: profile.phone,
        location: profile.location,
        profileImageUrl: profile.profileImageUrl,
      },
      about: { bio: about.bio, summary: about.summary },
      skills: skills
        .filter((s) => s.name?.trim())
        .map((s, idx) => ({
          name: s.name.trim(),
          level: s.level || undefined,
          category: s.category?.trim() || undefined,
          icon: s.icon?.trim() || resolveIconFromLabelSync(s.name) || undefined,
          order: s.order ?? idx,
        })),
      experience: experience
        .filter((exp) => exp.title?.trim() && exp.company?.trim())
        .map((exp, idx) => ({
          role: exp.title.trim(),
          company: exp.company.trim(),
          logo: exp.logo?.trim() || undefined,
          location: exp.location?.trim() || undefined,
          type: exp.type?.trim() || undefined,
          startDate: exp.startDate?.trim() || undefined,
          endDate: exp.currentlyWorking ? undefined : exp.endDate?.trim() || undefined,
          currentlyWorking: Boolean(exp.currentlyWorking),
          description: exp.description?.trim() || undefined,
          achievements: (exp.achievements || []).map((a) => String(a).trim()).filter(Boolean),
          order: exp.order ?? idx,
        })),
      education: education
        .filter((ed) => ed.school?.trim())
        .map((ed, idx) => ({
          institution: ed.school.trim(),
          school: ed.school.trim(),
          logo: ed.logo?.trim() || undefined,
          degree: ed.degree?.trim() || undefined,
          field: ed.field?.trim() || undefined,
          location: ed.location?.trim() || undefined,
          startDate: ed.startDate?.trim() || undefined,
          endDate: ed.endDate?.trim() || undefined,
          grade: ed.grade?.trim() || undefined,
          description: ed.details?.trim() || undefined,
          details: ed.details?.trim() || undefined,
          order: ed.order ?? idx,
        })),
      socialLinks: {
        ...Object.fromEntries(
          SOCIAL_KEYS.map(({ key }) => [key, socialLinks[key] || ""])
        ),
        customLinks: (socialLinks.customLinks || [])
          .filter((l) => l.label?.trim() && l.url?.trim())
          .map((l) => ({
            label: l.label.trim(),
            url: l.url.trim(),
            icon: l.icon?.trim() || resolveIconFromLabelSync(l.label) || undefined,
            iconManual: Boolean(l.iconManual ?? l.icon),
          })),
      },
    };
  };

  const saveAndPublish = async (portfolioData) => {
    setPublishLoading(true);
    setPublishError("");
    setPublishErrorCode("");
    try {
      const res = await fetch("/api/portfolios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(portfolioData),
      });
      const data = await res.json();
      if (!res.ok) {
        setPublishError(data.error || "Failed to publish portfolio.");
        setPublishErrorCode(data.code || "");
        setPublishLoading(false);
        if (data.code === "TRIAL_EXPIRED" || res.status === 402) {
          window.setTimeout(() => router.push("/dashboard/pricing"), 1200);
        }
        return;
      }
      localStorage.removeItem(PENDING_KEY);
      sessionStorage.removeItem(BUILDER_DATA_KEY);
      setPublishedPortfolio(data.portfolio);
      setPublishLoading(false);
      setTimeout(() => router.push("/dashboard"), 1800);
    } catch {
      setPublishError("Something went wrong. Please try again.");
      setPublishErrorCode("");
      setPublishLoading(false);
    }
  };

  // ── Publish button handler ────────────────────────────────────────────────

  const handlePublishClick = () => {
    setPublishError("");
    setPublishErrorCode("");
    suggestSubdomain();
    setShowPublishModal(true);
  };

  const requireValidSubdomain = () => {
    const slug = normalizeSlug(subdomain);
    if (!slug) {
      setPublishError("Choose your subdomain first. Letters, numbers, and hyphens only.");
      setPublishErrorCode("INVALID_SLUG");
      return null;
    }
    return slug;
  };

  // ── Auto-publish on return from Google OAuth ──────────────────────────────

  useEffect(() => {
    const isPending = searchParams.get("pending") === "1";
    if (!isPending || sessionStatus !== "authenticated" || autoPubTriggered.current) return;
    const raw = localStorage.getItem(PENDING_KEY);
    if (!raw) return;
    autoPubTriggered.current = true;
    try {
      const payload = JSON.parse(raw);
      setShowPublishModal(true);
      setPublishLoading(true);
      saveAndPublish(payload);
    } catch {
      localStorage.removeItem(PENDING_KEY);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, sessionStatus]);

  // ── Publish while already logged in (modal confirm) ───────────────────────

  const handleConfirmPublish = () => {
    if (!requireValidSubdomain()) return;
    saveAndPublish(buildPortfolioPayload());
  };

  const showFreshStartBanner =
    searchParams.get("deleted") === "1" || searchParams.get("welcome") === "1";

  return (
    <div className="aw-landing mk-shell builder-mk flex flex-col h-screen overflow-hidden font-sans selection:bg-blue-200/50 dark:selection:bg-blue-800/40" data-theme={theme}>
      <BuilderAtmosphere />
      <div className="builder-mk-ui flex flex-col h-full min-h-0">
      {showFreshStartBanner && (
        <div className="shrink-0 px-4 py-2.5 bg-[var(--color-signal,#2563eb)] text-white text-[13px] font-medium text-center">
          {searchParams.get("deleted") === "1"
            ? "Your portfolio was deleted. Create a new one below — pick a subdomain and publish when you're ready."
            : "No portfolio yet — create one below and publish when you're ready. You get 7 days free."}
        </div>
      )}
      {/* Top Header */}
      <header className="h-16 shrink-0 flex items-center justify-between px-4 sm:px-6 border-b bp-chrome">
        <div className="flex items-center gap-4 sm:gap-6">
          <button
            type="button"
            onClick={() => router.push("/")}
            className="flex items-center gap-2 text-sm font-medium text-muted hover:text-ink transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Back</span>
          </button>
          <div className="hidden sm:block h-4 w-px bg-black/10 dark:bg-white/15" />
          <div className="flex items-center gap-2 font-display font-semibold tracking-tight text-lg">
            <LayoutTemplate className="h-5 w-5 text-[var(--color-signal,#2563eb)]" />
            <span className="hidden sm:inline">Portfolio Builder</span>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden sm:flex items-center rounded-xl p-1 border bp-chrome">
            {[
              { id: "desktop", icon: Monitor },
              { id: "tablet", icon: Tablet },
              { id: "mobile", icon: Smartphone },
            ].map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDevice(d.id)}
                className={`p-1.5 rounded-lg transition-all duration-200 ${device === d.id ? "bp-nav-btn is-active" : "text-muted hover:text-ink"}`}
              >
                <d.icon className="w-4 h-4" />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setPreviewVisible((v) => !v)}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-muted hover:text-ink bp-chrome border transition-colors text-sm font-medium"
            title={previewVisible ? "Hide preview" : "Show preview"}
          >
            {previewVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span className="hidden lg:inline">{previewVisible ? "Hide" : "Preview"}</span>
            <span className="lg:hidden">{previewVisible ? "Edit" : "Preview"}</span>
          </button>
          <div className="hidden md:flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-300 px-3 py-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Auto-saving
          </div>
          <BuilderThemeToggle />
          <button type="button" className="bp-cta" onClick={handlePublishClick}>
            Publish <Rocket className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Template chooser banner (when coming from AI) */}
      {showTemplateChooser && (
        <div className="shrink-0 px-6 py-4 bp-chrome border-b flex items-center justify-between gap-4 flex-wrap z-10 relative">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[var(--color-signal,#2563eb)]/15 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-[var(--color-signal,#2563eb)]" />
            </div>
            <p className="text-sm font-medium">
              AI generated your portfolio. Choose a template to get started:
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {(templates.length ? templates.slice(0, 4) : [{ machineName: "elegance", name: "Elegance" }]).map((t) => (
              <button
                key={t.machineName}
                type="button"
                onClick={() => {
                  selectTemplate(t);
                  setShowTemplateChooser(false);
                }}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 border ${
                  selectedMachineName === (normalizeMachineName(t.machineName) || "elegance")
                    ? "bp-nav-btn is-active"
                    : "bp-chrome text-muted hover:text-ink"
                }`}
              >
                {t.name}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setShowTemplateChooser(false)}
              className="text-sm text-muted hover:text-ink transition-colors ml-2 font-medium"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* Mobile/Tablet Section Navigation */}
        {!previewVisible && (
          <div className="lg:hidden shrink-0 border-b bp-chrome overflow-x-auto hide-scrollbar">
            <div className="flex p-2 gap-2">
              {EDIT_SECTIONS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSelectedSection(s.id)}
                  className={`bp-nav-btn flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                    selectedSection === s.id ? "is-active" : "text-muted hover:text-ink"
                  }`}
                >
                  <s.icon className="w-4 h-4" />
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Left Sidebar (Desktop) */}
        <aside className="hidden lg:flex w-64 shrink-0 border-r bp-chrome flex-col overflow-y-auto">
          <div className="p-6">
            <h2 className="text-xs font-bold uppercase tracking-widest text-muted mb-4">
              Edit Sections
            </h2>
            <nav className="space-y-1">
              {EDIT_SECTIONS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedSection(s.id)}
                  className={`bp-nav-btn w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                    selectedSection === s.id ? "is-active" : "text-muted hover:text-ink"
                  }`}
                >
                  <s.icon className="w-4 h-4 shrink-0" />
                  {s.label}
                </button>
              ))}
            </nav>
          </div>
        </aside>

        {/* Center - Content editing */}
        <main className={`flex-1 min-w-0 lg:max-w-xl overflow-y-auto lg:border-r border-black/5 dark:border-white/10 ${previewVisible ? "hidden lg:block" : "block"}`}>
          <div className="mx-auto p-6 md:p-8">
            {selectedSection === "profile" && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <h1 className="font-display text-3xl font-semibold text-stone-900 dark:text-stone-50 mb-2">Profile</h1>
                <p className="text-base text-stone-500 dark:text-stone-400 mb-10 font-light">Manage your personal information and contact details.</p>
                
                <div className="flex flex-col sm:flex-row gap-8 items-start mb-10 bp-panel p-6">
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-32 h-32 rounded-3xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-700 dark:text-indigo-400 text-4xl font-display font-semibold overflow-hidden border border-indigo-200/60 dark:border-indigo-800 shadow-sm transition-colors">
                      {profile.profileImageUrl ? (
                        <img
                          src={profile.profileImageUrl}
                          alt="Profile"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        (profile.fullName || "T").charAt(0).toUpperCase()
                      )}
                    </div>
                    <div className="text-center">
                      <Button variant="outline" size="sm" className="rounded-full bg-white dark:bg-stone-800 border-stone-200 dark:border-stone-700 shadow-sm hover:bg-stone-50 dark:hover:bg-stone-700 mb-2">
                        Upload Photo
                      </Button>
                      <p className="text-[11px] text-stone-400 dark:text-stone-500 uppercase tracking-wider font-medium">JPG, PNG · Max 2MB</p>
                    </div>
                  </div>
                  
                  <div className="flex-1 w-full space-y-5">
                    <div>
                      <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-2">
                        Full Name
                      </label>
                      <input
                        name="fullName"
                        value={profile.fullName}
                        onChange={handleProfileChange}
                        className="bp-input"
                        placeholder="e.g. Jane Doe"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-2">
                        Professional Title
                      </label>
                      <input
                        name="professionalTitle"
                        value={profile.professionalTitle}
                        onChange={handleProfileChange}
                        className="bp-input"
                        placeholder="e.g. Senior Product Designer"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-5 bp-panel p-6">
                  <h3 className="text-lg font-semibold text-stone-900 dark:text-stone-100 mb-4">Contact Information</h3>
                  <div className="grid md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-2">
                        Email Address
                      </label>
                      <input
                        name="email"
                        type="email"
                        value={profile.email}
                        onChange={handleProfileChange}
                        className="bp-input"
                        placeholder="hello@example.com"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-2">
                        Phone Number <span className="text-zinc-400 dark:text-stone-500 font-normal">(Optional)</span>
                      </label>
                      <input
                        name="phone"
                        type="tel"
                        value={profile.phone}
                        onChange={handleProfileChange}
                        className="bp-input"
                        placeholder="+1 (555) 000-0000"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-2">
                        Location
                      </label>
                      <input
                        name="location"
                        value={profile.location}
                        onChange={handleProfileChange}
                        className="bp-input"
                        placeholder="e.g. San Francisco, CA"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-6 bp-panel p-6">
                  <h3 className="text-lg font-semibold text-stone-900 dark:text-stone-100 mb-2">Portfolio URL</h3>
                  <p className="text-sm text-stone-500 dark:text-stone-400 mb-4">Choose the subdomain for your portfolio. Only letters, numbers, and hyphens.</p>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={subdomain}
                      onChange={(e) => handleSubdomainChange(e.target.value)}
                      className="bp-input flex-1 font-mono text-sm"
                      placeholder="e.g. jane-doe"
                      autoComplete="off"
                      spellCheck={false}
                    />
                    <span className="text-stone-400 dark:text-stone-500 shrink-0">.{APP_CONFIG.brandDomain}</span>
                  </div>
                  {subdomainValid ? (
                    <p className="mt-2 text-xs text-stone-500 dark:text-stone-400 transition-colors">
                      Preview:{" "}
                      <span className="font-mono text-stone-700 dark:text-stone-300">
                        {normalizeSlug(subdomain)}.{APP_CONFIG.brandDomain}
                      </span>
                    </p>
                  ) : subdomain ? (
                    <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                      Use letters, numbers, and hyphens. Reserved names aren&apos;t allowed.
                    </p>
                  ) : null}
                </div>
              </div>
            )}

            {selectedSection === "about" && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <h1 className="font-display text-3xl font-semibold text-stone-900 dark:text-stone-50 mb-2">About / Bio</h1>
                <p className="text-base text-stone-500 dark:text-stone-400 mb-10 font-light">Tell visitors about yourself and what you do.</p>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-2">
                      Summary
                    </label>
                    <textarea
                      name="bio"
                      value={about.bio}
                      onChange={handleAboutChange}
                      rows={8}
                      className="bp-input"
                      placeholder="Write a brief intro about your background, skills, and goals..."
                    />
                  </div>
                </div>
              </div>
            )}

            {selectedSection === "theme" && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <h1 className="font-display text-3xl font-semibold text-stone-900 dark:text-stone-50 mb-2">Theme & Design</h1>
                <p className="text-base text-stone-500 dark:text-stone-400 mb-10 font-light">Choose a template and customize colors.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                  {(templates.length ? templates : [{ machineName: "elegance", name: "Elegance", description: "Cream and indigo design.", image: "/templates/covers/elegance.jpg" }]).map((t) => (
                    <button
                      key={t.machineName}
                      type="button"
                      onClick={() => {
                        selectTemplate(t);
                      }}
                      className={`group relative rounded-[2rem] p-2 overflow-hidden text-left transition-all duration-300 ${
                        selectedMachineName === (normalizeMachineName(t.machineName) || "elegance")
                          ? "bg-indigo-50 dark:bg-indigo-900/20 border-2 border-indigo-500 shadow-xl shadow-indigo-200/30 dark:shadow-indigo-950/50"
                          : "bg-white dark:bg-stone-900 border-2 border-stone-200 dark:border-stone-800 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-stone-50 dark:hover:bg-stone-800"
                      }`}
                    >
                      <div className="aspect-[4/3] bg-stone-200 dark:bg-stone-800 rounded-[1.5rem] overflow-hidden mb-4 relative">
                        <img
                          src={t.image || "/templates/covers/elegance.jpg"}
                          alt={t.name}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                        />
                        {selectedMachineName === (normalizeMachineName(t.machineName) || "elegance") && (
                          <div className="absolute top-4 right-4 bg-indigo-600 text-white p-1.5 rounded-full shadow-lg">
                            <Rocket className="w-4 h-4" />
                          </div>
                        )}
                      </div>
                      <div className="px-4 pb-3">
                        <p className="text-lg font-semibold tracking-tight text-stone-900 dark:text-stone-50">{t.name}</p>
                        <p className="text-sm text-stone-500 dark:text-stone-400 mt-1 line-clamp-1">{t.description || ""}</p>
                      </div>
                    </button>
                  ))}
                </div>
                <div className="bp-panel p-6">
                  <TemplateCustomizationFields
                    fields={selectedTemplate?.customizationFields || []}
                    values={customization}
                    onChange={(key, value) =>
                      setCustomization((prev) => ({ ...prev, [key]: value }))
                    }
                    title="Template Customization"
                    description="Every field defined by the template is editable here and saved with your portfolio."
                    inputClassName="bp-input"
                  />
                </div>
              </div>
            )}

            {selectedSection === "skills" && (
              <BuilderSkillsEditor skills={skills} onChange={setSkills} />
            )}

            {selectedSection === "experience" && (
              <BuilderExperienceEditor experience={experience} onChange={setExperience} />
            )}

            {selectedSection === "education" && (
              <BuilderEducationEditor education={education} onChange={setEducation} />
            )}

            {selectedSection === "contact" && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
                <h1 className="font-display text-2xl font-semibold mb-2">Contact & Links</h1>
                <p className="text-sm text-muted mb-6">Add your social profiles and custom links.</p>

                <div className="bp-panel p-5 mb-4">
                  <h3 className="text-sm font-semibold mb-4">Social Profiles</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {SOCIAL_KEYS.map(({ key, label, icon: SocialIcon, placeholder }) => (
                      <div key={key} className="bp-field">
                        <label className="flex items-center gap-1.5">
                          <SocialIcon className="w-3.5 h-3.5" />
                          {label}
                        </label>
                        <div className="relative">
                          <SocialIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none z-[1]" />
                          <input
                            type="url"
                            value={socialLinks[key] || ""}
                            onChange={(e) => setSocialLinks((prev) => ({ ...prev, [key]: e.target.value }))}
                            placeholder={placeholder}
                            className="!pl-9"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bp-panel p-5">
                  <h3 className="text-sm font-semibold mb-3">Custom Links</h3>
                  <div className="space-y-3 mb-3">
                    {(socialLinks.customLinks || []).map((link, i) => (
                      <div
                        key={i}
                        className="flex flex-col sm:flex-row items-start gap-3 p-3 rounded-xl border border-black/5 dark:border-white/10"
                      >
                        <AutoIconField
                          label="Icon"
                          preset="links"
                          value={link.icon || ""}
                          iconManual={link.iconManual ?? Boolean(link.icon)}
                          suggestFrom={link.label || ""}
                          onChange={({ icon, iconManual }) =>
                            setSocialLinks((prev) => ({
                              ...prev,
                              customLinks: prev.customLinks.map((l, j) =>
                                j === i ? { ...l, icon, iconManual } : l
                              ),
                            }))
                          }
                          hint=""
                        />
                        <div className="flex-1 w-full grid grid-cols-1 gap-2 min-w-0">
                          <input
                            type="text"
                            value={link.label || ""}
                            onChange={(e) =>
                              setSocialLinks((prev) => ({
                                ...prev,
                                customLinks: prev.customLinks.map((l, j) =>
                                  j === i ? { ...l, label: e.target.value } : l
                                ),
                              }))
                            }
                            placeholder="Label"
                            className="bp-input"
                          />
                          <input
                            type="url"
                            value={link.url || ""}
                            onChange={(e) =>
                              setSocialLinks((prev) => ({
                                ...prev,
                                customLinks: prev.customLinks.map((l, j) =>
                                  j === i ? { ...l, url: e.target.value } : l
                                ),
                              }))
                            }
                            placeholder="https://…"
                            className="bp-input"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setSocialLinks((prev) => ({
                              ...prev,
                              customLinks: prev.customLinks.filter((_, j) => j !== i),
                            }))
                          }
                          className="p-2 text-muted hover:text-rose-500 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-col sm:flex-row items-start gap-3 p-3 rounded-xl border border-dashed border-black/10 dark:border-white/15">
                    <AutoIconField
                      label="Icon"
                      preset="links"
                      value={draftCustomLink.icon || ""}
                      iconManual={draftCustomLink.iconManual}
                      suggestFrom={draftCustomLink.label || ""}
                      onChange={({ icon, iconManual }) =>
                        setDraftCustomLink((p) => ({ ...p, icon, iconManual }))
                      }
                      hint=""
                    />
                    <div className="flex-1 w-full grid grid-cols-1 gap-2 min-w-0">
                      <input
                        type="text"
                        value={draftCustomLink.label}
                        onChange={(e) =>
                          setDraftCustomLink((p) => ({ ...p, label: e.target.value }))
                        }
                        placeholder="Label (e.g. My Blog)"
                        className="bp-input"
                      />
                      <input
                        type="url"
                        value={draftCustomLink.url}
                        onChange={(e) =>
                          setDraftCustomLink((p) => ({ ...p, url: e.target.value }))
                        }
                        placeholder="https://…"
                        className="bp-input"
                      />
                    </div>
                    <button
                      type="button"
                      className="bp-add bp-add--inline"
                      onClick={() => {
                        if (!draftCustomLink.label.trim() || !draftCustomLink.url.trim()) return;
                        setSocialLinks((prev) => ({
                          ...prev,
                          customLinks: [
                            ...(prev.customLinks || []),
                            {
                              label: draftCustomLink.label.trim(),
                              url: draftCustomLink.url.trim(),
                              icon:
                                draftCustomLink.icon?.trim() ||
                                resolveIconFromLabelSync(draftCustomLink.label) ||
                                "",
                              iconManual: Boolean(draftCustomLink.iconManual),
                            },
                          ],
                        }));
                        setDraftCustomLink({ label: "", url: "", icon: "", iconManual: false });
                      }}
                    >
                      <Plus className="w-4 h-4" />
                      Add
                    </button>
                  </div>
                </div>
              </div>
            )}

          </div>
        </main>

        {/* Right - Live Preview (device mockups matching edit page style) */}
        {previewVisible && (
          <aside className="flex-1 flex flex-col overflow-hidden lg:border-l border-black/5 dark:border-white/10">
            {/* Scaled preview canvas */}
            <div
              ref={containerRef}
              className="flex-1 min-w-0 min-h-0 bp-preview-canvas overflow-hidden flex items-center justify-center"
            >
              <div
                style={{
                  transform: `scale(${scale})`,
                  transformOrigin: "center center",
                }}
                className="flex items-center justify-center shrink-0 transition-transform duration-200 ease-out"
              >
                {device === "desktop" && (
                  <div className="w-[1280px] h-[800px] shrink-0 flex flex-col rounded-xl overflow-hidden border border-slate-300/80 dark:border-slate-700 bg-white shadow-2xl shadow-black/20">
                    <div className="flex items-center gap-3 px-4 py-2.5 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 shrink-0">
                      <div className="flex gap-1.5">
                        <span className="w-3 h-3 rounded-full bg-red-400/90" />
                        <span className="w-3 h-3 rounded-full bg-amber-400/90" />
                        <span className="w-3 h-3 rounded-full bg-emerald-400/90" />
                      </div>
                      <div className="flex-1 flex items-center justify-center px-4 py-1.5 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-400 dark:text-slate-500 font-mono truncate max-w-sm mx-auto">
                        https://{getSubdomainSlug()}.{APP_CONFIG.brandDomain}
                      </div>
                    </div>
                    <iframe
                      ref={previewIframeRef}
                      src="/preview"
                      className="flex-1 w-full min-h-0 border-0 bg-white"
                      title="portfolio-preview"
                    />
                  </div>
                )}

                {device === "tablet" && (
                  <div className="shrink-0">
                    <IPadMockup screenWidth={820} screenType="modern" frameColor="#1c1c1e">
                      <iframe
                        ref={previewIframeRef}
                        src="/preview"
                        className="w-full h-full border-0"
                        title="portfolio-preview"
                      />
                    </IPadMockup>
                  </div>
                )}

                {device === "mobile" && (
                  <div className="shrink-0">
                    <IPhoneMockup screenWidth={390}>
                      <iframe
                        ref={previewIframeRef}
                        src="/preview"
                        className="w-full h-full border-0"
                        title="portfolio-preview"
                      />
                    </IPhoneMockup>
                  </div>
                )}
              </div>
            </div>

            {/* Template strip at bottom */}
            <div className="shrink-0 bp-chrome border-t px-4 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 dark:text-stone-500 mb-2">Templates</p>
              <div className="flex gap-2 overflow-x-auto pb-1 hide-scrollbar">
                {(templates.length ? templates : [{ machineName: "elegance", name: "Elegance", image: "/templates/covers/elegance.jpg" }]).map((t) => (
                  <button
                    key={t.machineName}
                    type="button"
                    onClick={() => selectTemplate(t)}
                    className={`shrink-0 w-20 rounded-xl overflow-hidden border-2 transition-all ${
                      selectedMachineName === (normalizeMachineName(t.machineName) || "elegance")
                        ? "border-indigo-500 ring-2 ring-indigo-200 dark:ring-indigo-900"
                        : "border-stone-200 dark:border-stone-700 hover:border-stone-300 dark:hover:border-stone-600"
                    }`}
                  >
                    <div className="aspect-[4/3] bg-stone-100 dark:bg-stone-800">
                      <img src={t.image || "/templates/covers/elegance.jpg"} alt={t.name} loading="lazy" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                    <p className="text-[10px] font-medium text-stone-600 dark:text-stone-400 truncate px-1 py-0.5 bg-white dark:bg-stone-900">{t.name}</p>
                  </button>
                ))}
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* Publish Modal */}
      {showPublishModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-5 bg-stone-900/70 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => !publishLoading && !publishedPortfolio && setShowPublishModal(false)}
        >
          <div
            className={`bg-white dark:bg-stone-950 w-full rounded-t-3xl sm:rounded-3xl shadow-[0_24px_70px_-20px_rgba(0,0,0,0.4)] ring-1 ring-stone-900/5 dark:ring-white/5 animate-in slide-in-from-bottom-4 sm:zoom-in-95 duration-300 max-h-[94vh] overflow-hidden ${
              publishedPortfolio || publishLoading ? "sm:max-w-md" : "sm:max-w-3xl lg:max-w-4xl"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* ── Success state ── */}
            {publishedPortfolio ? (
              <div className="px-8 pt-10 pb-9 text-center relative overflow-hidden overflow-y-auto max-h-[94vh]">
                <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-emerald-100/60 dark:from-emerald-500/10 to-transparent pointer-events-none" />
                <div className="relative">
                  <div className="relative inline-flex items-center justify-center mb-5">
                    <div className="absolute inset-0 bg-emerald-500/20 rounded-full blur-2xl scale-150 animate-pulse" />
                    <div className="relative w-20 h-20 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/30 rotate-3">
                      <CheckCircle2 className="w-10 h-10 text-white" strokeWidth={2.5} />
                    </div>
                  </div>
                  <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-50 mb-1.5 tracking-tight">
                    You&apos;re live!
                  </h2>
                  <p className="text-stone-500 dark:text-stone-400 mb-6 text-sm">
                    Your portfolio is now published and shareable.
                  </p>
                  <div className="flex items-center gap-2.5 bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl px-4 py-3 mb-6">
                    <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-white dark:bg-stone-800 shadow-sm">
                      <Globe className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <span className="flex-1 font-mono text-sm text-stone-700 dark:text-stone-300 truncate text-left">{publishedPortfolio.url}</span>
                  </div>
                  <div className="flex items-center justify-center gap-2 text-xs font-medium text-stone-400 dark:text-stone-500">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Redirecting to dashboard…
                  </div>
                </div>
              </div>

            /* ── Publishing state ── */
            ) : publishLoading ? (
              <div className="px-8 py-12 text-center overflow-y-auto max-h-[94vh]">
                <div className="relative inline-flex items-center justify-center mb-6">
                  <div className="absolute inset-0 bg-indigo-500/20 rounded-full blur-2xl scale-150 animate-pulse" />
                  <div className="relative w-20 h-20 bg-gradient-to-br from-indigo-400 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
                    <Rocket className="w-10 h-10 text-white animate-bounce" strokeWidth={2} />
                  </div>
                </div>
                <h2 className="text-xl font-bold text-stone-900 dark:text-stone-50 mb-2 tracking-tight">
                  Publishing your portfolio
                </h2>
                <p className="text-sm text-stone-500 dark:text-stone-400 mb-6">
                  Setting up your subdomain and going live…
                </p>
                <div className="flex justify-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" style={{ animationDelay: "0ms" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" style={{ animationDelay: "150ms" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" style={{ animationDelay: "300ms" }} />
                </div>
              </div>

            /* ── Claim subdomain + create account (wide two-column) ── */
            ) : (
              <div className="grid md:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] max-h-[94vh]">
                {/* Left visual panel */}
                <aside className="relative hidden md:flex flex-col justify-between overflow-hidden bg-[#eef1f8] dark:bg-[#12141c] border-r border-stone-200/80 dark:border-white/10 p-7 lg:p-8">
                  <div className="absolute inset-0 pointer-events-none">
                    <img
                      src="/builder/publish-modal-side.png"
                      alt=""
                      className="absolute inset-0 w-full h-full object-cover opacity-90 dark:opacity-40"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#eef1f8] via-[#eef1f8]/55 to-transparent dark:from-[#12141c] dark:via-[#12141c]/70 dark:to-[#12141c]/20" />
                  </div>

                  <div className="relative z-[1]">
                    <div className="inline-flex items-center gap-2 rounded-full bg-white/80 dark:bg-white/10 backdrop-blur px-3 py-1 text-[11px] font-semibold text-stone-700 dark:text-stone-200 border border-white/70 dark:border-white/10">
                      <Rocket className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-300" />
                      Go live in minutes
                    </div>
                    <h2 className="mt-5 text-[1.55rem] lg:text-[1.75rem] font-bold tracking-tight text-stone-900 dark:text-white leading-snug">
                      Your portfolio,<br />on your URL.
                    </h2>
                    <p className="mt-2.5 text-[13px] text-stone-600 dark:text-stone-300 leading-relaxed max-w-[26ch]">
                      Pick a subdomain, create an account, and publish — editable anytime from the dashboard.
                    </p>
                  </div>

                  <div className="relative z-[1] mt-8 rounded-2xl bg-white/85 dark:bg-black/35 backdrop-blur-md border border-white/80 dark:border-white/10 shadow-lg shadow-stone-900/5 p-4">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-400 mb-1.5">
                      Preview address
                    </p>
                    <p className="font-mono text-[13px] font-semibold text-indigo-600 dark:text-indigo-300 truncate">
                      {subdomainValid
                        ? `${normalizeSlug(subdomain)}.${APP_CONFIG.brandDomain}`
                        : `your-name.${APP_CONFIG.brandDomain}`}
                    </p>
                    <ul className="mt-3 space-y-1.5 text-[12px] text-stone-600 dark:text-stone-300">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        Free 7-day trial included
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        Change the look anytime
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        Google signup in one click
                      </li>
                    </ul>
                  </div>
                </aside>

                {/* Right form panel */}
                <div className="relative flex flex-col min-h-0 overflow-y-auto">
                  {/* Mobile visual strip */}
                  <div className="md:hidden relative h-28 overflow-hidden bg-[#eef1f8] dark:bg-[#12141c]">
                    <img
                      src="/builder/publish-modal-side.png"
                      alt=""
                      className="absolute inset-0 w-full h-full object-cover object-center opacity-90 dark:opacity-45"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-white via-white/40 to-transparent dark:from-stone-950 dark:via-stone-950/50 dark:to-transparent" />
                    <div className="absolute bottom-3 left-5 right-12 z-[1]">
                      <p className="text-[11px] font-semibold text-stone-600 dark:text-stone-300">
                        Your portfolio, on your URL
                      </p>
                      <p className="font-mono text-[12px] font-semibold text-indigo-600 dark:text-indigo-300 truncate">
                        {subdomainValid
                          ? `${normalizeSlug(subdomain)}.${APP_CONFIG.brandDomain}`
                          : `your-name.${APP_CONFIG.brandDomain}`}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowPublishModal(false)}
                    className="absolute top-3 right-3 p-2 rounded-xl text-stone-400 hover:bg-white/80 dark:hover:bg-stone-800 hover:text-stone-700 dark:hover:text-stone-200 transition-colors z-10 bg-white/50 dark:bg-stone-950/40 backdrop-blur-sm md:bg-transparent md:backdrop-blur-none"
                    aria-label="Close"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <div className="px-5 sm:px-7 pt-4 md:pt-6 pb-5 space-y-3">
                    <div className="pr-8">
                      <h2 className="text-lg font-bold text-stone-900 dark:text-stone-50 tracking-tight">
                        {session ? "Ready to publish" : "Claim your URL"}
                      </h2>
                      <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                        {session
                          ? "Confirm your subdomain, then go live."
                          : "Choose a subdomain, then create an account."}
                      </p>
                    </div>

                    {session && (
                      <div className="flex items-center gap-3 bg-stone-50/70 dark:bg-stone-900/60 border border-stone-200/70 dark:border-stone-800/60 rounded-2xl px-3.5 py-2.5">
                        {session.user.image ? (
                          <img
                            src={session.user.image}
                            alt=""
                            className="w-9 h-9 rounded-full ring-2 ring-white dark:ring-stone-950 shadow-sm shrink-0"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-sm font-bold shrink-0">
                            {session.user.name?.[0]?.toUpperCase() ?? "U"}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-stone-900 dark:text-stone-50 truncate">{session.user.name}</p>
                          <p className="text-xs text-stone-500 dark:text-stone-400 truncate">{session.user.email}</p>
                        </div>
                        <div className="shrink-0 flex items-center gap-1 px-2 py-0.5 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-full text-[10px] font-semibold uppercase tracking-wide">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Signed in
                        </div>
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="publish-subdomain"
                        className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 dark:text-stone-500 mb-1.5 px-0.5 block"
                      >
                        Your portfolio URL
                      </label>
                      <div
                        className={`flex items-stretch border rounded-xl overflow-hidden bg-white dark:bg-stone-900 transition-colors ${
                          publishErrorCode === "INVALID_SLUG" || publishErrorCode === "SLUG_TAKEN"
                            ? "border-red-300 dark:border-red-800"
                            : "border-stone-200 dark:border-stone-800 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20"
                        }`}
                      >
                        <div className="hidden sm:flex items-center px-2.5 bg-stone-50 dark:bg-stone-900/80 border-r border-stone-200 dark:border-stone-800 text-[11px] font-mono text-stone-400 shrink-0">
                          https://
                        </div>
                        <input
                          id="publish-subdomain"
                          type="text"
                          value={subdomain}
                          onChange={(e) => handleSubdomainChange(e.target.value)}
                          placeholder="your-name"
                          autoComplete="off"
                          spellCheck={false}
                          autoFocus
                          className="flex-1 min-w-0 px-2.5 py-2.5 font-mono text-sm font-semibold text-indigo-600 dark:text-indigo-400 bg-transparent outline-none placeholder:text-stone-300 dark:placeholder:text-stone-600"
                        />
                        <div className="flex items-center px-2.5 bg-stone-50 dark:bg-stone-900/80 border-l border-stone-200 dark:border-stone-800 text-[11px] font-mono text-stone-500 dark:text-stone-400 shrink-0">
                          .{APP_CONFIG.brandDomain}
                        </div>
                      </div>
                      <p className="mt-1.5 text-[11px] text-stone-400 dark:text-stone-500 px-0.5">
                        {subdomainValid
                          ? `Live at ${normalizeSlug(subdomain)}.${APP_CONFIG.brandDomain}`
                          : "Letters, numbers, and hyphens only."}
                      </p>
                    </div>

                    {publishError && (
                      <div className="flex gap-2.5 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl px-3.5 py-3">
                        <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 mt-0.5 shrink-0" />
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <p className="text-xs font-semibold text-red-900 dark:text-red-300">Couldn&apos;t publish</p>
                          <p className="text-xs text-red-700 dark:text-red-400 leading-relaxed break-words">{publishError}</p>
                          {publishErrorCode === "PORTFOLIO_EXISTS" && (
                            <Link
                              href="/dashboard/portfolio"
                              className="inline-flex text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                            >
                              Open your existing portfolio →
                            </Link>
                          )}
                          {publishErrorCode === "SLUG_TAKEN" && (
                            <p className="text-[11px] text-red-600/80 dark:text-red-400/80">
                              Edit the name above and try again.
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {session ? (
                      <div className="space-y-2 pt-0.5">
                        <button
                          type="button"
                          onClick={handleConfirmPublish}
                          disabled={!subdomainValid}
                          className="group w-full flex items-center justify-center gap-2 bg-gradient-to-br from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 disabled:opacity-50 disabled:cursor-not-allowed text-white py-3 rounded-xl font-semibold text-sm shadow-lg shadow-indigo-500/25 active:scale-[0.99] transition-all"
                        >
                          <Rocket className="w-4 h-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                          Publish now
                        </button>
                        <p className="text-[11px] text-center text-stone-400 dark:text-stone-500">
                          You can update anytime from the dashboard.
                        </p>
                      </div>
                    ) : (
                      <BuilderAuthPanel
                        embedded
                        onClose={() => setShowPublishModal(false)}
                        validateBeforeAuth={() => Boolean(requireValidSubdomain())}
                        buildPendingPayload={buildPortfolioPayload}
                        onSaveAndSignIn={(provider) => {
                          if (!requireValidSubdomain()) return;
                          const payload = buildPortfolioPayload();
                          localStorage.setItem(PENDING_KEY, JSON.stringify(payload));
                          if (provider === "google") {
                            signIn("google", { callbackUrl: "/builder?pending=1" });
                          }
                        }}
                        onCredentialsSignIn={async (email, password) => {
                          if (!requireValidSubdomain()) {
                            throw new Error("Choose a valid subdomain first.");
                          }
                          const payload = buildPortfolioPayload();
                          localStorage.setItem(PENDING_KEY, JSON.stringify(payload));
                          return signIn("credentials", {
                            redirect: true,
                            email,
                            password,
                            callbackUrl: "/builder?pending=1",
                          });
                        }}
                      />
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

export default function BuilderPageSuspense() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--color-paper)] text-[var(--color-muted)]">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      }
    >
      <BuilderPage />
    </Suspense>
  );
}
