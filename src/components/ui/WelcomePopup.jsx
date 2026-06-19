'use client';

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Send, Link2, Globe } from "lucide-react";
import { getPortfolioSubdomainUrl } from "@/lib/portfolio-url";

const seenKey = (userId) => `portfolify_welcomed_${userId}`;

const AVATARS = [
  { initials: "A", gradient: "from-violet-400 to-purple-500" },
  { initials: "R", gradient: "from-pink-400 to-rose-500" },
  { initials: "S", gradient: "from-blue-400 to-indigo-500" },
  { initials: "K", gradient: "from-amber-400 to-orange-500" },
];

export default function WelcomePopup({ user, primaryPortfolio }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const portfolioUrl = primaryPortfolio?.slug
    ? getPortfolioSubdomainUrl(primaryPortfolio.slug)
    : null;

  useEffect(() => {
    if (!user?.id) return;
    if (!localStorage.getItem(seenKey(user.id))) {
      // Small delay so dashboard content loads first
      const t = setTimeout(() => setOpen(true), 800);
      return () => clearTimeout(t);
    }
  }, [user?.id]);

  const dismiss = useCallback(() => {
    if (user?.id) localStorage.setItem(seenKey(user.id), "1");
    setOpen(false);
  }, [user?.id]);

  const handleShare = useCallback(async () => {
    const url = portfolioUrl || window.location.origin;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${user?.name || "My"} Portfolio`, url });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch { /* user cancelled */ }
  }, [portfolioUrl, user?.name]);

  const handleCopy = useCallback(async () => {
    const url = portfolioUrl || window.location.origin;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch { /* clipboard denied */ }
  }, [portfolioUrl]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[999] flex items-center justify-center p-4"
          style={{ background: "rgba(15, 10, 30, 0.55)", backdropFilter: "blur(6px)" }}
          onClick={(e) => { if (e.target === e.currentTarget) dismiss(); }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 20 }}
            transition={{ type: "spring", damping: 26, stiffness: 300 }}
            className="relative bg-white rounded-[28px] shadow-2xl w-full max-w-[880px] overflow-hidden"
            style={{ maxHeight: "95vh" }}
          >
            {/* Close */}
            <button
              onClick={dismiss}
              aria-label="Close"
              className="absolute top-5 right-5 z-20 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col md:flex-row">

              {/* ── LEFT PANEL ── */}
              <div className="flex-1 flex flex-col px-8 pt-9 pb-7 md:px-10 md:pt-10 md:pb-8">

                {/* Badge */}
                <div className="inline-flex items-center gap-2 self-start px-3.5 py-1.5 rounded-full bg-violet-50 border border-violet-100 mb-6">
                  <span className="text-[15px] leading-none">🎉</span>
                  <span className="text-[13px] font-semibold text-violet-700 tracking-tight">You're all set!</span>
                </div>

                {/* Headline */}
                <h2 className="text-[36px] md:text-[40px] font-black text-slate-900 leading-[1.1] tracking-tight">
                  Spread the word.
                </h2>
                <h2
                  className="text-[36px] md:text-[40px] font-black leading-[1.1] tracking-tight mt-0.5 mb-5"
                  style={{
                    background: "linear-gradient(90deg, #7c3aed 0%, #a855f7 45%, #ec4899 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}
                >
                  Inspire the world.
                </h2>

                {/* Subtitle */}
                <p className="text-[14.5px] text-slate-500 leading-[1.65] mb-7">
                  Your portfolio is live and ready to shine ✨<br />
                  Share it with the world and let your work<br />
                  create the impact it deserves.
                </p>

                {/* Referral box */}
                <div className="flex items-start gap-3.5 px-4 py-3.5 rounded-2xl border border-slate-200 bg-slate-50/80 mb-5">
                  <span className="text-[22px] shrink-0 mt-0.5">🎁</span>
                  <p className="text-[13px] text-slate-600 leading-relaxed">
                    For every creator you invite,{" "}
                    <br className="hidden sm:block" />
                    you both get{" "}
                    <span className="font-bold text-violet-600">1 month of Pro free!</span>{" "}🎉
                  </p>
                </div>

                {/* Share button */}
                <button
                  onClick={handleShare}
                  className="w-full h-[52px] rounded-2xl bg-violet-600 hover:bg-violet-700 active:scale-[0.98] text-white font-bold text-[15px] flex items-center justify-center gap-2.5 transition-all shadow-lg shadow-violet-500/25 mb-3"
                >
                  <Send className="w-4 h-4" />
                  Share My Portfolio
                </button>

                {/* OR */}
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex-1 h-px bg-slate-200" />
                  <span className="text-[12px] font-semibold text-slate-400 tracking-widest">OR</span>
                  <div className="flex-1 h-px bg-slate-200" />
                </div>

                {/* Copy button */}
                <button
                  onClick={handleCopy}
                  className="w-full h-[48px] rounded-2xl border border-slate-200 hover:border-violet-300 bg-white hover:bg-violet-50 text-slate-700 hover:text-violet-700 font-semibold text-[14px] flex items-center justify-center gap-2 transition-all"
                >
                  <Link2 className="w-4 h-4" />
                  {copied ? "Link Copied! ✓" : "Copy My Portfolio Link"}
                </button>

                {/* Social proof */}
                <div className="flex items-center justify-between mt-auto pt-7 gap-4">
                  <div className="flex items-center gap-3">
                    <Globe className="w-4 h-4 text-slate-400 shrink-0" />
                    <div className="flex -space-x-2">
                      {AVATARS.map((av, i) => (
                        <div
                          key={i}
                          className={`w-[30px] h-[30px] rounded-full bg-gradient-to-br ${av.gradient} border-2 border-white flex items-center justify-center text-white text-[10px] font-bold shrink-0`}
                        >
                          {av.initials}
                        </div>
                      ))}
                      <div className="w-[30px] h-[30px] rounded-full bg-slate-200 border-2 border-white flex items-center justify-center text-slate-600 text-[9px] font-bold shrink-0">
                        +9K
                      </div>
                    </div>
                    <div className="min-w-0">
                      <p className="text-[12px] font-bold text-slate-800 leading-tight whitespace-nowrap">Join 10,000+ creators</p>
                      <p className="text-[11px] text-slate-400 leading-tight">who are building their brand on Portfolia</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* ── RIGHT PANEL — Globe ── */}
              <div
                className="hidden md:flex w-[360px] shrink-0 items-center justify-center relative overflow-hidden"
                style={{
                  background: "linear-gradient(135deg, #f5f3ff 0%, #ede9fe 40%, #fdf2f8 100%)",
                }}
              >
                {/* Soft blobs for depth */}
                <div className="absolute top-8 right-8 w-32 h-32 bg-violet-200/40 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-8 left-4 w-24 h-24 bg-pink-200/30 rounded-full blur-3xl pointer-events-none" />

                <img
                  src="/first_popup_globe.png"
                  alt="Global creator community"
                  className="relative z-10 w-full h-full object-contain p-4"
                  draggable={false}
                />
              </div>

            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
