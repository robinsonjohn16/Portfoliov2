'use client';

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  Heart, Loader2, Pencil, Plus, Save, Trash2, Upload,
  X, ChevronDown, Crown, RefreshCw, Eye, ArrowRight,
  LayoutGrid, Palette, Minimize2, Briefcase, Code2, Pen, Camera, User, Sparkles,
} from "lucide-react";
import { LoadingPage } from "@/components/ui/Loading";
import { useDashboard } from "../DashboardContext";

/* ─── static metadata ─── */
const CATEGORY_TABS = [
  { label: "All Templates", icon: LayoutGrid },
  { label: "Creative",      icon: Palette    },
  { label: "Minimal",       icon: Minimize2  },
  { label: "Professional",  icon: Briefcase  },
  { label: "Developer",     icon: Code2      },
  { label: "Designer",      icon: Pen        },
  { label: "Photographer",  icon: Camera     },
  { label: "Personal",      icon: User       },
];

const TEMPLATE_META = {
  orbit:      { style: "Modern • Bold • Creative",       category: ["Creative"],               colors: ["#6b7280","#3b82f6","#6366f1"], popular: true,  isNew: false },
  cleanfolio: { style: "Minimal • Clean • Professional", category: ["Minimal","Professional"],  colors: ["#3b82f6","#1d4ed8","#6b7280"], popular: false, isNew: false },
  frame:      { style: "Photography • Elegant • Visual", category: ["Photographer","Designer"], colors: ["#92400e","#78716c","#44403c"], popular: false, isNew: false },
  studio:     { style: "Agency • Modern • Clean",        category: ["Professional"],            colors: ["#6366f1","#3b82f6","#ec4899"], popular: false, isNew: false },
  devpro:     { style: "Developer • Dark • Modern",      category: ["Developer"],              colors: ["#6366f1","#22d3ee","#10b981"], popular: false, isNew: true  },
  solo:       { style: "Personal • Soft • Elegant",      category: ["Personal","Creative"],    colors: ["#e7e5e4","#d6d3d1","#292524"], popular: false, isNew: false },
  nexy:       { style: "Modern • Futuristic • Bold",     category: ["Creative"],               colors: ["#22c55e","#10b981","#6b7280"], popular: false, isNew: true  },
  archi:      { style: "Minimal • Elegant • Clean",      category: ["Minimal","Designer"],     colors: ["#292524","#78716c","#d6d3d1"], popular: false, isNew: false },
  care:       { style: "Modern • Bold • Creative",       category: ["Creative"],               colors: ["#8b5cf6","#6366f1","#3b82f6"], popular: false, isNew: false },
  elegance:   { style: "Agency • Modern • Clean",        category: ["Professional"],            colors: ["#6366f1","#8b5cf6","#ec4899"], popular: false, isNew: false },
  minimal:    { style: "Minimal • Clean • Professional", category: ["Minimal","Professional"],  colors: ["#3b82f6","#64748b","#94a3b8"], popular: false, isNew: false },
};

const FALLBACK_TEMPLATES = [
  { _id: "orbit",      name: "Orbit",      machineName: "orbit",      image: "", order: 0 },
  { _id: "cleanfolio", name: "Cleanfolio", machineName: "cleanfolio", image: "", order: 1 },
  { _id: "frame",      name: "Frame",      machineName: "frame",      image: "", order: 2 },
  { _id: "studio",     name: "Studio",     machineName: "studio",     image: "", order: 3 },
  { _id: "devpro",     name: "DevPro",     machineName: "devpro",     image: "", order: 4 },
  { _id: "solo",       name: "Solo",       machineName: "solo",       image: "", order: 5 },
  { _id: "nexy",       name: "Nexy",       machineName: "nexy",       image: "", order: 6 },
  { _id: "archi",      name: "Archi",      machineName: "archi",      image: "", order: 7 },
];

function getMeta(mn) {
  return TEMPLATE_META[mn] || { style: "Modern • Clean • Professional", category: ["Professional"], colors: ["#8b5cf6","#6366f1","#3b82f6"], popular: false, isNew: false };
}

/* ─── mini preview components ─── */
function OrbitPreview() {
  return (
    <div className="w-full h-full bg-gradient-to-br from-[#0d0225] to-[#1e0645] p-3 flex flex-col">
      <div className="flex-1 flex items-end gap-3">
        <div className="flex-1 pb-1">
          <p className="text-violet-300 text-[7px] mb-0.5">Portfolio Designer</p>
          <p className="text-white text-[11px] font-bold leading-tight">Hello, I'm<br/>Alex Morgan</p>
          <p className="text-white/50 text-[6px] mt-1">crafting digital experiences.</p>
          <div className="flex gap-1 mt-2">
            <span className="px-2 py-0.5 rounded bg-violet-600 text-white text-[6px] font-semibold">View Work</span>
            <span className="px-2 py-0.5 rounded border border-white/20 text-white/60 text-[6px]">About Me</span>
          </div>
        </div>
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-violet-500/30 to-fuchsia-700/20 border border-violet-400/20 flex items-center justify-center shrink-0">
          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-violet-400/20 to-fuchsia-500/10" />
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-black/30 to-transparent pointer-events-none" />
    </div>
  );
}

