'use client';

import { useState, useEffect, useMemo, useRef } from "react";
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
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { LoadingSpinner } from "@/components/ui/Loading";
import { getTemplateComponent } from "@/lib/template-registry";

const PENDING_KEY = "foliocraft_pending_portfolio";

const BUILDER_DATA_KEY = "foliocraft_builder_initial";

const EDIT_SECTIONS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "about", label: "About / Bio", icon: Type },
  { id: "skills", label: "Skills", icon: Code2 },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "theme", label: "Theme & Design", icon: Palette },
];

const defaultProfile = {
  fullName: "",
  professionalTitle: "",
  email: "",
  phone: "",
  location: "",
  profileImageUrl: null,
};

export default function BuilderPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status: sessionStatus } = useSession();
  const autoPubTriggered = useRef(false);

  const [selectedSection, setSelectedSection] = useState("profile");
  const [device, setDevice] = useState("desktop");
  const [previewVisible, setPreviewVisible] = useState(true);

  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setPreviewVisible(false);
    }
  }, []);

  const [templates, setTemplates] = useState([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState("elegance");
  const [selectedMachineName, setSelectedMachineName] = useState("elegance");
  const [customization, setCustomization] = useState({
    primaryColor: "#d97706",
    secondaryColor: "#b45309",
    backgroundColor: "#faf9f6",
    textColor: "#1c1917",
    textMutedColor: "#78716c",
  });
  const [showTemplateChooser, setShowTemplateChooser] = useState(false);

  const [profile, setProfile] = useState(defaultProfile);
  const [about, setAbout] = useState({ bio: "", summary: "" });
  const [skills, setSkills] = useState([{ id: "1", name: "React", level: "Advanced" }, { id: "2", name: "Node.js", level: "Intermediate" }]);
  const [experience, setExperience] = useState([
    { id: "1", title: "Senior Designer", company: "Tech Inc.", period: "2021 – Present", description: "Led product redesign and design system." },
  ]);
  const [education, setEducation] = useState([
    { id: "1", school: "University of California", degree: "B.S. Computer Science", period: "2014 – 2018", details: "Dean's List, CS Club President." },
  ]);
  const [subdomain, setSubdomain] = useState("");

  // Publish state
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [publishLoading, setPublishLoading] = useState(false);
  const [publishError, setPublishError] = useState("");
  const [publishedPortfolio, setPublishedPortfolio] = useState(null);

  const addItem = (setter, template) => {
    setter((prev) => [...prev, { ...template, id: String(Date.now()) }]);
  };
  const removeItem = (setter, id) => {
    setter((prev) => prev.filter((item) => item.id !== id));
  };
  const updateItem = (setter, id, field, value) => {
    setter((prev) => prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  };

  useEffect(() => {
    fetch("/api/templates")
      .then((res) => res.ok && res.json())
      .then((data) => {
        if (data?.templates?.length) setTemplates(data.templates);
      })
      .catch(() => {});
  }, []);

  // Hydrate from landing flow. Defer sessionStorage.removeItem so React Strict Mode's
  // mount → effect → unmount → remount does not wipe the payload before the real mount runs.
  useEffect(() => {
    let removeTimer;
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
        if (Array.isArray(data.skills) && data.skills.length > 0) {
          setSkills(data.skills.map((s) => ({ id: s.id || String(Date.now()) + Math.random(), name: s.name || "", level: s.level || "Intermediate" })));
        }
        if (Array.isArray(data.experience) && data.experience.length > 0) {
          setExperience(data.experience.map((e) => ({
            id: e.id || String(Date.now()) + Math.random(),
            title: e.title || "",
            company: e.company || "",
            period: e.period || "",
            description: e.description || "",
          })));
        }
        if (Array.isArray(data.education) && data.education.length > 0) {
          setEducation(data.education.map((e) => ({
            id: e.id || String(Date.now()) + Math.random(),
            school: e.school || "",
            degree: e.degree || "",
            period: e.period || "",
            details: e.details || "",
          })));
        }
        setShowTemplateChooser(true);
        removeTimer = window.setTimeout(() => {
          try {
            window.sessionStorage.removeItem(BUILDER_DATA_KEY);
          } catch (_) {}
        }, 0);
      }
    } catch (_) {}
    return () => {
      if (removeTimer != null) window.clearTimeout(removeTimer);
    };
  }, []);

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
      skills: skills.map((s) => ({ name: s.name, level: s.level })),
      experience: experience.map((e) => ({
        title: e.title,
        company: e.company,
        period: e.period,
        description: e.description,
      })),
      education: education.map((e) => ({
        school: e.school,
        degree: e.degree,
        period: e.period,
        details: e.details,
      })),
      certifications: [],
      achievements: [],
      testimonials: [],
      socialLinks: {},
    }),
    [profile, about, skills, experience, education]
  );

  const TemplatePreview = getTemplateComponent(selectedMachineName || "elegance") || getTemplateComponent("elegance");

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handleAboutChange = (e) => {
    const { name, value } = e.target;
    setAbout((prev) => ({ ...prev, [name]: value }));
  };

  const getSubdomainSlug = () => {
    const raw = (subdomain || profile.fullName || "portfolio").trim().toLowerCase();
    return raw.replace(/\s+/g, "").replace(/[^a-z0-9-]/g, "") || "portfolio";
  };

   // ── Helpers ──────────────────────────────────────────────────────────────

  const buildPortfolioPayload = () => {
    const name = profile.fullName?.trim() || profile.professionalTitle?.trim() || "My Portfolio";
    return {
      title: name ? `${name}'s Portfolio` : "My Portfolio",
      slug: getSubdomainSlug(),
      description: about.bio?.substring(0, 500) || "",
      templateId: selectedTemplateId,
      customization: { ...customization },
      profile: {
        fullName: profile.fullName,
        professionalTitle: profile.professionalTitle,
        email: profile.email,
        phone: profile.phone,
        location: profile.location,
        profileImageUrl: profile.profileImageUrl,
      },
      about: { bio: about.bio, summary: about.summary },
      skills: skills.map((s) => ({ name: s.name, level: s.level })),
      experience: experience.map((exp) => ({
        title: exp.title,
        company: exp.company,
        period: exp.period,
        description: exp.description,
      })),
      education: education.map((ed) => ({
        school: ed.school,
        degree: ed.degree,
        period: ed.period,
        details: ed.details,
      })),
    };
  };

  const saveAndPublish = async (portfolioData) => {
    setPublishLoading(true);
    setPublishError("");
    try {
      const res = await fetch("/api/portfolios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(portfolioData),
      });
      const data = await res.json();
      if (!res.ok) {
        setPublishError(data.error || "Failed to publish portfolio.");
        setPublishLoading(false);
        return;
      }
      localStorage.removeItem(PENDING_KEY);
      setPublishedPortfolio(data.portfolio);
      setPublishLoading(false);
      setTimeout(() => router.push("/dashboard"), 1800);
    } catch {
      setPublishError("Something went wrong. Please try again.");
      setPublishLoading(false);
    }
  };

  // ── Publish button handler ────────────────────────────────────────────────

  const handlePublishClick = () => {
    if (session) {
      // Already signed in — show modal and publish immediately
      setShowPublishModal(true);
      setPublishError("");
      return;
    }
    // Not signed in — save payload, redirect to Google OAuth, come back with ?pending=1
    const payload = buildPortfolioPayload();
    localStorage.setItem(PENDING_KEY, JSON.stringify(payload));
    signIn("google", { callbackUrl: "/builder?pending=1" });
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
    const payload = buildPortfolioPayload();
    saveAndPublish(payload);
  };

  return (
    <div className="flex flex-col h-screen bg-[#fafaf9] dark:bg-stone-950 text-stone-900 dark:text-stone-50 overflow-hidden font-sans selection:bg-indigo-200 transition-colors">
      {/* Top Header */}
      <header className="h-16 shrink-0 flex items-center justify-between px-6 border-b border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 transition-colors">
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => router.push("/")}
            className="flex items-center gap-2 text-sm font-medium text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-50 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Back</span>
          </button>
          <div className="h-4 w-px bg-stone-200 dark:bg-stone-800"></div>
          <div className="flex items-center gap-2 font-display font-semibold tracking-tight text-lg">
            <LayoutTemplate className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <span>Portfolio Builder</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center bg-stone-100 dark:bg-stone-800 rounded-lg p-1 border border-stone-200 dark:border-stone-700 transition-colors">
            {[
              { id: "desktop", icon: Monitor },
              { id: "tablet", icon: Tablet },
              { id: "mobile", icon: Smartphone },
            ].map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDevice(d.id)}
                className={`p-1.5 rounded-md transition-all duration-200 ${device === d.id ? "bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-50 shadow-sm border border-stone-200 dark:border-stone-600" : "text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-200/60 dark:hover:bg-stone-600/60"}`}
              >
                <d.icon className="w-4 h-4" />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setPreviewVisible((v) => !v)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-stone-500 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 hover:text-stone-900 dark:hover:text-stone-50 transition-colors text-sm font-medium"
            title={previewVisible ? "Hide preview" : "Show preview"}
          >
            {previewVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span className="hidden lg:inline">{previewVisible ? "Hide" : "Preview"}</span>
            <span className="lg:hidden">{previewVisible ? "Edit" : "Preview"}</span>
          </button>
          <div className="hidden md:flex items-center gap-2 text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-3 py-1.5 rounded-full border border-emerald-100 dark:border-emerald-900/50 transition-colors">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Auto-saving
          </div>
          <Button
            className="bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-900/20 h-10 px-6 rounded-full border-0 transition-all"
            onClick={handlePublishClick}
          >
            Publish <Rocket className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </header>

      {/* Template chooser banner (when coming from AI) */}
      {showTemplateChooser && (
        <div className="shrink-0 px-6 py-4 bg-stone-900 text-white flex items-center justify-between gap-4 flex-wrap shadow-md z-10 relative">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-amber-400" />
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
                  setSelectedTemplateId(t._id ?? t.machineName);
                    setSelectedMachineName((t.machineName || "elegance").toString().trim().toLowerCase());
                  setCustomization((prev) => ({ ...(t.defaultCustomization || {}), ...prev }));
                  setShowTemplateChooser(false);
                }}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  selectedMachineName === (t.machineName || "elegance")
                    ? "bg-indigo-500 text-white shadow-sm scale-105"
                    : "bg-stone-800/80 text-stone-300 hover:bg-stone-700 border border-stone-600 hover:text-white"
                }`}
              >
                {t.name}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setShowTemplateChooser(false)}
              className="text-sm text-stone-400 hover:text-white transition-colors ml-2 font-medium"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* Mobile/Tablet Section Navigation */}
        {!previewVisible && (
          <div className="lg:hidden shrink-0 border-b border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 overflow-x-auto hide-scrollbar transition-colors">
            <div className="flex p-2 gap-2">
              {EDIT_SECTIONS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSelectedSection(s.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                    selectedSection === s.id
                      ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-900 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800"
                      : "text-stone-500 dark:text-stone-400 hover:bg-stone-50 dark:hover:bg-stone-800"
                  }`}
                >
                  <s.icon className={`w-4 h-4 ${selectedSection === s.id ? "text-indigo-700 dark:text-indigo-400" : "text-stone-400 dark:text-stone-500"}`} />
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Left Sidebar (Desktop) */}
        <aside className="hidden lg:flex w-64 shrink-0 border-r border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 flex-col overflow-y-auto transition-colors">
          <div className="p-6">
            <h2 className="text-xs font-bold uppercase tracking-widest text-stone-400 dark:text-stone-500 mb-4">
              Edit Sections
            </h2>
            <nav className="space-y-1">
              {EDIT_SECTIONS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedSection(s.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                    selectedSection === s.id
                      ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-900 dark:text-indigo-300 shadow-sm border border-indigo-200/60 dark:border-indigo-800"
                      : "text-stone-500 dark:text-stone-400 hover:bg-stone-50 dark:hover:bg-stone-800 hover:text-stone-900 dark:hover:text-stone-100 border border-transparent"
                  }`}
                >
                  <s.icon className={`w-4 h-4 shrink-0 ${selectedSection === s.id ? "text-indigo-700 dark:text-indigo-400" : "text-stone-400 dark:text-stone-500"}`} />
                  {s.label}
                </button>
              ))}
            </nav>
          </div>
        </aside>

        {/* Center - Content editing */}
        <main className={`flex-1 min-w-0 lg:max-w-xl overflow-y-auto bg-white dark:bg-stone-950 lg:border-r border-stone-200 dark:border-stone-800 transition-colors ${previewVisible ? 'hidden lg:block' : 'block'}`}>
          <div className="mx-auto p-6 md:p-8">
            {selectedSection === "profile" && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <h1 className="font-display text-3xl font-semibold text-stone-900 dark:text-stone-50 mb-2">Profile</h1>
                <p className="text-base text-stone-500 dark:text-stone-400 mb-10 font-light">Manage your personal information and contact details.</p>
                
                <div className="flex flex-col sm:flex-row gap-8 items-start mb-10 p-6 rounded-[2rem] border border-stone-200 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-900/50 transition-colors">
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
                        className="w-full px-4 py-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 outline-none text-stone-900 dark:text-stone-50 transition-all"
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
                        className="w-full px-4 py-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 outline-none text-stone-900 dark:text-stone-50 transition-all"
                        placeholder="e.g. Senior Product Designer"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-5 p-6 rounded-[2rem] border border-stone-200 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-900/50 transition-colors">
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
                        className="w-full px-4 py-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 outline-none text-stone-900 dark:text-stone-50 transition-all"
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
                        className="w-full px-4 py-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 outline-none text-stone-900 dark:text-stone-50 transition-all"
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
                        className="w-full px-4 py-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 outline-none text-stone-900 dark:text-stone-50 transition-all"
                        placeholder="e.g. San Francisco, CA"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-6 p-6 rounded-[2rem] border border-stone-200 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-900/50 transition-colors">
                  <h3 className="text-lg font-semibold text-stone-900 dark:text-stone-100 mb-2">Portfolio URL</h3>
                  <p className="text-sm text-stone-500 dark:text-stone-400 mb-4">Choose the subdomain for your portfolio. Only letters, numbers, and hyphens.</p>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={subdomain}
                      onChange={(e) => setSubdomain(e.target.value)}
                      className="flex-1 px-4 py-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 outline-none text-stone-900 dark:text-stone-50 transition-all font-mono text-sm"
                      placeholder="e.g. jane-doe"
                    />
                    <span className="text-stone-400 dark:text-stone-500 shrink-0">.foliocraft.com</span>
                  </div>
                  {subdomain && (
                    <p className="mt-2 text-xs text-stone-500 dark:text-stone-400 transition-colors">
                      Preview: <span className="font-mono text-stone-700 dark:text-stone-300">{getSubdomainSlug()}.foliocraft.com</span>
                    </p>
                  )}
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
                      className="w-full px-5 py-4 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 outline-none text-stone-900 dark:text-stone-50 resize-none transition-all text-base leading-relaxed"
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
                  {(templates.length ? templates : [{ machineName: "elegance", name: "Elegance", description: "Cream and indigo design.", image: "https://picsum.photos/seed/elegance/800/600" }]).map((t) => (
                    <button
                      key={t.machineName}
                      type="button"
                      onClick={() => {
                        setSelectedTemplateId(t._id ?? t.machineName);
                    setSelectedMachineName((t.machineName || "elegance").toString().trim().toLowerCase());
                        setCustomization((prev) => ({ ...(t.defaultCustomization || {}), ...prev }));
                      }}
                      className={`group relative rounded-[2rem] p-2 overflow-hidden text-left transition-all duration-300 ${
                        selectedMachineName === (t.machineName || "elegance")
                          ? "bg-indigo-50 dark:bg-indigo-900/20 border-2 border-indigo-500 shadow-xl shadow-indigo-200/30"
                          : "bg-white dark:bg-stone-900 border-2 border-stone-200 dark:border-stone-800 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-stone-50 dark:hover:bg-stone-800"
                      }`}
                    >
                      <div className="aspect-[4/3] bg-stone-200 dark:bg-stone-800 rounded-[1.5rem] overflow-hidden mb-4 relative">
                        <img
                          src={t.image || "https://picsum.photos/seed/folio/800/600"}
                          alt={t.name}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                        />
                        {selectedMachineName === (t.machineName || "elegance") && (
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
                <div className="p-6 rounded-[2rem] border border-stone-200 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-900/50 transition-colors">
                  <h3 className="text-lg font-semibold text-stone-900 dark:text-stone-100 mb-3">Colors</h3>
                  <p className="text-sm text-stone-500 dark:text-stone-400 mb-4">Primary and secondary colors (shared across templates).</p>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">Primary</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={customization.primaryColor || "#4f46e5"}
                          onChange={(e) => setCustomization((prev) => ({ ...prev, primaryColor: e.target.value }))}
                          className="w-10 h-10 rounded-lg border border-stone-200 dark:border-stone-700 cursor-pointer bg-transparent"
                        />
                        <input
                          type="text"
                          value={customization.primaryColor || "#4f46e5"}
                          onChange={(e) => setCustomization((prev) => ({ ...prev, primaryColor: e.target.value }))}
                          className="flex-1 px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-50 text-sm font-mono"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">Secondary</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={customization.secondaryColor || "#4338ca"}
                          onChange={(e) => setCustomization((prev) => ({ ...prev, secondaryColor: e.target.value }))}
                          className="w-10 h-10 rounded-lg border border-stone-200 dark:border-stone-700 cursor-pointer bg-transparent"
                        />
                        <input
                          type="text"
                          value={customization.secondaryColor || "#4338ca"}
                          onChange={(e) => setCustomization((prev) => ({ ...prev, secondaryColor: e.target.value }))}
                          className="flex-1 px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-50 text-sm font-mono"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {selectedSection === "skills" && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
                <h1 className="font-display text-2xl font-semibold text-stone-900 dark:text-stone-50 mb-2">Skills</h1>
                <p className="text-sm text-stone-500 dark:text-stone-400 mb-6 transition-colors">Add skills with proficiency level.</p>
                <div className="space-y-4">
                  {skills.map((s) => (
                    <div key={s.id} className="flex gap-2 items-center p-3 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-900/50 transition-colors">
                      <input
                        value={s.name}
                        onChange={(e) => updateItem(setSkills, s.id, "name", e.target.value)}
                        className="flex-1 px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-1 focus:ring-indigo-500/20 outline-none text-stone-900 dark:text-stone-50 text-sm transition-all"
                        placeholder="Skill name"
                      />
                      <select
                        value={s.level}
                        onChange={(e) => updateItem(setSkills, s.id, "level", e.target.value)}
                        className="px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-50 text-sm focus:border-indigo-500 dark:focus:border-indigo-600 outline-none transition-all"
                      >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                        <option value="Expert">Expert</option>
                      </select>
                      <button type="button" onClick={() => removeItem(setSkills, s.id)} className="p-2 text-stone-400 hover:text-red-500 dark:hover:text-red-400 rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  ))}
                  <Button variant="outline" size="sm" className="w-full border-stone-200 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800 transition-all" onClick={() => addItem(setSkills, { name: "", level: "Intermediate" })}>
                    <Plus className="w-4 h-4 mr-2" /> Add skill
                  </Button>
                </div>
              </div>
            )}

            {selectedSection === "experience" && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
                <h1 className="font-display text-2xl font-semibold text-stone-900 dark:text-stone-50 mb-2">Experience</h1>
                <p className="text-sm text-stone-500 dark:text-stone-400 mb-6 transition-colors">List your work experience.</p>
                <div className="space-y-6">
                  {experience.map((exp) => (
                    <div key={exp.id} className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-900/50 space-y-3 transition-colors">
                      <div className="grid grid-cols-2 gap-2">
                        <input value={exp.title} onChange={(e) => updateItem(setExperience, exp.id, "title", e.target.value)} className="px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-50 text-sm focus:border-indigo-500 dark:focus:border-indigo-600 outline-none transition-all" placeholder="Job title" />
                        <input value={exp.company} onChange={(e) => updateItem(setExperience, exp.id, "company", e.target.value)} className="px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-50 text-sm focus:border-indigo-500 dark:focus:border-indigo-600 outline-none transition-all" placeholder="Company" />
                      </div>
                      <input value={exp.period} onChange={(e) => updateItem(setExperience, exp.id, "period", e.target.value)} className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-50 text-sm focus:border-indigo-500 dark:focus:border-indigo-600 outline-none transition-all" placeholder="e.g. 2021 – Present" />
                      <textarea value={exp.description} onChange={(e) => updateItem(setExperience, exp.id, "description", e.target.value)} rows={2} className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-50 text-sm focus:border-indigo-500 dark:focus:border-indigo-600 outline-none resize-none transition-all" placeholder="Description" />
                      <div className="flex justify-end">
                        <button type="button" onClick={() => removeItem(setExperience, exp.id)} className="text-xs text-stone-400 hover:text-red-500 dark:hover:text-red-400 flex items-center gap-1 transition-colors"><Trash2 className="w-3.5 h-3.5" /> Remove</button>
                      </div>
                    </div>
                  ))}
                  <Button variant="outline" size="sm" className="w-full border-stone-200 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800 transition-all" onClick={() => addItem(setExperience, { title: "", company: "", period: "", description: "" })}>
                    <Plus className="w-4 h-4 mr-2" /> Add experience
                  </Button>
                </div>
              </div>
            )}

            {selectedSection === "education" && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
                <h1 className="font-display text-2xl font-semibold text-stone-900 dark:text-stone-50 mb-2">Education</h1>
                <p className="text-sm text-stone-500 dark:text-stone-400 mb-6 transition-colors">Add your education history.</p>
                <div className="space-y-6">
                  {education.map((ed) => (
                    <div key={ed.id} className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-900/50 space-y-3 transition-colors">
                      <input value={ed.school} onChange={(e) => updateItem(setEducation, ed.id, "school", e.target.value)} className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-50 text-sm focus:border-indigo-500 dark:focus:border-indigo-600 outline-none transition-all" placeholder="School / University" />
                      <input value={ed.degree} onChange={(e) => updateItem(setEducation, ed.id, "degree", e.target.value)} className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-50 text-sm focus:border-indigo-500 dark:focus:border-indigo-600 outline-none transition-all" placeholder="Degree" />
                      <input value={ed.period} onChange={(e) => updateItem(setEducation, ed.id, "period", e.target.value)} className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-50 text-sm focus:border-indigo-500 dark:focus:border-indigo-600 outline-none transition-all" placeholder="e.g. 2014 – 2018" />
                      <input value={ed.details} onChange={(e) => updateItem(setEducation, ed.id, "details", e.target.value)} className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-50 text-sm focus:border-indigo-500 dark:focus:border-indigo-600 outline-none transition-all" placeholder="Details (honors, activities)" />
                      <div className="flex justify-end">
                        <button type="button" onClick={() => removeItem(setEducation, ed.id)} className="text-xs text-stone-400 hover:text-red-500 dark:hover:text-red-400 flex items-center gap-1 transition-colors"><Trash2 className="w-3.5 h-3.5" /> Remove</button>
                      </div>
                    </div>
                  ))}
                  <Button variant="outline" size="sm" className="w-full border-stone-200 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800 transition-all" onClick={() => addItem(setEducation, { school: "", degree: "", period: "", details: "" })}>
                    <Plus className="w-4 h-4 mr-2" /> Add education
                  </Button>
                </div>
              </div>
            )}

          </div>
        </main>

        {/* Right - Live Preview (desktop browser / tablet / phone mockups) */}
        {previewVisible && (
          <aside className="flex-1 lg:min-w-[480px] flex flex-col overflow-hidden relative bg-stone-200/50 dark:bg-stone-900/50 lg:border-l border-stone-200 dark:border-stone-800">
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 mix-blend-overlay pointer-events-none" />
            <div className="flex-1 flex flex-col min-h-0 p-4 relative z-10 items-center justify-center">
              {/* Desktop: browser-style frame */}
              {device === "desktop" && (
                <div className="w-full max-w-4xl flex flex-col rounded-xl overflow-hidden border border-stone-200 dark:border-stone-700 bg-stone-100 dark:bg-stone-800 shadow-xl flex-1 min-h-0">
                  <div className="flex items-center gap-3 px-4 py-2.5 border-b border-stone-200 dark:border-stone-700 bg-stone-50/90 dark:bg-stone-900/90 shrink-0">
                    <div className="flex gap-1.5">
                      <span className="w-3 h-3 rounded-full bg-red-400" />
                      <span className="w-3 h-3 rounded-full bg-amber-400" />
                      <span className="w-3 h-3 rounded-full bg-emerald-400" />
                    </div>
                    <div className="flex-1 flex items-center justify-center min-w-0 px-4 py-2 rounded-lg bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-700 text-xs text-stone-500 dark:text-stone-400 font-mono truncate max-w-md mx-auto">
                      https://{getSubdomainSlug()}.foliocraft.com
                    </div>
                  </div>
                  <div className="bg-stone-100 dark:bg-stone-900 flex-1 overflow-y-auto min-h-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    <div className="w-full min-h-full">
                      {TemplatePreview ? (
                        <TemplatePreview portfolio={previewPortfolio} customization={customization} />
                      ) : (
                        <div className="p-12 text-stone-500 dark:text-stone-400 text-center text-sm">Select a template to preview.</div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Tablet: iPad-style mockup with notch overlay */}
              {device === "tablet" && (
                <div className="flex flex-col items-center flex-1 min-h-0 justify-center py-4">
                  <div className="rounded-[2rem] p-3 bg-[#1c1c1e] border-[8px] border-[#2c2c2e] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] flex-1 min-h-0 flex flex-col max-h-[calc(100vh-8rem)]">
                    <div className="rounded-[1.5rem] overflow-hidden bg-black relative flex-1 min-h-0" style={{ width: 768 }}>
                      <div className="absolute inset-0 bg-stone-100 dark:bg-stone-900 overflow-y-auto overflow-x-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ width: 768 }}>
                        <div style={{ width: 768, minHeight: "100%" }} className="min-w-0">
                          {TemplatePreview ? (
                            <TemplatePreview portfolio={previewPortfolio} customization={customization} />
                          ) : (
                            <div className="p-8 text-stone-500 dark:text-stone-400 text-center text-sm min-h-full flex items-center justify-center">Select a template to preview.</div>
                          )}
                        </div>
                      </div>
                      <div className="absolute left-1/2 top-0 z-[100] -translate-x-1/2 w-[140px] h-[28px] rounded-b-[14px] bg-black flex items-center justify-center pointer-events-none">
                        <div className="w-3 h-3 rounded-full bg-stone-700 border border-stone-600" />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Mobile: iPhone-style mockup – full-height content, notch + home bar on top */}
              {device === "mobile" && (
                <div className="flex flex-col items-center flex-1 min-h-0 justify-center py-4">
                  <div className="relative rounded-[3.5rem] p-1 pb-1.5 bg-[#2c2c2e] border-[6px] border-[#1f1f21] shadow-[0_40px_80px_-25px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.04)]">
                    <div className="rounded-[3rem] overflow-hidden bg-black relative" style={{ width: 390, height: "calc(100vh - 11rem)", minHeight: 560 }}>
                      <div className="absolute inset-0 bg-stone-100 dark:bg-stone-900 overflow-y-auto overflow-x-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ width: 390 }}>
                        <div style={{ width: 390, minHeight: "100%" }} className="min-w-0">
                          {TemplatePreview ? (
                            <TemplatePreview portfolio={previewPortfolio} customization={customization} />
                          ) : (
                            <div className="p-8 text-stone-500 dark:text-stone-400 text-center text-sm min-h-full flex items-center justify-center">Select a template to preview.</div>
                          )}
                        </div>
                      </div>
                      <div className="absolute left-1/2 top-4 z-[100] -translate-x-1/2 w-[125px] h-[34px] rounded-[17px] bg-black shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06),0_2px_4px_rgba(0,0,0,0.3)] pointer-events-none" />
                      <div className="absolute left-0 right-0 bottom-3 z-[100] pointer-events-none flex justify-center">
                        <div className="w-36 h-1 rounded-full bg-white/90" />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Other template options - strip at bottom (full width of panel) */}
              <div className="mt-4 shrink-0 w-full max-w-4xl">
                <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-2 px-1">Other templates</p>
                <div className="flex gap-2 overflow-x-auto pb-2 hide-scrollbar">
                  {(templates.length ? templates : [{ machineName: "elegance", name: "Elegance", image: "https://picsum.photos/seed/elegance/400/300" }]).map((t) => (
                    <button
                      key={t.machineName}
                      type="button"
                      onClick={() => {
                        setSelectedTemplateId(t._id ?? t.machineName);
                    setSelectedMachineName((t.machineName || "elegance").toString().trim().toLowerCase());
                        setCustomization((prev) => ({ ...(t.defaultCustomization || {}), ...prev }));
                      }}
                      className={`shrink-0 w-24 rounded-xl overflow-hidden border-2 transition-all ${
                        selectedMachineName === (t.machineName || "elegance") ? "border-indigo-500 ring-2 ring-indigo-200" : "border-stone-200 hover:border-stone-300"
                      }`}
                    >
                      <div className="aspect-[4/3] bg-stone-100">
                        <img src={t.image || "https://picsum.photos/seed/folio/400/300"} alt={t.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      </div>
                      <p className="text-[10px] font-medium text-stone-600 truncate px-1 py-0.5 bg-white">{t.name}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* Publish Modal */}
      {showPublishModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 animate-in fade-in zoom-in duration-200">

            {/* Success state */}
            {publishedPortfolio ? (
              <div className="text-center">
                <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-4 transition-colors">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
                </div>
                <h2 className="text-2xl font-semibold text-stone-900 dark:text-stone-50 mb-2 transition-colors">Portfolio Published!</h2>
                <p className="text-stone-500 dark:text-stone-400 mb-5 text-sm transition-colors">Your portfolio is live at</p>
                <div className="flex items-center justify-center gap-2 bg-stone-100 dark:bg-stone-800 rounded-xl px-4 py-3 mb-6 transition-colors">
                  <Globe className="w-4 h-4 text-stone-400 dark:text-stone-600 shrink-0" />
                  <span className="font-mono text-stone-700 dark:text-stone-300 text-sm">{publishedPortfolio.url}</span>
                </div>
                <p className="text-sm font-medium text-muted animate-pulse transition-colors">Redirecting to dashboard…</p>
              </div>

            /* Loading / publishing state */
            ) : publishLoading ? (
              <div className="text-center py-4">
                <LoadingSpinner size="lg" className="mb-4" />
                <p className="text-sm font-medium text-ink transition-colors">Publishing your portfolio…</p>
                <p className="text-muted text-sm mt-1 transition-colors">This only takes a second.</p>
              </div>

            /* Confirm publish (already signed in) */
            ) : session ? (
              <>
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-xl font-semibold text-stone-900 dark:text-stone-50">Publish portfolio</h2>
                  <button onClick={() => setShowPublishModal(false)} className="p-2 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-full transition-colors">
                    <X className="w-5 h-5 text-stone-400 dark:text-stone-500" />
                  </button>
                </div>

                {/* User info pill */}
                <div className="flex items-center gap-3 bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl px-4 py-3 mb-5 transition-colors">
                  {session.user.image ? (
                    <img src={session.user.image} alt="" className="w-9 h-9 rounded-full shadow-sm" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-700 dark:text-indigo-400 text-sm font-semibold transition-colors">
                      {session.user.name?.[0]?.toUpperCase() ?? "U"}
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-medium text-stone-900 dark:text-stone-50 transition-colors">{session.user.name}</p>
                    <p className="text-xs text-stone-500 dark:text-stone-400 transition-colors">{session.user.email}</p>
                  </div>
                </div>

                <div className="bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-200 dark:border-indigo-800 rounded-xl px-4 py-3 mb-5 transition-colors">
                  <p className="text-sm text-indigo-900 dark:text-indigo-400">
                    Will publish at <span className="font-mono font-semibold">{getSubdomainSlug()}.foliocraft.com</span>
                  </p>
                </div>

                {publishError && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4">
                    <p className="text-sm text-red-700">{publishError}</p>
                  </div>
                )}

                <Button
                  onClick={handleConfirmPublish}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-xl font-medium border-0"
                >
                  <Rocket className="w-4 h-4 mr-2" /> Publish now
                </Button>
              </>

            /* Sign-in prompt (not yet authenticated) */
            ) : (
              <>
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-xl font-semibold text-stone-900">Sign in to publish</h2>
                  <button onClick={() => setShowPublishModal(false)} className="p-2 hover:bg-stone-100 rounded-full">
                    <X className="w-5 h-5 text-stone-400" />
                  </button>
                </div>
                <p className="text-stone-500 text-sm mb-6">
                  Sign in with Google to save your portfolio and get a free subdomain. Your work is saved — you won&apos;t lose it.
                </p>
                <div className="bg-indigo-50 border border-indigo-200 rounded-xl px-4 py-3 mb-6">
                  <p className="text-sm text-indigo-900">
                    Will publish at <span className="font-mono font-semibold">{getSubdomainSlug()}.foliocraft.com</span>
                  </p>
                </div>
                <button
                  onClick={() => {
                    const payload = buildPortfolioPayload();
                    localStorage.setItem(PENDING_KEY, JSON.stringify(payload));
                    signIn("google", { callbackUrl: "/builder?pending=1" });
                  }}
                  className="w-full flex items-center justify-center gap-3 px-6 py-3 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 transition text-stone-700 font-medium shadow-sm"
                >
                  {/* Google logo */}
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Continue with Google
                </button>
                <p className="text-xs text-stone-400 text-center mt-4">
                  By continuing, you agree to our Terms and Privacy Policy.
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
