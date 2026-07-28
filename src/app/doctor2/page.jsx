"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Shield,
  Clock,
  Star,
  Check,
  Facebook,
  Instagram,
  Linkedin,
  Plus,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Assets                                                             */
/* ------------------------------------------------------------------ */

const IMG = {
  doctor:
    "https://images.unsplash.com/photo-1622253692010-333f2da5831c?w=900&q=90",
  doctorBlue:
    "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=800&q=90",
  doctorScrubs:
    "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=700&q=80",
  service1:
    "https://images.unsplash.com/photo-1606811841689-23dfddce3e95?w=700&q=80",
  service2:
    "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=700&q=80",
  service3:
    "https://images.unsplash.com/photo-1609840114035-3c981b782dfe?w=700&q=80",
  contact:
    "https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?w=900&q=80",
  case1:
    "https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=600&q=80",
  case2:
    "https://images.unsplash.com/photo-1606811971618-4486d14f3f99?w=600&q=80",
  article1:
    "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=700&q=80",
  article2:
    "https://images.unsplash.com/photo-1606811841689-23dfddce3e95?w=700&q=80",
  article3:
    "https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=700&q=80",
  faq: "https://images.unsplash.com/photo-1537368910025-70034834d5a5?w=700&q=80",
  cta: "https://images.unsplash.com/photo-1622253692010-333f2da5831c?w=700&q=90",
  pricing:
    "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=700&q=90",
};

const SOFT = "#e8f0fe";
const SOFT2 = "#eef4ff";
const BLUE = "#2563eb";

/* ------------------------------------------------------------------ */
/*  Motion helpers                                                     */
/* ------------------------------------------------------------------ */

const ease = [0.22, 1, 0.36, 1];

const fadeUp = {
  hidden: { opacity: 0, y: 36 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: i * 0.08, ease },
  }),
};

const fadeIn = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.6, ease } },
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.92 },
  show: (i = 0) => ({
    opacity: 1,
    scale: 1,
    transition: { duration: 0.65, delay: i * 0.1, ease },
  }),
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
};

function Reveal({ children, className = "", variants = fadeUp, delay = 0, as: Tag = motion.div }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px 0px" });
  return (
    <Tag
      ref={ref}
      className={className}
      variants={variants}
      initial="hidden"
      animate={inView ? "show" : "hidden"}
      custom={delay}
    >
      {children}
    </Tag>
  );
}