function CleanfolioPreview() {
  return (
    <div className="w-full h-full bg-white flex flex-col p-3">
      <div className="flex justify-between items-center border-b border-gray-100 pb-1.5 mb-2">
        <div className="text-[6px] text-gray-400 flex gap-2">
          {["Home","About","Work","Contact"].map(l => <span key={l}>{l}</span>)}
        </div>
      </div>
      <div className="flex gap-2 flex-1 items-center">
        <div className="flex-1">
          <p className="text-[11px] font-bold text-gray-900 leading-tight">Rohan Smith</p>
          <p className="text-[7px] text-gray-500 font-medium mt-0.5">Full Stack Developer</p>
          <p className="text-[6px] text-gray-400 mt-1 leading-relaxed">I build scalable web apps and beautiful digital experiences.</p>
          <span className="mt-2 inline-block px-2 py-0.5 bg-gray-900 text-white text-[6px] rounded">View My Work</span>
        </div>
        <div className="w-12 h-12 rounded-full bg-gray-100 shrink-0" />
      </div>
    </div>
  );
}

function FramePreview() {
  return (
    <div className="w-full h-full relative overflow-hidden bg-gradient-to-b from-[#1a0800] to-[#4a1500] flex items-center justify-center">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,120,0,0.08),transparent)]" />
      <div className="relative text-center z-10">
        <p className="text-[10px] font-black text-white tracking-[0.2em] leading-tight">CAPTURING<br/>MOMENTS</p>
        <p className="text-[6px] text-orange-300/60 mt-1 tracking-widest">THROUGH MY LENS</p>
        <span className="mt-2 inline-block px-2 py-0.5 border border-orange-400/40 text-orange-200/70 text-[6px] rounded">Explore Gallery</span>
      </div>
      <div className="absolute top-2 left-2 right-2 flex justify-between text-[5px] text-white/40">
        <span>Gallery</span><span>About</span><span>Contact</span>
      </div>
    </div>
  );
}

function StudioPreview() {
  return (
    <div className="w-full h-full bg-[#f5f3ff] flex flex-col p-3">
      <div className="flex justify-between items-center mb-2">
        <p className="text-[7px] font-bold text-gray-800">BrandStudio</p>
        <div className="flex gap-1.5 text-[5px] text-gray-400"><span>Work</span><span>About</span><span>Contact</span></div>
      </div>
      <div className="flex gap-2 flex-1 items-center">
        <div className="flex-1">
          <p className="text-[10px] font-black text-gray-900 leading-tight">We create digital products that <span className="text-violet-600">drive results</span></p>
          <span className="mt-2 inline-block px-2 py-0.5 bg-gray-900 text-white text-[6px] rounded">Explore Work</span>
        </div>
        <div className="w-11 h-11 rounded-2xl bg-violet-100 flex items-center justify-center shrink-0">
          <div className="w-7 h-7 rounded-xl bg-violet-200 flex items-center justify-center">
            <div className="w-3.5 h-3.5 rounded-lg bg-violet-400" />
          </div>
        </div>
      </div>
    </div>
  );
}

function DevProPreview() {
  return (
    <div className="w-full h-full bg-[#020617] flex flex-col p-3">
      <div className="flex gap-1.5 text-[5px] text-gray-600 mb-2 border-b border-white/5 pb-1.5">
        {["/home","about","projects","blog","contact"].map(l => <span key={l}>{l}</span>)}
      </div>
      <div className="flex-1">
        <p className="text-[7px] text-gray-600 font-mono">{"// Introduction"}</p>
        <p className="text-[10px] font-bold text-white mt-0.5 leading-tight">Hi, I'm James<br/>Developer</p>
        <p className="text-[6px] text-gray-500 mt-1">I build things for the web.</p>
        <div className="flex gap-1 mt-2">
          <span className="px-1.5 py-0.5 bg-violet-600 text-white text-[6px] rounded">View Projects</span>
          <span className="px-1.5 py-0.5 border border-gray-700 text-gray-500 text-[6px] rounded">Get In Touch</span>
        </div>
      </div>
    </div>
  );
}

function SoloPreview() {
  return (
    <div className="w-full h-full bg-[#faf7f4] flex flex-col p-3">
      <div className="flex justify-between items-center mb-2">
        <p className="text-[8px] font-bold text-gray-700">A.</p>
        <div className="flex gap-1.5 text-[5px] text-gray-400"><span>Home</span><span>About</span><span>Work</span><span>Blog</span></div>
      </div>
      <div className="flex gap-2 flex-1 items-center">
        <div className="flex-1">
          <p className="text-[10px] font-bold text-gray-900 italic leading-tight">I'm Sophie Lee<br/><span className="not-italic font-normal text-[8px] text-gray-500">UI/UX Designer</span></p>
          <p className="text-[6px] text-gray-400 mt-1">Crafting beautiful and intuitive user experiences.</p>
          <span className="mt-2 inline-block px-2 py-0.5 bg-gray-800 text-white text-[6px] rounded-full">See My Work</span>
        </div>
        <div className="w-12 h-14 rounded-xl bg-[#ede8e1] shrink-0" />
      </div>
    </div>
  );
}

