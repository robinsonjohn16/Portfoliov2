'use client';

import { useState, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { X, Link2, Globe, Twitter, Linkedin, Facebook, MessageCircle, Mail } from "lucide-react";
import { getPortfolioSubdomainUrl } from "@/lib/portfolio-url";
import { APP_CONFIG } from "@/lib/config";

const seenKey = (userId) => `portfolify_welcomed_${userId}`;
const brandName = (APP_CONFIG.appName || "Portfolify").replace(/\.io$/i, "");

const AVATARS = [
  { initials: "A", gradient: "from-violet-400 to-purple-500" },
  { initials: "R", gradient: "from-pink-400 to-rose-500" },
  { initials: "S", gradient: "from-blue-400 to-indigo-500" },
  { initials: "K", gradient: "from-amber-400 to-orange-500" },
];

function formatCount(n, { plus = false } = {}) {
  if (!n || n < 1) return null;
  const suffix = plus && n >= 1000 ? "+" : "";
  if (n < 1000) return String(n);
  if (n < 10000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}K${suffix}`;
  if (n < 1000000) return `${Math.floor(n / 1000)}K${suffix}`;
  return `${(n / 1000000).toFixed(1).replace(/\.0$/, "")}M${suffix}`;
}

function openShare(url) {
  window.open(url, "_blank", "noopener,noreferrer,width=600,height=520");
}

const socialBtn =
  "w-11 h-11 rounded-[14px] builder-glass text-muted hover:text-ink hover:border-accent/40 flex items-center justify-center transition-colors active:scale-95 cursor-pointer pointer-events-auto";

export default function WelcomePopup({ user, primaryPortfolio }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [creatorCount, setCreatorCount] = useState(null);
  const [mounted, setMounted] = useState(false);

  const portfolioUrl = primaryPortfolio?.slug
    ? getPortfolioSubdomainUrl(primaryPortfolio.slug)
    : null;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!user?.id) return;
    if (!localStorage.getItem(seenKey(user.id))) {
      const t = setTimeout(() => setOpen(true), 800);
      return () => clearTimeout(t);
    }
  }, [user?.id]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    fetch("/api/stats/creators")
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled && typeof data?.count === "number") {
          setCreatorCount(data.count);
        }
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [open]);

  // Lock body scroll while open so underlying shell doesn't steal interaction feel
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const dismiss = useCallback(() => {
    if (user?.id) localStorage.setItem(seenKey(user.id), "1");
    setOpen(false);
  }, [user?.id]);

  const shareUrl = portfolioUrl || (typeof window !== "undefined" ? window.location.origin : "");
  const shareTitle = `${user?.name || "My"} Portfolio`;
  const shareText = `Check out my portfolio — ${shareTitle}`;

  const handleCopy = useCallback(async () => {
    const url = portfolioUrl || window.location.origin;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch { /* clipboard denied */ }
  }, [portfolioUrl]);

  const socials = [
    {
      id: "x",
      label: "Share on X",
      icon: Twitter,
      onClick: () => openShare(`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`),
    },
    {
      id: "linkedin",
      label: "Share on LinkedIn",
      icon: Linkedin,
      onClick: () => openShare(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`),
    },
    {
      id: "facebook",
      label: "Share on Facebook",
      icon: Facebook,
      onClick: () => openShare(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`),
    },
    {
      id: "whatsapp",
      label: "Share on WhatsApp",
      icon: MessageCircle,
      onClick: () => openShare(`https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`),
    },
    {
      id: "email",
      label: "Share via Email",
      icon: Mail,
      onClick: () => {
        window.location.href = `mailto:?subject=${encodeURIComponent(shareTitle)}&body=${encodeURIComponent(`${shareText}\n\n${shareUrl}`)}`;
      },
    },
  ];

  const countLabel = formatCount(creatorCount, { plus: true });
  const overflowLabel = creatorCount && creatorCount > AVATARS.length
    ? `+${formatCount(Math.max(creatorCount - AVATARS.length, 0))}`
    : null;

  if (!mounted) return null;

  // Portal to body so dashboard overflow/stacking can't swallow clicks.
  // Only paint when open — a permanent full-screen shell was blanking the app.
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="welcome-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="builder-glass-scope fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/45 dark:bg-black/65 backdrop-blur-md cursor-default"
          onClick={(e) => {
            if (e.target === e.currentTarget) dismiss();
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
            className="builder-card relative w-full max-w-[860px] overflow-hidden shadow-xl"
            style={{ maxHeight: "95vh" }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="welcome-popup-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={dismiss}
              aria-label="Close"
              className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full builder-glass text-muted hover:text-ink flex items-center justify-center transition-colors cursor-pointer pointer-events-auto"
            >
              <X className="w-4 h-4 pointer-events-none" />
            </button>

            <div className="flex flex-col md:flex-row min-h-0">
              {/* Left */}
              <div className="flex-1 flex flex-col px-7 pt-8 pb-6 md:px-9 md:pt-9 md:pb-7 min-w-0 relative z-10">
                <div className="inline-flex items-center gap-2 self-start px-3 py-1.5 rounded-full builder-glass mb-5">
                  <span className="text-[14px] leading-none" aria-hidden>🎉</span>
                  <span className="text-[12.5px] font-semibold text-accent tracking-tight">
                    You&apos;re all set!
                  </span>
                </div>

                <h2
                  id="welcome-popup-title"
                  className="text-[30px] md:text-[34px] font-bold text-ink leading-[1.15] tracking-tight"
                >
                  Spread the word.
                </h2>
                <p className="text-[30px] md:text-[34px] font-bold text-accent leading-[1.15] tracking-tight mt-0.5 mb-4">
                  Inspire the world.
                </p>

                <p className="text-[14px] text-muted leading-relaxed mb-6 max-w-[38ch]">
                  Your portfolio is live and ready to shine. Share it with the world and let your work create the impact it deserves.
                </p>

                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted/80 mb-2.5 px-0.5">
                  Share on
                </p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {socials.map(({ id, label, icon: Icon, onClick }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={onClick}
                      aria-label={label}
                      title={label}
                      className={socialBtn}
                    >
                      <Icon className="w-[17px] h-[17px] pointer-events-none" />
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-3 mb-3">
                  <div className="flex-1 h-px bg-border" />
                  <span className="text-[11px] font-semibold text-muted tracking-widest">OR</span>
                  <div className="flex-1 h-px bg-border" />
                </div>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="w-full h-[46px] rounded-[14px] builder-glass text-ink hover:text-accent font-semibold text-[13.5px] flex items-center justify-center gap-2 transition-colors cursor-pointer pointer-events-auto"
                >
                  <Link2 className="w-4 h-4 pointer-events-none" />
                  {copied ? "Link copied" : "Copy portfolio link"}
                </button>

                <div className="flex items-center gap-3 mt-auto pt-6">
                  <Globe className="w-4 h-4 text-muted shrink-0" />
                  <div className="flex -space-x-2">
                    {AVATARS.map((av, i) => (
                      <div
                        key={i}
                        className={`w-7 h-7 rounded-full bg-gradient-to-br ${av.gradient} border-2 border-white dark:border-[#1a1f35] flex items-center justify-center text-white text-[9px] font-bold shrink-0`}
                      >
                        {av.initials}
                      </div>
                    ))}
                    {overflowLabel && (
                      <div className="w-7 h-7 rounded-full builder-glass border-2 border-white dark:border-[#1a1f35] flex items-center justify-center text-muted text-[8px] font-bold shrink-0">
                        {overflowLabel}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[12px] font-semibold text-ink leading-tight truncate">
                      {countLabel
                        ? `Join ${countLabel} creators`
                        : "Join creators worldwide"}
                    </p>
                    <p className="text-[11px] text-muted leading-tight truncate">
                      building on {brandName}
                    </p>
                  </div>
                </div>
              </div>

              {/* Right visual */}
              <div className="hidden md:flex w-[340px] shrink-0 items-center justify-center relative overflow-hidden border-l border-border bg-subtle/80 pointer-events-none">
                <div className="absolute inset-0 bg-gradient-to-br from-accent/10 via-transparent to-violet-500/10 dark:from-accent/15 dark:to-violet-500/10" />
                <div className="absolute top-10 right-6 w-28 h-28 rounded-full bg-accent/15 blur-3xl" />
                <div className="absolute bottom-10 left-4 w-24 h-24 rounded-full bg-violet-400/15 dark:bg-violet-400/10 blur-3xl" />
                <img
                  src="/first_popup_globe.png"
                  alt=""
                  className="relative z-10 w-full h-full object-contain p-5 dark:opacity-90"
                  draggable={false}
                />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