function SectionReveal({ children, className = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px 0px" });
  return (
    <motion.div
      ref={ref}
      className={className}
      variants={stagger}
      initial="hidden"
      animate={inView ? "show" : "hidden"}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Icons / small UI                                                   */
/* ------------------------------------------------------------------ */

function XIcon({ className = "h-3 w-3" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.792l7.72-8.835L1.254 2.25H8.08l4.253 5.622L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z" />
    </svg>
  );
}

function SocialIcon({ children }) {
  return (
    <motion.span
      whileHover={{ y: -2, scale: 1.08 }}
      whileTap={{ scale: 0.95 }}
      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#2563eb] text-white"
    >
      {children}
    </motion.span>
  );
}

function SocialRow({ className = "" }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <SocialIcon>
        <XIcon className="h-3 w-3" />
      </SocialIcon>
      <SocialIcon>
        <Facebook className="h-3.5 w-3.5" fill="currentColor" strokeWidth={0} />
      </SocialIcon>
      <SocialIcon>
        <Linkedin className="h-3.5 w-3.5" fill="currentColor" strokeWidth={0} />
      </SocialIcon>
      <SocialIcon>
        <Instagram className="h-3.5 w-3.5" strokeWidth={2} />
      </SocialIcon>
    </div>
  );
}

function LogoMark() {
  return (
    <div className="flex items-center gap-2">
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#2563eb] text-white">
        <Plus className="h-3.5 w-3.5" strokeWidth={2.8} />
      </span>
      <span className="text-[13px] font-bold tracking-tight text-slate-900">
        Dr. James
      </span>
    </div>
  );
}

function PillButton({ children, className = "", dark = true }) {
  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.03, y: -1 }}
      whileTap={{ scale: 0.97 }}
      className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-[12px] font-semibold transition ${
        dark
          ? "bg-[#2563eb] text-white shadow-md shadow-blue-500/20 hover:bg-blue-700"
          : "border border-slate-300/80 bg-white/70 text-slate-800 hover:bg-white"
      } ${className}`}
    >
      {children}
      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.4} />
    </motion.button>
  );
}

function SectionHead({ title, action }) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4">
      <motion.h2 variants={fadeUp} className="text-[28px] font-bold leading-tight tracking-tight text-slate-900 sm:text-[32px]">
        {title}
      </motion.h2>
      {action && (
        <motion.div variants={fadeUp}>
          <PillButton>{action}</PillButton>
        </motion.div>
      )}
    </div>
  );
}

/** Soft 3D tooth illustration via CSS + SVG */
function ToothGraphic({ className = "", flip = false }) {
  return (
    <motion.div
      className={`pointer-events-none select-none ${className}`}
      animate={{ y: [0, -10, 0], rotate: flip ? [0, -3, 0] : [0, 3, 0] }}
      transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      style={{ transform: flip ? "scaleX(-1)" : undefined }}
    >
      <svg viewBox="0 0 120 140" className="h-full w-full drop-shadow-xl">
        <defs>
          <linearGradient id="toothGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="45%" stopColor="#e8f0fe" />
            <stop offset="100%" stopColor="#93c5fd" />
          </linearGradient>
          <linearGradient id="toothShine" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.9)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>
        <path
          d="M60 8C38 8 22 26 22 48c0 14 6 26 12 42 4 12 6 28 4 40 0 4 3 6 7 5 5-1 8-6 9-14 1-6 2-14 6-14s5 8 6 14c1 8 4 13 9 14 4 1 7-1 7-5-2-12 0-28 4-40 6-16 12-28 12-42C98 26 82 8 60 8z"
          fill="url(#toothGrad)"
          stroke="rgba(147,197,253,0.5)"
          strokeWidth="1.5"
        />
        <ellipse cx="48" cy="36" rx="14" ry="18" fill="url(#toothShine)" opacity="0.7" />
      </svg>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */

const NAV_LINKS = ["Home", "About", "Blog", "Services"];

const WHY_FEATURES = [
  {
    title: "Advanced Dental Technology",
    desc: "Using the latest tools and digital equipment to ensure accurate diagnoses and painless, efficient treatments.",
    Icon: Shield,
  },
  {
    title: "Emergency Dental Support",
    desc: "Fast, reliable care when you need it most — because dental pain shouldn't wait.",
    Icon: Clock,
  },
  {
    title: "Trusted by Happy Patients",
    desc: "Hundreds of satisfied patients who continue to smile brighter with our dedicated care.",
    Icon: Star,
  },
];

const SERVICES = [
  {
    title: "General Checkup",
    img: IMG.service1,
  },
  {
    title: "Cavity Treatment",
    img: IMG.service2,
  },
  {
    title: "Teeth Whitening",
    img: IMG.service3,
  },
];

const TESTIMONIALS = [
  {
    name: "Mr John",
    role: "Patient",
    quote:
      "Dr. James made my root canal absolutely painless. His calm attitude and clear explanations helped me feel comfortable throughout.",
    avatar: "https://randomuser.me/api/portraits/men/32.jpg",
  },
  {
    name: "Michael L.",
    role: "Dental Patient",
    quote:
      "From teeth whitening to regular cleaning — every visit feels professional and genuinely caring.",
    avatar: "https://randomuser.me/api/portraits/men/45.jpg",
  },
  {
    name: "Michael L.",
    role: "Dental Patient",
    quote:
      "I used to fear dental visits, but Dr. James completely changed that. Highly recommend!",
    avatar: "https://randomuser.me/api/portraits/men/22.jpg",
  },
];

const FEATURES_PLAN = [
  "Comprehensive dental check-up",
  "Professional teeth cleaning & polishing",
  "X-ray and oral health assessment",
  "Personalized treatment recommendations",
  "Follow-up consultation",
];

const CASE_STUDIES = [
  {
    name: "Sami M.",
    concern: "Tooth loss...",
    img: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=500&q=80",
  },
  {
    name: "David P.",
    concern: "Tooth staining...",
    img: "https://images.unsplash.com/photo-1622253692010-333f2da5831c?w=500&q=80",
  },
];

const FAQS = [
  {
    q: "How often should I visit the dentist?",
    a: "Most patients should visit every 6 months for a routine checkup and cleaning. Those with ongoing treatment plans may need more frequent visits.",
  },
  {
    q: "Do dental treatments hurt?",
    a: "Modern anaesthesia and techniques keep procedures comfortable. Dr. James prioritises pain-free care at every step.",
  },
  {
    q: "Do you accept insurance or offer payment plans?",
    a: "Yes — we work with major insurers and offer flexible payment plans for larger treatments.",
  },
];

const ARTICLES = [
  {
    title: "How Invisalign Helped Transform My Smile",
    img: IMG.article1,
  },
  {
    title: "Why Regular Cleanings Matter More Than You Think",
    img: IMG.article2,
  },
  {
    title: "Women's Health & Hormones: What Every Patient Should Know",
    img: IMG.article3,
  },
];

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function DoctorJamesPortfolio() {
  const [openFaq, setOpenFaq] = useState(0);
  const [activeNav, setActiveNav] = useState(0);
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const nextTestimonial = () =>
    setTestimonialIdx((i) => (i + 1) % TESTIMONIALS.length);
  const prevTestimonial = () =>
    setTestimonialIdx((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);

  return (
    <div
      className="min-h-screen overflow-x-hidden bg-white font-sans text-slate-900 antialiased"
      style={{ fontFamily: "var(--font-plus-jakarta), system-ui, sans-serif" }}
    >
      {/* ============================= HERO ============================= */}
      <section
        className="relative overflow-hidden"
        style={{
          background:
            "linear-gradient(180deg, #eaf1ff 0%, #f0f5ff 40%, #f8faff 70%, #ffffff 100%)",
        }}
      >
        {/* ambient orbs */}
        <motion.div
          className="pointer-events-none absolute left-[15%] top-[30%] h-[280px] w-[280px] rounded-full blur-3xl"
          style={{ background: "rgba(147,197,253,0.35)" }}
          animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0.6, 0.4] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="pointer-events-none absolute right-[10%] top-[20%] h-[320px] w-[320px] rounded-full blur-3xl"
          style={{ background: "rgba(191,219,254,0.4)" }}
          animate={{ scale: [1.1, 1, 1.1], opacity: [0.5, 0.35, 0.5] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        />

        <div className="relative mx-auto max-w-[1180px] px-5 pb-20 pt-5 sm:px-8 lg:px-10">
          {/* Navbar */}
          <motion.header
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease }}
            className="relative z-30 flex items-center justify-between gap-3"
          >
            <div className="rounded-full border border-white/80 bg-white/70 px-3.5 py-2 shadow-sm backdrop-blur">
              <LogoMark />
            </div>

            <nav className="hidden items-center gap-0.5 rounded-full border border-white/80 bg-white/60 p-1 shadow-sm backdrop-blur md:flex">
              {NAV_LINKS.map((link, i) => (
                <button
                  key={link}
                  type="button"
                  onClick={() => setActiveNav(i)}
                  className={`rounded-full px-5 py-2 text-[12px] font-medium transition-all duration-300 ${
                    activeNav === i
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {link}
                </button>
              ))}
            </nav>

            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="rounded-full border border-slate-200/90 bg-white/70 px-5 py-2.5 text-[12px] font-semibold text-slate-800 shadow-sm backdrop-blur transition hover:bg-white"
            >
              Contact Me
            </motion.button>
          </motion.header>

          {/* Hero content */}
          <div className="relative mt-10 flex flex-col items-center lg:mt-6">
            {/* Giant JAMES watermark */}
            <motion.h1
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, ease, delay: 0.15 }}
              className="pointer-events-none absolute left-1/2 top-[8%] z-0 -translate-x-1/2 select-none text-center text-[22vw] font-extrabold leading-none tracking-tighter text-white/90 sm:top-[2%] sm:text-[160px] lg:text-[200px]"
              style={{
                textShadow: "0 4px 40px rgba(147,197,253,0.25)",
                WebkitTextStroke: "1px rgba(191,219,254,0.35)",
              }}
            >
              James
            </motion.h1>

            {/* 3D teeth decorations */}
            <ToothGraphic className="absolute left-[4%] top-[18%] z-[5] hidden h-[140px] w-[120px] opacity-90 lg:block xl:left-[8%]" />
            <ToothGraphic
              flip
              className="absolute right-[4%] top-[22%] z-[5] hidden h-[160px] w-[140px] opacity-95 lg:block xl:right-[6%]"
            />

            {/* Doctor portrait */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease, delay: 0.2 }}
              className="relative z-10 mt-8"
            >
              <div
                className="absolute left-1/2 top-1/2 h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full sm:h-[420px] sm:w-[420px]"
                style={{
                  background:
                    "radial-gradient(circle, rgba(147,197,253,0.5) 0%, rgba(191,219,254,0.2) 50%, transparent 70%)",
                }}
              />
              <img
                src={IMG.doctor}
                alt="Dr. James"
                className="relative z-10 mx-auto h-[340px] w-[300px] rounded-[32px] object-cover object-top shadow-[0_24px_60px_rgba(37,99,235,0.18)] sm:h-[420px] sm:w-[360px]"
              />
            </motion.div>

            {/* Floating rating card — left */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, ease, delay: 0.55 }}
              className="relative z-20 mt-6 w-full max-w-[220px] rounded-[20px] bg-white p-4 shadow-[0_12px_40px_rgba(37,99,235,0.1)] sm:absolute sm:bottom-[18%] sm:left-[2%] sm:mt-0 lg:left-[6%] lg:bottom-[22%]"
            >
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-[22px] font-extrabold text-slate-900">
                    4.9
                  </span>
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                  Recommended by leading clinics and patients alike.
                </p>
              </motion.div>
            </motion.div>

            {/* Floating patients card — right */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, ease, delay: 0.65 }}
              className="relative z-20 mt-4 w-full max-w-[200px] rounded-[20px] bg-white p-3.5 shadow-[0_12px_40px_rgba(37,99,235,0.1)] sm:absolute sm:bottom-[28%] sm:right-[2%] sm:mt-0 lg:right-[6%] lg:bottom-[32%]"
            >
              <motion.div
                animate={{ y: [0, -5, 0] }}
                transition={{
                  duration: 4.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 0.5,
                }}
              >
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-2">
                    {[12, 32, 45].map((n) => (
                      <img
                        key={n}
                        src={`https://randomuser.me/api/portraits/men/${n}.jpg`}
                        alt=""
                        className="h-6 w-6 rounded-full border-2 border-white object-cover"
                      />
                    ))}
                  </div>
                  <div>
                    <p className="text-[13px] font-bold leading-none text-slate-900">
                      10k+
                    </p>
                    <p className="mt-0.5 text-[9px] text-slate-500">
                      Satisfied Patients
                    </p>
                  </div>
                </div>
              </motion.div>
            </motion.div>

            {/* Intro text + CTA */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease, delay: 0.45 }}
              className="relative z-20 mt-8 text-center"
            >
              <p className="text-[13px] font-medium text-slate-500">
                Hey This is
              </p>
              <h2 className="mt-1 text-[36px] font-extrabold tracking-tight text-slate-900 sm:text-[44px]">
                Dr. James
              </h2>
              <p className="mt-1.5 text-[12px] font-medium text-slate-500">
                DDS — Cosmetic &amp; Family Dentistry Expert
              </p>
              <PillButton className="mt-5">Book An Appointment</PillButton>
            </motion.div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10">
        {/* ============================ WHY ME ============================ */}
        <section className="py-16 sm:py-20">
          <SectionReveal>
            <div className="mb-8 flex items-end justify-between gap-4">
              <motion.h2
                variants={fadeUp}
                className="text-[28px] font-bold tracking-tight text-slate-900 sm:text-[32px]"
              >
                Why Me?
              </motion.h2>
              <motion.div variants={fadeUp}>
                <PillButton>More About Me</PillButton>
              </motion.div>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.1fr_0.55fr_0.55fr]">
              {/* About text card */}
              <motion.div
                variants={fadeUp}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.3 }}
                className="rounded-[24px] p-7 sm:p-8"
                style={{ background: SOFT }}
              >
                <h3 className="text-[22px] font-bold tracking-tight text-slate-900 sm:text-[26px]">
                  Meet Dr. James
                </h3>
                <p className="mt-3 max-w-md text-[13px] leading-relaxed text-slate-500">
                  Dedicated To Providing Exceptional Dental Care With Compassion
                  And Trust — Ensuring Every Smile Receives The Attention It
                  Deserves.
                </p>
              </motion.div>

              {/* 10k card */}
              <motion.div
                variants={scaleIn}
                whileHover={{ y: -4, scale: 1.02 }}
                className="flex flex-col justify-between rounded-[24px] bg-white p-5 shadow-[0_8px_30px_rgba(37,99,235,0.08)] ring-1 ring-slate-100"
              >
                <div className="flex -space-x-2">
                  {[12, 32, 45, 68].map((n) => (
                    <img
                      key={n}
                      src={`https://randomuser.me/api/portraits/${n > 50 ? "women" : "men"}/${n}.jpg`}
                      alt=""
                      className="h-8 w-8 rounded-full border-2 border-white object-cover"
                    />
                  ))}
                </div>
                <div className="mt-6">
                  <p className="text-[28px] font-extrabold tracking-tight text-slate-900">
                    10k+
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Building confidence through every smile.
                  </p>
                </div>
              </motion.div>

              {/* 98% card */}
              <motion.div
                variants={scaleIn}
                custom={1}
                whileHover={{ y: -4, scale: 1.02 }}
                className="flex flex-col justify-between rounded-[24px] p-5"
                style={{ background: SOFT }}
              >
                <p className="text-[11px] font-medium text-slate-500">
                  Patient Satisfaction
                </p>
                <div className="mt-6">
                  <p className="text-[36px] font-extrabold tracking-tight text-slate-900">
                    98%
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Excellence reflected in every smile.
                  </p>
                </div>
              </motion.div>
            </div>

            {/* 3 feature cards */}
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {WHY_FEATURES.map(({ title, desc, Icon }, i) => (
                <motion.div
                  key={title}
                  variants={fadeUp}
                  custom={i}
                  whileHover={{ y: -6, boxShadow: "0 16px 40px rgba(37,99,235,0.1)" }}
                  className="rounded-[22px] p-6 transition-shadow"
                  style={{ background: SOFT }}
                >
                  <div className="mb-6 flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#2563eb] shadow-sm">
                    <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
                  </div>
                  <h3 className="text-[15px] font-bold text-slate-900">
                    {title}
                  </h3>
                  <p className="mt-2 text-[12px] leading-relaxed text-slate-500">
                    {desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </SectionReveal>
        </section>

        {/* =========================== SERVICES =========================== */}
        <section className="pb-16 sm:pb-20">
          <SectionReveal>
            <SectionHead title="My Services" action="See All Services" />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {SERVICES.map((s, i) => (
                <motion.div
                  key={s.title}
                  variants={fadeUp}
                  custom={i}
                  whileHover={{ y: -8 }}
                  className="group relative overflow-hidden rounded-[24px]"
                >
                  <img
                    src={s.img}
                    alt={s.title}
                    className="h-[280px] w-full object-cover transition-transform duration-700 group-hover:scale-105 sm:h-[300px]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 flex items-end justify-between p-5">
                    <p className="text-[16px] font-bold text-white drop-shadow">
                      {s.title}
                    </p>
                    <motion.span
                      whileHover={{ scale: 1.1, rotate: 12 }}
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2563eb] text-white shadow-lg shadow-blue-500/30"
                    >
                      <ArrowUpRight className="h-4 w-4" strokeWidth={2.4} />
                    </motion.span>
                  </div>
                </motion.div>
              ))}
            </div>
          </SectionReveal>
        </section>

        {/* ========================= TESTIMONIALS ========================= */}
        <section className="pb-16 sm:pb-20">
          <SectionReveal>
            <div className="mb-8 flex items-center justify-between gap-4">
              <motion.h2
                variants={fadeUp}
                className="max-w-[480px] text-[28px] font-bold leading-tight tracking-tight text-slate-900 sm:text-[32px]"
              >
                Professional Care,
                <br />
                Patient-Backed Trust
              </motion.h2>
              <motion.div variants={fadeUp} className="flex shrink-0 gap-2">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={prevTestimonial}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600"
                >
                  <ChevronLeft className="h-4 w-4" strokeWidth={2.2} />
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={nextTestimonial}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2563eb] text-white"
                >
                  <ChevronRight className="h-4 w-4" strokeWidth={2.2} />
                </motion.button>
              </motion.div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {TESTIMONIALS.map((t, i) => (
                <motion.div
                  key={`${t.name}-${i}`}
                  variants={fadeUp}
                  custom={i}
                  whileHover={{ y: -4 }}
                  className={`rounded-[22px] p-5 transition-all duration-500 ${
                    mounted && i === testimonialIdx
                      ? "ring-2 ring-blue-200"
                      : ""
                  }`}
                  style={{ background: SOFT }}
                >
                  <p className="text-[13px] leading-relaxed text-slate-600">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <div className="mt-5 flex items-center gap-2.5">
                    <img
                      src={t.avatar}
                      alt={t.name}
                      className="h-8 w-8 rounded-full object-cover"
                    />
                    <div>
                      <p className="text-[12px] font-bold leading-none text-slate-900">
                        {t.name}
                      </p>
                      <p className="mt-0.5 text-[10px] text-slate-500">
                        {t.role}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </SectionReveal>
        </section>

        {/* =========================== CONTACT ============================ */}
        <section className="pb-16 sm:pb-20">
          <SectionReveal>
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[0.95fr_1.05fr]">
              {/* Left info + image */}
              <motion.div variants={fadeUp} className="flex flex-col gap-5">
                <div
                  className="rounded-[24px] p-7 sm:p-8"
                  style={{ background: SOFT }}
                >
                  <h2 className="text-[28px] font-bold tracking-tight text-slate-900 sm:text-[32px]">
                    Contact Info
                  </h2>
                  <p className="mt-2 text-[13px] text-slate-500">
                    I&apos;m here to help with any questions or feedback about
                    me.
                  </p>
                  <SocialRow className="mt-5" />
                </div>
                <motion.img
                  whileHover={{ scale: 1.01 }}
                  transition={{ duration: 0.4 }}
                  src={IMG.contact}
                  alt="Dental consultation"
                  className="h-[260px] w-full rounded-[24px] object-cover sm:h-[280px]"
                />
              </motion.div>

              {/* Form */}
              <motion.div
                variants={fadeUp}
                className="rounded-[24px] p-6 sm:p-8"
                style={{ background: SOFT }}
              >
                <form
                  className="space-y-6"
                  onSubmit={(e) => e.preventDefault()}
                >
                  {[
                    { label: "NAME", type: "text", placeholder: "James Dawson" },
                    {
                      label: "E-MAIL",
                      type: "email",
                      placeholder: "hello@james.com",
                    },
                  ].map((f) => (
                    <div key={f.label}>
                      <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        {f.label}
                      </label>
                      <input
                        type={f.type}
                        placeholder={f.placeholder}
                        className="w-full rounded-xl border-0 bg-white/70 px-4 py-3 text-[13px] text-slate-700 placeholder:text-slate-400 shadow-sm transition focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-200"
                      />
                    </div>
                  ))}

                  <div>
                    <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      SERVICES
                    </label>
                    <div className="relative">
                      <select className="w-full appearance-none rounded-xl border-0 bg-white/70 px-4 py-3 text-[13px] text-slate-400 shadow-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-200">
                        <option>Select Your Service</option>
                        {SERVICES.map((s) => (
                          <option key={s.title}>{s.title}</option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      MESSAGE
                    </label>
                    <textarea
                      rows={3}
                      placeholder="I'd love to learn more about your services here?"
                      className="w-full resize-none rounded-xl border-0 bg-white/70 px-4 py-3 text-[13px] text-slate-700 placeholder:text-slate-400 shadow-sm transition focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-200"
                    />
                  </div>

                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full rounded-full bg-[#2563eb] py-3.5 text-[13px] font-semibold text-white shadow-md shadow-blue-500/20 transition hover:bg-blue-700"
                  >
                    Book An Appointment
                  </motion.button>
                </form>
              </motion.div>
            </div>
          </SectionReveal>
        </section>

        {/* =========================== PRICING ============================ */}
        <section className="pb-16 sm:pb-20">
          <SectionReveal>
            <div
              className="grid grid-cols-1 items-stretch gap-0 overflow-hidden rounded-[28px] lg:grid-cols-2"
              style={{ background: SOFT }}
            >
              <motion.div variants={fadeUp} className="p-8 sm:p-10">
                <h2 className="text-[28px] font-bold leading-snug tracking-tight text-slate-900 sm:text-[32px]">
                  Expertly Crafted Care
                  <br />
                  Plans, Just for You
                </h2>
                <p className="mt-2 text-[13px] text-slate-500">
                  Expert dentistry solutions tailored for your unique needs.
                </p>

                <p className="mt-8 flex items-start gap-1 text-[48px] font-extrabold leading-none tracking-tight text-slate-900">
                  <span className="mt-2 text-[22px] font-bold">$</span>
                  200
                  <span className="ml-2 mt-4 text-[13px] font-normal text-slate-500">
                    / per month
                  </span>
                </p>
                <p className="mt-2 flex items-center gap-2 text-[12px] text-slate-500">
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-slate-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                  </span>
                  Billed Annually
                </p>

                <ul className="mt-8 space-y-3.5">
                  {FEATURES_PLAN.map((f) => (
                    <li
                      key={f}
                      className="flex items-start gap-2.5 text-[13px] text-slate-600"
                    >
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#2563eb]"
                        strokeWidth={2.6}
                      />
                      {f}
                    </li>
                  ))}
                </ul>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="mt-8 rounded-full bg-[#2563eb] px-8 py-3 text-[13px] font-semibold text-white shadow-md shadow-blue-500/20 transition hover:bg-blue-700"
                >
                  Choose Now
                </motion.button>
              </motion.div>

              <motion.div
                variants={scaleIn}
                className="relative min-h-[320px] overflow-hidden lg:min-h-0"
              >
                <img
                  src={IMG.pricing}
                  alt="Dr. James"
                  className="absolute inset-0 h-full w-full object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#e8f0fe]/80 via-transparent to-transparent lg:from-transparent" />
              </motion.div>
            </div>
          </SectionReveal>
        </section>

        {/* ========================== CASE STUDY ========================== */}
        <section className="pb-16 sm:pb-20">
          <SectionReveal>
            <SectionHead title="Case Study" action="See All" />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {CASE_STUDIES.map((c, i) => (
                <motion.div
                  key={c.name}
                  variants={fadeUp}
                  custom={i}
                  whileHover={{ y: -4 }}
                  className="grid grid-cols-1 overflow-hidden rounded-[22px] sm:grid-cols-2"
                >
                  <img
                    src={c.img}
                    alt={c.name}
                    className="h-[200px] w-full object-cover object-top sm:h-full sm:min-h-[200px]"
                  />
                  <div
                    className="flex flex-col justify-center p-5"
                    style={{ background: SOFT }}
                  >
                    <p className="text-[11px] text-slate-500">Patient Name</p>
                    <p className="text-[15px] font-bold text-slate-900">
                      {c.name}
                    </p>
                    <p className="mt-4 text-[11px] text-slate-500">
                      Initial Concern
                    </p>
                    <p className="text-[13px] font-semibold text-slate-700">
                      {c.concern}
                    </p>
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.97 }}
                      className="mt-5 inline-flex w-fit items-center gap-1.5 rounded-full bg-[#2563eb] px-4 py-2 text-[11px] font-semibold text-white"
                    >
                      Full Case Study
                      <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.4} />
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </div>
          </SectionReveal>
        </section>

        {/* ============================= FAQ ============================== */}
        <section className="pb-16 sm:pb-20">
          <SectionReveal>
            <SectionHead title="Any Question?" action="See All" />
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[0.75fr_1.25fr]">
              <motion.div
                variants={scaleIn}
                className="overflow-hidden rounded-[24px]"
                style={{ background: SOFT }}
              >
                <img
                  src={IMG.faq}
                  alt="Dr. James"
                  className="h-[300px] w-full object-cover object-top lg:h-full lg:min-h-[340px]"
                />
              </motion.div>
              <motion.div variants={fadeUp} className="space-y-3">
                {FAQS.map((item, i) => {
                  const isOpen = openFaq === i;
                  return (
                    <motion.div
                      key={item.q}
                      layout
                      className="overflow-hidden rounded-2xl px-5 py-4"
                      style={{ background: SOFT }}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? -1 : i)}
                        className="flex w-full items-center justify-between gap-4 text-left"
                      >
                        <span className="text-[13px] font-semibold text-slate-900">
                          {item.q}
                        </span>
                        <motion.span
                          animate={{ rotate: isOpen ? 180 : 0 }}
                          transition={{ duration: 0.25 }}
                        >
                          <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
                        </motion.span>
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.p
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.28, ease }}
                            className="overflow-hidden text-[12px] leading-relaxed text-slate-500"
                          >
                            <span className="mt-2.5 block pr-8 pb-1">
                              {item.a}
                            </span>
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </motion.div>
            </div>
          </SectionReveal>
        </section>

        {/* =========================== ARTICLES =========================== */}
        <section className="pb-16 sm:pb-20">
          <SectionReveal>
            <SectionHead title="Read Articles" action="See All" />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {ARTICLES.map((a, i) => (
                <motion.article
                  key={a.title}
                  variants={fadeUp}
                  custom={i}
                  whileHover={{ y: -8 }}
                  className="group relative overflow-hidden rounded-[22px]"
                >
                  <img
                    src={a.img}
                    alt={a.title}
                    className="h-[240px] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1e3a8a]/85 via-[#2563eb]/30 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-5">
                    <h3 className="text-[15px] font-bold leading-snug text-white">
                      {a.title}
                    </h3>
                    <motion.button
                      type="button"
                      whileHover={{ x: 3 }}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3.5 py-1.5 text-[11px] font-semibold text-white backdrop-blur transition hover:bg-white/30"
                    >
                      Read More
                      <ArrowUpRight className="h-3 w-3" strokeWidth={2.4} />
                    </motion.button>
                  </div>
                </motion.article>
              ))}
            </div>
          </SectionReveal>
        </section>

        {/* ============================= CTA ============================== */}
        <section className="pb-16 sm:pb-20">
          <Reveal>
            <div
              className="relative overflow-hidden rounded-[28px] px-8 py-12 text-center sm:px-12 sm:py-14"
              style={{ background: SOFT }}
            >
              <ToothGraphic className="absolute -left-4 bottom-0 h-[120px] w-[100px] opacity-40 sm:h-[160px] sm:w-[140px]" />
              <ToothGraphic
                flip
                className="absolute -right-4 bottom-0 h-[120px] w-[100px] opacity-40 sm:h-[160px] sm:w-[140px]"
              />

              <motion.img
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, ease }}
                src={IMG.cta}
                alt="Dr. James"
                className="relative z-10 mx-auto h-[200px] w-[180px] rounded-full object-cover object-top shadow-xl ring-4 ring-white sm:h-[220px] sm:w-[200px]"
              />
              <h2 className="relative z-10 mt-6 text-[28px] font-bold leading-snug tracking-tight text-slate-900 sm:text-[34px]">
                Get in touch with me
                <br />
                for Appointment
              </h2>
              <div className="relative z-10 mx-auto mt-6 flex max-w-md items-center gap-2 rounded-full bg-white p-1.5 pl-5 shadow-sm">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="w-full bg-transparent text-[12px] text-slate-700 placeholder:text-slate-400 focus:outline-none"
                />
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="shrink-0 rounded-full bg-[#2563eb] px-5 py-2.5 text-[12px] font-semibold text-white"
                >
                  Get Started
                </motion.button>
              </div>
            </div>
          </Reveal>
        </section>
      </div>

      {/* ============================ FOOTER ============================= */}
      <footer className="relative overflow-hidden px-5 pb-6 pt-14 sm:px-8" style={{ background: SOFT2 }}>
        <ToothGraphic className="absolute bottom-8 right-[8%] hidden h-[180px] w-[150px] opacity-30 lg:block" />

        <div className="relative z-10 mx-auto max-w-[1180px] lg:px-2">
          <SectionReveal>
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.2fr_1fr]">
              {/* Left: profile + links */}
              <motion.div variants={fadeUp}>
                <div className="flex items-center gap-3">
                  <img
                    src={IMG.doctor}
                    alt="Dr. James"
                    className="h-12 w-12 rounded-full object-cover object-top"
                  />
                  <div>
                    <p className="text-[15px] font-bold text-slate-900">
                      Dr. James
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Dental Specialist
                    </p>
                  </div>
                </div>
                <SocialRow className="mt-4" />

                <div className="mt-10 grid grid-cols-3 gap-6">
                  <div>
                    <p className="mb-3 text-[13px] font-bold text-slate-900">
                      Explore
                    </p>
                    <ul className="space-y-2 text-[12px] text-slate-600">
                      {["Case Studies", "Blog & Insights", "Resources", "FAQs"].map(
                        (x) => (
                          <li key={x}>
                            <a
                              href="#"
                              className="transition hover:text-[#2563eb]"
                            >
                              {x}
                            </a>
                          </li>
                        )
                      )}
                    </ul>
                  </div>
                  <div>
                    <p className="mb-3 text-[13px] font-bold text-slate-900">
                      Quick Links
                    </p>
                    <ul className="space-y-2 text-[12px] text-slate-600">
                      {["Home", "About", "Service", "Testimonials", "Pricing"].map(
                        (x) => (
                          <li key={x}>
                            <a
                              href="#"
                              className="transition hover:text-[#2563eb]"
                            >
                              {x}
                            </a>
                          </li>
                        )
                      )}
                    </ul>
                  </div>
                  <div>
                    <p className="mb-3 text-[13px] font-bold text-slate-900">
                      Legal Links
                    </p>
                    <ul className="space-y-2 text-[12px] text-slate-600">
                      <li>
                        <a href="#" className="transition hover:text-[#2563eb]">
                          Privacy Policy
                        </a>
                      </li>
                    </ul>
                  </div>
                </div>
              </motion.div>

              {/* Right: connect */}
              <motion.div
                variants={fadeUp}
                className="flex flex-col justify-center rounded-[24px] bg-white/60 p-8 backdrop-blur"
              >
                <h2 className="text-[28px] font-bold tracking-tight text-slate-900 sm:text-[32px]">
                  Lets Connect
                  <br />
                  With Me
                </h2>
                <div className="mt-6 flex items-center gap-2 rounded-full bg-white p-1.5 pl-5 shadow-sm">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="w-full bg-transparent text-[12px] placeholder:text-slate-400 focus:outline-none"
                  />
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="shrink-0 rounded-full bg-[#2563eb] px-5 py-2.5 text-[12px] font-semibold text-white"
                  >
                    Send
                  </motion.button>
                </div>
              </motion.div>
            </div>
          </SectionReveal>

          <div className="mt-12 border-t border-slate-200/80 pt-5 text-center text-[11px] text-slate-500">
            Copyright © 2025 Dr. James. All Rights Reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