function NexyPreview() {
  return (
    <div className="w-full h-full bg-[#080808] flex flex-col p-3">
      <div className="flex gap-1.5 text-[5px] text-gray-700 mb-2">
        {["// 01","Work","About","Services","Contact"].map(l => <span key={l}>{l}</span>)}
      </div>
      <div className="flex gap-2 flex-1 items-center">
        <div className="flex-1">
          <p className="text-[9px] font-bold text-white leading-tight">Building digital products, brands and experiences.</p>
          <div className="flex gap-1 mt-2">
            <span className="px-1.5 py-0.5 bg-green-500 text-black text-[5px] rounded font-bold">Available for work</span>
          </div>
          <div className="flex gap-1 mt-1">
            <span className="px-1.5 py-0.5 bg-yellow-400 text-black text-[5px] rounded font-bold">Say Hello</span>
          </div>
        </div>
        <div className="w-12 h-12 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl flex items-center justify-center shrink-0 shadow-inner">
          <div className="w-8 h-8 bg-black rounded-2xl shadow-lg" />
        </div>
      </div>
    </div>
  );
}

function ArchiPreview() {
  return (
    <div className="w-full h-full bg-white flex flex-col p-3">
      <div className="flex justify-between items-center mb-2">
        <p className="text-[8px] font-bold text-gray-900">A.</p>
        <div className="flex gap-1.5 text-[5px] text-gray-400"><span>Home</span><span>Work</span><span>Blog</span><span>Contact</span></div>
      </div>
      <div className="flex gap-2 flex-1 items-center">
        <div className="flex-1">
          <p className="text-[9px] font-bold text-gray-900 leading-tight">Designing with purpose, creating with passion.</p>
          <span className="mt-2 inline-block px-2 py-0.5 bg-gray-900 text-white text-[6px] rounded">Explore Work</span>
        </div>
        <div className="w-12 h-12 bg-[#f5ede0] rounded-xl shrink-0" />
      </div>
    </div>
  );
}

function DefaultPreview({ name, machineName }) {
  const palette = { care:"from-[#1a0533] to-[#0f172a]", elegance:"from-[#1e1b4b] to-[#0f172a]", minimal:"from-slate-50 to-slate-100" };
  const g = palette[machineName] || "from-[#0f0d1f] to-[#0a0818]";
  const light = machineName === "minimal";
  return (
    <div className={`w-full h-full bg-gradient-to-br ${g} flex items-center justify-center`}>
      <p className={`text-[11px] font-bold tracking-[0.2em] uppercase ${light ? "text-slate-400" : "text-white/25"}`}>{name}</p>
    </div>
  );
}

function Preview({ template, machineName }) {
  if (template.image) {
    return <img src={template.image} alt={template.name} className="w-full h-full object-cover object-top group-hover:-translate-y-[30%] transition-transform duration-[3s] ease-in-out" />;
  }
  const map = { orbit: OrbitPreview, cleanfolio: CleanfolioPreview, frame: FramePreview, studio: StudioPreview, devpro: DevProPreview, solo: SoloPreview, nexy: NexyPreview, archi: ArchiPreview };
  const P = map[machineName];
  return P ? <P /> : <DefaultPreview name={template.name} machineName={machineName} />;
}

