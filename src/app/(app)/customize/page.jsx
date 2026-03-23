'use client';
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Settings, Layout, Type, Palette, Image as ImageIcon, Check, ArrowRight, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { getTemplateById } from "@/lib/templates";

const defaultTemplate = { name: "Custom Template", image: "https://picsum.photos/seed/custom/800/600" };

export default function CustomizePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const templateId = searchParams.get("template");
  const templateFromId = getTemplateById(templateId);
  const template = templateFromId ?? defaultTemplate;

  const [activeTab, setActiveTab] = useState("layout");

  const tabs = [
    { id: "layout", icon: Layout, label: "Layout" },
    { id: "typography", icon: Type, label: "Typography" },
    { id: "colors", icon: Palette, label: "Colors" },
    { id: "media", icon: ImageIcon, label: "Media" },
    { id: "advanced", icon: Settings, label: "Advanced" },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex-1 flex flex-col md:flex-row h-[calc(100vh-4rem)] overflow-hidden bg-zinc-50"
    >
      {/* Sidebar Controls */}
      <div className="w-full md:w-80 bg-white border-r border-zinc-200 flex flex-col h-full z-10 shadow-sm">
        <div className="p-4 border-b border-zinc-200 flex items-center justify-between">
          <button 
            onClick={() => router.push("/templates")}
            className="flex items-center text-sm font-medium text-zinc-500 hover:text-zinc-900 transition-colors"
          >
            <ChevronLeft className="w-4 h-4 mr-1" /> Back
          </button>
          <span className="text-xs font-medium px-2 py-1 bg-zinc-100 rounded-md text-zinc-600">
            {template.name}
          </span>
        </div>

        <div className="flex border-b border-zinc-200 overflow-x-auto hide-scrollbar">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex flex-col items-center justify-center py-3 px-2 min-w-[64px] transition-colors ${
                activeTab === tab.id 
                  ? "text-zinc-900 border-b-2 border-zinc-900 bg-zinc-50/50" 
                  : "text-zinc-400 hover:text-zinc-600 hover:bg-zinc-50/50"
              }`}
            >
              <tab.icon className="w-4 h-4 mb-1" />
              <span className="text-[10px] font-medium uppercase tracking-wider">{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="space-y-8"
            >
              {activeTab === "layout" && (
                <div className="space-y-6">
                  <div>
                    <h4 className="text-sm font-medium text-zinc-900 mb-3">Section Order</h4>
                    <div className="space-y-2">
                      {["Hero", "About", "Experience", "Projects", "Contact"].map((item) => (
                        <div key={item} className="flex items-center justify-between p-3 bg-zinc-50 border border-zinc-200 rounded-lg cursor-grab active:cursor-grabbing hover:border-zinc-300">
                          <span className="text-sm text-zinc-700">{item}</span>
                          <Layout className="w-4 h-4 text-zinc-400" />
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-zinc-900 mb-3">Spacing</h4>
                    <input type="range" className="w-full accent-zinc-900" />
                  </div>
                </div>
              )}

              {activeTab === "typography" && (
                <div className="space-y-6">
                  <div>
                    <h4 className="text-sm font-medium text-zinc-900 mb-3">Heading Font</h4>
                    <select className="w-full p-2.5 bg-zinc-50 border border-zinc-200 rounded-lg text-sm outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900">
                      <option>Inter</option>
                      <option>Space Grotesk</option>
                      <option>Playfair Display</option>
                      <option>Outfit</option>
                    </select>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-zinc-900 mb-3">Body Font</h4>
                    <select className="w-full p-2.5 bg-zinc-50 border border-zinc-200 rounded-lg text-sm outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900">
                      <option>Inter</option>
                      <option>Roboto</option>
                      <option>System UI</option>
                    </select>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-zinc-900 mb-3">Base Size</h4>
                    <div className="flex items-center gap-4">
                      <span className="text-xs text-zinc-500">A</span>
                      <input type="range" className="flex-1 accent-zinc-900" />
                      <span className="text-lg text-zinc-500">A</span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "colors" && (
                <div className="space-y-6">
                  <div>
                    <h4 className="text-sm font-medium text-zinc-900 mb-3">Theme Preset</h4>
                    <div className="grid grid-cols-3 gap-2">
                      {["#0a0a0a", "#2563eb", "#10b981", "#f43f5e", "#8b5cf6", "#f59e0b"].map((color) => (
                        <button 
                          key={color}
                          className="h-10 rounded-lg border border-zinc-200 flex items-center justify-center transition-transform hover:scale-105"
                          style={{ backgroundColor: color }}
                        >
                          {color === "#0a0a0a" && <Check className="w-4 h-4 text-white" />}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-zinc-900 mb-3">Background</h4>
                    <div className="flex gap-2">
                      <button className="flex-1 py-2 border-2 border-zinc-900 rounded-lg text-sm font-medium">Light</button>
                      <button className="flex-1 py-2 border border-zinc-200 rounded-lg text-sm font-medium text-zinc-500 hover:border-zinc-300">Dark</button>
                    </div>
                  </div>
                </div>
              )}

              {(activeTab === "media" || activeTab === "advanced") && (
                <div className="flex flex-col items-center justify-center h-40 text-center">
                  <Settings className="w-8 h-8 text-zinc-300 mb-3" />
                  <p className="text-sm text-zinc-500">More options available in the full editor.</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="p-4 border-t border-zinc-200 bg-zinc-50">
          <Button 
            className="w-full"
            onClick={() => router.push("/dashboard")}
          >
            Publish Portfolio <ArrowRight className="ml-2 w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Preview Area */}
      <div className="flex-1 p-4 md:p-8 overflow-y-auto bg-zinc-100/50 flex items-center justify-center">
        <div className="w-full max-w-4xl bg-white rounded-2xl shadow-2xl shadow-zinc-200/50 overflow-hidden border border-zinc-200 aspect-[16/10] flex flex-col relative">
          {/* Browser Chrome */}
          <div className="h-10 bg-zinc-100 border-b border-zinc-200 flex items-center px-4 gap-2">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-400"></div>
              <div className="w-3 h-3 rounded-full bg-indigo-400"></div>
              <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
            </div>
            <div className="mx-auto bg-white px-3 py-1 rounded-md text-xs text-zinc-400 font-medium border border-zinc-200 shadow-sm flex items-center gap-2">
              <span className="text-zinc-300">https://</span>
              <span className="text-zinc-800">yourname.foliocraft.com</span>
            </div>
          </div>
          
          {/* Preview Content */}
          <div className="flex-1 overflow-y-auto relative">
            <img 
              src={template.image} 
              alt="Preview" 
              className="w-full object-cover opacity-50 blur-sm absolute inset-0 h-full"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 flex items-center justify-center flex-col p-8 text-center z-10 bg-white/80 backdrop-blur-sm">
              <h2 className="font-display text-4xl font-bold text-zinc-900 mb-4">Live Preview</h2>
              <p className="text-zinc-600 max-w-md">
                This is a live preview of your portfolio. Changes made in the sidebar will reflect here instantly.
              </p>
              <div className="mt-8 p-6 bg-white rounded-xl shadow-lg border border-zinc-100 max-w-sm w-full">
                <div className="w-16 h-16 bg-zinc-200 rounded-full mx-auto mb-4"></div>
                <div className="h-4 bg-zinc-200 rounded w-3/4 mx-auto mb-2"></div>
                <div className="h-3 bg-zinc-100 rounded w-1/2 mx-auto"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