/* ─── card ─── */
function TemplateCard({ template, isCurrent, isSwitching, onUse, onPreview, isFav, onFav }) {
  const mn   = (template.machineName || template._id || "").toLowerCase();
  const meta = getMeta(mn);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`group relative rounded-2xl overflow-hidden flex flex-col transition-all duration-300 ${
        isCurrent
          ? "ring-2 ring-violet-500 shadow-[0_0_0_4px_rgba(124,58,237,0.12)] dark:shadow-[0_0_0_4px_rgba(124,58,237,0.2)]"
          : "border border-slate-200 dark:border-white/[0.07] hover:border-violet-400/60 dark:hover:border-violet-500/40 hover:shadow-xl hover:shadow-violet-500/10 dark:hover:shadow-violet-900/30"
      } bg-white dark:bg-[#0f0d1f]`}
    >
      {/* ── Preview image ── */}
      <div className="relative h-[210px] overflow-hidden bg-[#0a0818] flex-shrink-0">
        <Preview template={template} machineName={mn} />

        {/* hover overlay with CTA */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-colors duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
          <button
            type="button"
            onClick={() => onPreview(mn)}
            className="inline-flex items-center gap-2 h-9 px-5 rounded-xl bg-white/95 text-slate-900 text-[12px] font-bold shadow-lg hover:bg-white transition-all active:scale-95"
          >
            <Eye className="w-3.5 h-3.5" /> Preview
          </button>
        </div>

        {/* Active badge */}
        {isCurrent && (
          <div className="absolute top-3 left-3 z-10">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-violet-600 text-white text-[11px] font-semibold shadow-lg shadow-violet-600/40">
              ✓ Active
            </span>
          </div>
        )}

        {/* Most Popular badge */}
        {meta.popular && !isCurrent && (
          <div className="absolute top-3 left-3 z-10">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500 text-white text-[11px] font-semibold shadow-lg shadow-amber-500/40">
              <Sparkles className="w-3 h-3" /> Popular
            </span>
          </div>
        )}

        {/* New badge */}
        {meta.isNew && !isCurrent && !meta.popular && (
          <div className="absolute top-3 left-3 z-10">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500 text-white text-[11px] font-semibold shadow-lg shadow-emerald-500/30">
              New
            </span>
          </div>
        )}

        {/* Heart */}
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onFav(mn); }}
          className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-black/30 backdrop-blur-sm flex items-center justify-center hover:bg-black/50 transition-colors"
        >
          <Heart className={`w-3.5 h-3.5 transition-colors ${isFav ? "fill-rose-500 text-rose-500" : "text-white/80"}`} />
        </button>
      </div>

      {/* ── Info ── */}
      <div className="flex flex-col gap-3 p-4 flex-1 bg-white dark:bg-[#13132b]">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-[15px] font-bold text-gray-900 dark:text-white leading-none">{template.name}</h3>
          </div>
          <p className="text-[11px] text-gray-400 dark:text-slate-500 mt-1 leading-relaxed">{meta.style}</p>
        </div>

        {/* Category tags + color swatches row */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1">
            {meta.category.slice(0, 2).map((cat) => (
              <span
                key={cat}
                className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.06] text-slate-500 dark:text-slate-400 text-[10px] font-medium"
              >
                {cat}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {meta.colors.map((c, i) => (
              <span
                key={i}
                className="w-3.5 h-3.5 rounded-full ring-1 ring-black/10 dark:ring-white/10"
                style={{ background: c }}
              />
            ))}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-2 mt-auto pt-1">
          <button
            type="button"
            onClick={() => onPreview(mn)}
            className="flex-none h-9 w-9 rounded-lg border border-gray-200 dark:border-white/[0.08] text-gray-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-white/[0.05] hover:text-gray-700 dark:hover:text-white flex items-center justify-center transition-colors"
          >
            <Eye className="w-4 h-4" />
          </button>

          {isCurrent ? (
            <button
              type="button"
              className="flex-1 h-9 rounded-lg bg-violet-50 dark:bg-violet-500/10 border border-violet-200 dark:border-violet-500/30 text-violet-700 dark:text-violet-400 text-[12px] font-semibold cursor-default"
            >
              Currently Using
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onUse(template)}
              disabled={isSwitching}
              className="flex-1 h-9 rounded-lg bg-violet-600 hover:bg-violet-700 active:bg-violet-800 text-white text-[12px] font-semibold shadow-sm shadow-violet-500/30 transition-all disabled:opacity-60 flex items-center justify-center gap-1.5"
            >
              {isSwitching ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <>Use Template <ArrowRight className="w-3 h-3" /></>
              )}
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
}

/* ─── page ─── */
export default function TemplatesPage() {
  const router = useRouter();
  const { user, primaryPortfolio, fetchPortfolios, showToast } = useDashboard();

  const [templates,    setTemplates]    = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [switchingId,  setSwitchingId]  = useState(null);
  const [activeTab,    setActiveTab]    = useState("All Templates");
  const [sortOpen,     setSortOpen]     = useState(false);
  const [sort,         setSort]         = useState("Popular");
  const [favs,         setFavs]         = useState(new Set());
  const [visibleCount, setVisibleCount] = useState(8);
  const [loadingMore,  setLoadingMore]  = useState(false);
  const tabsRef = useRef(null);

  /* admin state */
  const isAdmin = user?.role === "admin";
  const [savingTemplate,  setSavingTemplate]  = useState(false);
  const [uploadingImage,  setUploadingImage]  = useState(false);
  const [editingId,       setEditingId]       = useState(null);
  const [form, setForm] = useState({ name:"", machineName:"", description:"", image:"", order:"", isDarkMode:false, defaultCustomization:"" });

  const currentMN = (primaryPortfolio?.machineName || "elegance").toLowerCase();

  async function loadTemplates() {
    setLoading(true);
    try {
      const res  = await fetch(isAdmin ? "/api/admin/templates" : "/api/templates");
      const data = await res.json();
      setTemplates(res.ok && Array.isArray(data.templates) && data.templates.length ? data.templates : FALLBACK_TEMPLATES);
    } catch { setTemplates(FALLBACK_TEMPLATES); }
    finally  { setLoading(false); }
  }

  useEffect(() => { loadTemplates(); }, [isAdmin]);

  /* filter + sort */
  const filtered = templates
    .filter((t) => {
      if (activeTab === "All Templates") return true;
      return getMeta((t.machineName || t._id || "").toLowerCase()).category.includes(activeTab);
    })
    .sort((a, b) => {
      if (sort === "A–Z") return (a.name || "").localeCompare(b.name || "");
      if (sort === "Newest") return (b.order ?? 0) - (a.order ?? 0);
      const ap = getMeta((a.machineName||"").toLowerCase()).popular ? 1 : 0;
      const bp = getMeta((b.machineName||"").toLowerCase()).popular ? 1 : 0;
      return bp - ap || (a.order ?? 0) - (b.order ?? 0);
    });

  const visible = filtered.slice(0, visibleCount);

  async function handleUse(template) {
    const mn = (template.machineName || template._id || "").toLowerCase();
    if (!primaryPortfolio) { showToast("Create a portfolio first.", "error"); return; }
    if (currentMN === mn)  { showToast("Already in use.", "success"); return; }
    setSwitchingId(mn);
    try {
      const res = await fetch(`/api/portfolios/${primaryPortfolio.id}/sections/meta`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId: template._id ?? mn }),
      });
      if (res.ok) {
        await fetchPortfolios();
        showToast(`Switched to "${template.name}".`, "success");
        router.push(`/edit?id=${primaryPortfolio.id}`);
      } else {
        const d = await res.json();
        showToast(d.error || "Failed to switch.", "error");
      }
    } catch { showToast("Something went wrong.", "error"); }
    finally  { setSwitchingId(null); }
  }

  function handlePreview(mn) {
    if (primaryPortfolio?.id) {
      router.push(`/edit?id=${primaryPortfolio.id}`);
    }
  }

  function toggleFav(mn) {
    setFavs((prev) => { const n = new Set(prev); n.has(mn) ? n.delete(mn) : n.add(mn); return n; });
  }

  function handleLoadMore() {
    setLoadingMore(true);
    setTimeout(() => { setVisibleCount((v) => v + 8); setLoadingMore(false); }, 300);
  }

  /* admin helpers */
  function resetForm() { setForm({ name:"", machineName:"", description:"", image:"", order:"", isDarkMode:false, defaultCustomization:"" }); setEditingId(null); }
  function startEdit(t) {
    setEditingId(t._id);
    setForm({ name:t.name||"", machineName:t.machineName||"", description:t.description||"", image:t.image||"",
      order:t.order!=null?String(t.order):"", isDarkMode:Boolean(t.isDarkMode),
      defaultCustomization: t.defaultCustomization ? JSON.stringify(t.defaultCustomization,null,2) : "" });
  }
  async function handleImageUpload(e) {
    const file = e.target.files?.[0]; if (!file) return;
    setUploadingImage(true);
    const fd = new FormData(); fd.append("file",file); fd.append("machineName",form.machineName||"template");
    try {
      const res = await fetch("/api/admin/templates/upload-image", { method:"POST", body:fd });
      const d   = await res.json();
      if (res.ok) { setForm((p)=>({...p,image:d.url||""})); showToast("Image uploaded.","success"); }
      else showToast(d.error||"Upload failed.","error");
    } catch { showToast("Upload failed.","error"); }
    finally  { setUploadingImage(false); e.target.value=""; }
  }
  async function handleSave(e) {
    e.preventDefault(); if (!isAdmin) return;
    const name=form.name.trim(), mn=form.machineName.trim();
    if (!name||!mn) { showToast("Name and machine name required.","error"); return; }
    let dc={};
    if (form.defaultCustomization.trim()) { try { dc=JSON.parse(form.defaultCustomization); } catch { showToast("Invalid JSON.","error"); return; } }
    setSavingTemplate(true);
    const payload={name,machineName:mn,description:form.description.trim(),image:form.image.trim(),order:form.order===""?0:Number(form.order),isDarkMode:Boolean(form.isDarkMode),defaultCustomization:dc};
    try {
      const res=await fetch(editingId?`/api/admin/templates/${editingId}`:"/api/admin/templates",
        {method:editingId?"PATCH":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
      const d=await res.json();
      if (!res.ok) { showToast(d.error||"Save failed.","error"); return; }
      showToast(editingId?"Template updated.":"Template created.","success");
      resetForm(); await loadTemplates();
    } catch { showToast("Save failed.","error"); }
    finally  { setSavingTemplate(false); }
  }
  async function handleDelete(t) {
    if (!isAdmin||!t._id) return;
    if (!window.confirm(`Delete "${t.name}"?`)) return;
    try {
      const res=await fetch(`/api/admin/templates/${t._id}`,{method:"DELETE"});
      const d=await res.json();
      if (!res.ok) { showToast(d.error||"Failed.","error"); return; }
      showToast("Template deleted.","success");
      if (editingId===t._id) resetForm();
      await loadTemplates();
    } catch { showToast("Delete failed.","error"); }
  }

  const inp = "w-full rounded-xl border border-slate-300 dark:border-white/[0.08] bg-white dark:bg-[#13132b] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20 dark:focus:ring-violet-500/30 focus:border-violet-400 dark:focus:border-violet-500/50 transition";

  return (
    <div className="pb-12 w-full max-w-[1280px]">

      {/* ── Header ── */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-50 via-purple-50 to-indigo-50 dark:from-[#0d0b1f] dark:via-[#140f2e] dark:to-[#0a0818] border border-violet-100 dark:border-white/[0.07] px-8 py-10 mb-7">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_25%_60%,rgba(124,58,237,0.08),transparent_55%)] dark:bg-[radial-gradient(ellipse_at_25%_60%,rgba(124,58,237,0.18),transparent_55%)] pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_40%,rgba(99,102,241,0.05),transparent_50%)] pointer-events-none" />

        <div className="relative max-w-md">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-100 dark:bg-violet-500/10 border border-violet-200 dark:border-violet-500/20 text-violet-600 dark:text-violet-400 text-[11px] font-bold uppercase tracking-wider mb-4">
            <Sparkles className="w-3 h-3" />
            {templates.length || 11} templates available
          </div>
          <h1 className="text-[28px] md:text-[34px] font-bold text-slate-900 dark:text-white tracking-tight leading-tight mb-3">
            Choose your template
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-[14px] leading-relaxed">
            Pick a design you love, customize every detail, and launch a portfolio that truly represents you.
          </p>
          {primaryPortfolio && (
            <p className="mt-3 text-[12px] text-slate-400 dark:text-slate-500">
              Currently using: <span className="font-semibold text-violet-600 dark:text-violet-400 capitalize">{currentMN}</span>
            </p>
          )}
        </div>

        {/* Decorative stacked cards */}
        <div className="absolute right-6 top-1/2 -translate-y-1/2 hidden lg:block select-none pointer-events-none">
          <div className="relative w-72 h-52">
            <div className="absolute bottom-6 left-8 w-56 h-10 border-2 border-violet-500/20 rounded-full" style={{ transform: "perspective(300px) rotateX(70deg)" }} />
            <div className="absolute top-8 left-0 w-36 h-24 rounded-2xl bg-gradient-to-br from-violet-200/60 to-indigo-200/40 dark:from-violet-900/40 dark:to-indigo-900/20 border border-violet-200 dark:border-white/[0.08] rotate-[-8deg]">
              <div className="h-5 border-b border-violet-200/60 dark:border-white/[0.05] flex items-center gap-1 px-2">
                <span className="w-1.5 h-1.5 rounded-full bg-red-400/60" /><span className="w-1.5 h-1.5 rounded-full bg-yellow-400/60" /><span className="w-1.5 h-1.5 rounded-full bg-green-400/60" />
              </div>
              <div className="flex items-center justify-center h-[calc(100%-20px)]">
                <Crown className="w-7 h-7 text-violet-400/50 dark:text-violet-500/30" />
              </div>
            </div>
            <div className="absolute top-14 left-10 w-36 h-24 rounded-2xl bg-gradient-to-br from-violet-300/50 to-fuchsia-300/30 dark:from-violet-800/50 dark:to-fuchsia-900/30 border border-violet-200 dark:border-white/[0.1] rotate-[-2deg]">
              <div className="h-5 border-b border-violet-200/60 dark:border-white/[0.05] flex items-center gap-1 px-2">
                <span className="w-1.5 h-1.5 rounded-full bg-red-400/70" /><span className="w-1.5 h-1.5 rounded-full bg-yellow-400/70" /><span className="w-1.5 h-1.5 rounded-full bg-green-400/70" />
              </div>
              <div className="flex items-center justify-center h-[calc(100%-20px)]">
                <Crown className="w-7 h-7 text-fuchsia-500/60 dark:text-fuchsia-400/50" />
              </div>
            </div>
            <div className="absolute top-0 right-0 w-40 h-28 rounded-2xl bg-gradient-to-br from-violet-600 to-violet-800 border border-violet-400/30 shadow-xl shadow-violet-500/25 dark:shadow-violet-900/60">
              <div className="h-6 border-b border-white/10 flex items-center gap-1 px-2.5">
                <span className="w-2 h-2 rounded-full bg-red-400" /><span className="w-2 h-2 rounded-full bg-yellow-400" /><span className="w-2 h-2 rounded-full bg-green-400" />
              </div>
              <div className="flex items-center justify-center h-[calc(100%-24px)]">
                <Crown className="w-9 h-9 text-white/90" />
              </div>
            </div>
            <span className="absolute top-1 left-14 w-2.5 h-2.5 rounded-full bg-violet-400 animate-pulse" />
            <span className="absolute top-20 left-2 w-2 h-2 rounded-full bg-fuchsia-400 animate-pulse" style={{ animationDelay: "0.4s" }} />
            <span className="absolute bottom-8 right-4 w-1.5 h-1.5 rounded-full bg-pink-400 animate-pulse" style={{ animationDelay: "0.8s" }} />
            <span className="absolute top-4 right-12 w-1 h-1 rounded-full bg-cyan-400 animate-pulse" style={{ animationDelay: "1.2s" }} />
          </div>
        </div>
      </div>

      {/* ── Filter + Sort ── */}
      <div className="flex items-center justify-between gap-3 mb-6">
        {/* Scrollable tabs */}
        <div
          ref={tabsRef}
          className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide flex-1 min-w-0"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {CATEGORY_TABS.map(({ label, icon: Icon }) => {
            const active = activeTab === label;
            return (
              <button
                key={label}
                type="button"
                onClick={() => { setActiveTab(label); setVisibleCount(8); }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[12px] font-semibold border transition-all whitespace-nowrap shrink-0 ${
                  active
                    ? "bg-violet-600 border-violet-600 text-white shadow-md shadow-violet-600/25"
                    : "border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#13132b] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:border-violet-300 dark:hover:border-violet-500/30 hover:bg-violet-50 dark:hover:bg-violet-500/5"
                }`}
              >
                <Icon className="w-3 h-3 shrink-0" />
                {label}
              </button>
            );
          })}
        </div>

        {/* Sort dropdown */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setSortOpen((v) => !v)}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#13132b] text-slate-700 dark:text-slate-300 text-[13px] font-medium hover:border-violet-300 dark:hover:border-violet-500/30 transition-colors"
          >
            Sort: <span className="text-violet-600 dark:text-violet-400 font-semibold">{sort}</span>
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${sortOpen ? "rotate-180" : ""}`} />
          </button>
          <AnimatePresence>
            {sortOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.97 }}
                className="absolute right-0 top-full mt-1.5 w-40 rounded-xl bg-white dark:bg-[#1a1830] border border-slate-200 dark:border-white/[0.08] shadow-2xl z-20 py-1.5 overflow-hidden"
              >
                {["Popular","Newest","A–Z"].map((s) => (
                  <button key={s} type="button"
                    onClick={() => { setSort(s); setSortOpen(false); }}
                    className={`w-full px-4 py-2.5 text-left text-[13px] hover:bg-slate-50 dark:hover:bg-white/5 transition-colors flex items-center justify-between ${
                      sort === s ? "text-violet-600 dark:text-violet-400 font-semibold" : "text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {s}
                    {sort === s && <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* results count */}
      {!loading && (
        <p className="text-[12px] text-slate-400 dark:text-slate-500 mb-4">
          {filtered.length} template{filtered.length !== 1 ? "s" : ""}
          {activeTab !== "All Templates" && <span> in <span className="font-semibold text-slate-600 dark:text-slate-300">{activeTab}</span></span>}
        </p>
      )}

      {/* ── Grid ── */}
      {loading ? (
        <LoadingPage message="Loading templates…" />
      ) : (
        <>
          <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            <AnimatePresence>
              {visible.map((t, i) => {
                const mn = (t.machineName || t._id || "").toLowerCase();
                return (
                  <motion.div
                    key={t._id || mn}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                  >
                    <TemplateCard
                      template={t}
                      isCurrent={currentMN === mn}
                      isSwitching={switchingId === mn}
                      onUse={handleUse}
                      onPreview={handlePreview}
                      isFav={favs.has(mn)}
                      onFav={toggleFav}
                    />
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>

          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-white/[0.04] flex items-center justify-center mb-4">
                <LayoutGrid className="w-7 h-7 text-slate-300 dark:text-slate-600" />
              </div>
              <p className="text-slate-700 dark:text-slate-300 font-semibold text-[16px] mb-1">No templates in this category</p>
              <p className="text-slate-400 dark:text-slate-500 text-[13px] mb-5">We're working on adding more. Check back soon.</p>
              <button
                type="button"
                onClick={() => setActiveTab("All Templates")}
                className="h-9 px-5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-[13px] font-semibold transition-colors"
              >
                View all templates
              </button>
            </div>
          )}

          {/* Load More */}
          {filtered.length > visibleCount && (
            <div className="flex flex-col items-center mt-10 gap-2">
              <p className="text-[12px] text-slate-400 dark:text-slate-500">
                Showing {Math.min(visibleCount, filtered.length)} of {filtered.length}
              </p>
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="inline-flex items-center gap-2.5 h-11 px-8 rounded-full border border-slate-300 dark:border-white/[0.12] bg-white dark:bg-[#13132b] text-slate-800 dark:text-white text-[13px] font-semibold hover:border-violet-400 dark:hover:border-violet-500/40 hover:bg-violet-50 dark:hover:bg-violet-500/5 transition-all disabled:opacity-60"
              >
                {loadingMore ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>Load more templates <RefreshCw className="w-3.5 h-3.5" /></>
                )}
              </button>
            </div>
          )}

          {!primaryPortfolio && (
            <div className="mt-6 p-5 rounded-2xl border border-amber-500/20 bg-amber-50 dark:bg-amber-500/5 flex items-center gap-4 max-w-xl mx-auto">
              <div className="flex-1">
                <p className="text-amber-900 dark:text-amber-200 font-semibold mb-0.5">No portfolio yet</p>
                <p className="text-amber-700 dark:text-amber-400/70 text-[13px]">Create a portfolio first, then choose a template.</p>
              </div>
              <button onClick={() => router.push("/dashboard/overview")}
                className="h-9 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-[13px] font-bold shrink-0 transition-colors">
                Get started
              </button>
            </div>
          )}
        </>
      )}

      {/* ── Admin section ── */}
      {isAdmin && (
        <div className="mt-14 rounded-2xl border border-slate-200 dark:border-white/[0.07] bg-white dark:bg-[#0f0d1f] overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100 dark:border-white/[0.06] flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-violet-600 dark:text-violet-400">Admin</span>
              <h2 className="text-[18px] font-bold text-slate-900 dark:text-white mt-0.5">Manage templates</h2>
            </div>
            {editingId && (
              <button onClick={resetForm} className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-white/[0.08] text-slate-300 text-[13px] hover:border-white/20 transition-colors">
                <Plus className="w-3.5 h-3.5" /> New
              </button>
            )}
          </div>
          <form onSubmit={handleSave} className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Display Name</label>
              <input value={form.name} onChange={(e)=>setForm(p=>({...p,name:e.target.value}))} placeholder="e.g. Nebula" className={inp} required /></div>
            <div><label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Machine Name</label>
              <input value={form.machineName} onChange={(e)=>setForm(p=>({...p,machineName:e.target.value}))} placeholder="e.g. nebula" className={inp} required /></div>
            <div><label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Order</label>
              <input type="number" value={form.order} onChange={(e)=>setForm(p=>({...p,order:e.target.value}))} placeholder="0" className={inp} /></div>
            <label className="flex items-end gap-2 text-[13px] text-slate-300 pb-2">
              <input type="checkbox" checked={form.isDarkMode} onChange={(e)=>setForm(p=>({...p,isDarkMode:e.target.checked}))} className="rounded border-white/20 bg-white/10 text-violet-600" />
              Dark-mode template
            </label>
            <div className="md:col-span-2"><label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Description</label>
              <textarea value={form.description} onChange={(e)=>setForm(p=>({...p,description:e.target.value}))} placeholder="Short description" rows={2} className={inp} /></div>
            <div className="md:col-span-2">
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Preview Image</label>
              <div className="flex gap-2">
                <input type="text" value={form.image} onChange={(e)=>setForm(p=>({...p,image:e.target.value}))} placeholder="Image URL" className={`flex-1 ${inp}`} />
                <label className="inline-flex cursor-pointer">
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  <span className="inline-flex items-center gap-1.5 px-4 h-[42px] rounded-xl border border-white/[0.08] bg-[#13132b] text-slate-300 text-[13px] hover:border-white/20 transition-colors">
                    {uploadingImage ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <><Upload className="w-3.5 h-3.5" /> Upload</>}
                  </span>
                </label>
              </div>
            </div>
            <div className="md:col-span-2"><label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Default Customization (JSON)</label>
              <textarea value={form.defaultCustomization} onChange={(e)=>setForm(p=>({...p,defaultCustomization:e.target.value}))} placeholder='{ "primaryColor": "#6366f1" }' rows={5} className={`${inp} font-mono text-[12px]`} /></div>
            <div className="md:col-span-2 flex gap-2">
              <button type="submit" disabled={savingTemplate} className="inline-flex items-center gap-1.5 h-10 px-5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-[13px] font-semibold shadow-md shadow-violet-600/25 transition-colors disabled:opacity-60">
                {savingTemplate ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                {editingId ? "Update" : "Create"} template
              </button>
              {editingId && <button type="button" onClick={resetForm} className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl border border-white/[0.08] text-slate-300 text-[13px] hover:border-white/20 transition-colors"><X className="w-3.5 h-3.5" /> Cancel</button>}
            </div>
          </form>
          <div className="border-t border-slate-100 dark:border-white/[0.06] overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead className="bg-slate-50 dark:bg-white/[0.03]">
                <tr>{["Name","Machine","Order","Actions"].map((h,i)=><th key={h} className={`px-5 py-3 font-semibold text-slate-500 dark:text-slate-500 text-[11px] uppercase tracking-widest ${i===3?"text-right":"text-left"}`}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {templates.map((t)=>(
                  <tr key={t._id||t.machineName} className="border-t border-slate-100 dark:border-white/[0.04] hover:bg-slate-50 dark:hover:bg-white/[0.02]">
                    <td className="px-5 py-3 font-semibold text-slate-900 dark:text-white">{t.name||"—"}</td>
                    <td className="px-5 py-3 font-mono text-[11px] text-slate-500">{t.machineName||"—"}</td>
                    <td className="px-5 py-3 text-slate-500">{t.order??0}</td>
                    <td className="px-5 py-3">
                      <div className="flex gap-1.5 justify-end">
                        <button type="button" onClick={()=>startEdit(t)} className="w-8 h-8 rounded-lg border border-white/[0.08] text-slate-400 hover:border-violet-500/40 hover:text-violet-400 hover:bg-violet-500/10 flex items-center justify-center transition-colors"><Pencil className="w-3.5 h-3.5" /></button>
                        <button type="button" onClick={()=>handleDelete(t)} disabled={t.machineName==="elegance"} className="w-8 h-8 rounded-lg border border-white/[0.08] text-slate-400 hover:border-rose-500/40 hover:text-rose-400 hover:bg-rose-500/10 flex items-center justify-center transition-colors disabled:opacity-30 disabled:pointer-events-none"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
