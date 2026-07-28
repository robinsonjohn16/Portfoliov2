"use client";

import { useRef, useState } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  BriefcaseMedical,
  HandHeart,
  ShieldCheck,
  Plus,
  Check,
  Star,
  Facebook,
  Instagram,
  Linkedin,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Assets                                                             */
/* ------------------------------------------------------------------ */

const IMG = {
  doctor:
    "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=900&q=90",
  dna: "https://images.unsplash.com/photo-1530026186672-2cd00ffc50fe?w=400&q=80",
  service1:
    "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=700&q=80",
  service2:
    "https://images.unsplash.com/photo-1666214280557-f1b5022eb634?w=700&q=80",
  service3:
    "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=700&q=80",
  article1:
    "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=700&q=80",
  article2:
    "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=700&q=80",
  article3:
    "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=700&q=80",
  faq: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=900&q=80",
  case1:
    "https://images.unsplash.com/photo-1622253692010-333f2da5831c?w=600&q=80",
  case2:
    "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=600&q=80",
  cta: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=900&q=80",
  contact:
    "https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=900&q=80",
};

const SOFT = "#e8f0fe";
const SOFT2 = "#eef4ff";

/* ------------------------------------------------------------------ */
/*  Motion                                                             */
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
/*  Icons                                                              */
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
        Dr. William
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

function SectionHead({ title, subtitle, action }) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4">
      <div>
        <motion.h2
          variants={fadeUp}
          className="text-[28px] font-bold leading-tight tracking-tight text-slate-900 sm:text-[32px]"
        >
          {title}
        </motion.h2>
        {subtitle && (
          <motion.p variants={fadeUp} className="mt-1.5 text-[13px] text-slate-500">
            {subtitle}
          </motion.p>
        )}
      </div>
      {action && (
        <motion.div variants={fadeUp}>
          <PillButton>{action}</PillButton>
        </motion.div>
      )}
    </div>
  );
}

function StarRow({ filled = 5 }) {
  return (
    <div className="flex gap-0.5">
      {[0, 1, 2, 3, 4].map((i) => (
        <Star
          key={i}
          className="h-3.5 w-3.5"
          fill={i < filled ? "#2563eb" : "none"}
          stroke={i < filled ? "#2563eb" : "#cbd5e1"}
          strokeWidth={1.5}
        />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */

const NAV_LINKS = ["Home", "About", "Blog", "Services"];

const WHY_ME = [
  {
    title: "Expert Medical Care",
    desc: "Over a decade of experience in diagnosing and managing complex health conditions.",
    Icon: BriefcaseMedical,
  },
  {
    title: "Caring Approach",
    desc: "Every patient is treated with empathy, respect, and genuine care.",
    Icon: HandHeart,
  },
  {
    title: "Personal Care",
    desc: "Tailored care designed around each patient's unique medical needs.",
    Icon: ShieldCheck,
  },
  {
    title: "Trusted Care",
    desc: "3,000+ patients served with consistency, transparency, and trust.",
    Icon: Plus,
  },
];

const SERVICES = [
  {
    title: "Chronic Disease Management",
    desc: "Long-term treatment plans for diabetes, hypertension, and more.",
    img: IMG.service1,
  },
  {
    title: "General Health Checkup",
    desc: "Comprehensive health assessment for overall wellbeing.",
    img: IMG.service2,
  },
  {
    title: "Cardiac & Blood Pressure Care",
    desc: "Expert management for heart and BP-related conditions.",
    img: IMG.service3,
  },
];

const TESTIMONIALS = [
  {
    name: "Mr John",
    role: "Patient",
    quote:
      "Dr William truly listens to his patients. He explained my diagnosis clearly and made me feel completely at ease throughout my treatment.",
    avatar: "https://randomuser.me/api/portraits/men/32.jpg",
    stars: 5,
  },
  {
    name: "Watson",
    role: "Patient",
    quote:
      "Professional, kind, and extremely knowledgeable. Dr William helped me manage my chronic condition with care and patience.",
    avatar: "https://randomuser.me/api/portraits/men/45.jpg",
    stars: 5,
  },
  {
    name: "Sara",
    role: "Patient",
    quote:
      "I've never met a more compassionate doctor. He took time to understand my personalised approach and made a real difference in my recovery.",
    avatar: "https://randomuser.me/api/portraits/women/68.jpg",
    stars: 5,
  },
];

const PLANS = [
  {
    name: "REGULAR",
    price: 59,
    features: [
      "Monthly health consultation",
      "Basic medical advice via chat",
      "Prescription support",
      "Follow-up reminders",
    ],
  },
  {
    name: "STANDARD",
    price: 79,
    features: [
      "Bi-weekly online consultations",
      "Personalized health plan",
      "24/7 chat support",
      "Routine health reports",
    ],
  },
  {
    name: "PREMIUM",
    price: 89,
    features: [
      "Weekly consultation sessions",
      "24/7 emergency access",
      "Full medical reports & analysis",
      "Wellness & nutrition guidance",
    ],
  },
];

const ARTICLES = [
  {
    tag: "Health",
    title: "Why Regular Checkups Matter More Than You Think",
    date: "January 27, 2025",
    read: "4 min read",
    img: IMG.article1,
  },
  {
    tag: "Health",
    title: "Managing High Blood Pressure the Right Way",
    date: "January 27, 2025",
    read: "4 min read",
    img: IMG.article2,
  },
  {
    tag: "Health",
    title: "Understanding Diabetes: A Lifestyle, Not Just a Diagnosis",
    date: "January 27, 2025",
    read: "4 min read",
    img: IMG.article3,
  },
];

const FAQS = [
  {
    q: "What should I bring to my first appointment?",
    a: "Bring your previous medical records, current prescriptions, and any recent test reports.",
  },
  {
    q: "How long does a consultation usually take?",
    a: "A standard consultation runs 20–30 minutes depending on your concerns.",
  },
  {
    q: "Do you accept walk-in patients?",
    a: "Walk-ins are accepted subject to same-day availability.",
  },
  {
    q: "Can I book an online consultation?",
    a: "Yes — video consultations can be booked from the contact form above.",
  },
];

const CASE_STUDIES = [
  {
    name: "Mr. A. Rahman",
    concern: "Constant fatigue...",
    img: IMG.case1,
  },
  {
    name: "Ms. Daniel R.",
    concern: "Irregular heartbeat...",
    img: IMG.case2,
  },
];

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function DoctorPortfolio() {
  const [openFaq, setOpenFaq] = useState(0);
  const [activeNav, setActiveNav] = useState(0);
  const [testimonialPage, setTestimonialPage] = useState(0);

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
            "linear-gradient(180deg, #eaf1ff 0%, #f3f7ff 55%, #ffffff 100%)",
        }}
      >
        <motion.div
          className="pointer-events-none absolute left-1/2 top-[38%] h-[420px] w-[420px] -translate-x-1/2 rounded-full opacity-60 blur-3xl"
          style={{ background: "radial-gradient(circle, #bfdbfe 0%, transparent 70%)" }}
          animate={{ scale: [1, 1.12, 1], opacity: [0.5, 0.7, 0.5] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />

        <div className="relative mx-auto max-w-[1180px] px-5 pb-16 pt-5 sm:px-8 lg:px-10">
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

          <div className="relative mt-8 grid grid-cols-1 items-start gap-6 lg:mt-6 lg:grid-cols-[240px_1fr_240px]">
            {/* Left floating card */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.75, ease, delay: 0.35 }}
              className="relative z-20 order-2 mx-auto w-full max-w-[260px] lg:order-1 lg:mt-16 lg:max-w-none"
            >
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="rounded-[22px] bg-white p-4 shadow-[0_12px_40px_rgba(37,99,235,0.08)]"
              >
                <div className="flex items-start gap-3">
                  <img
                    src={IMG.dna}
                    alt=""
                    className="h-[72px] w-[72px] shrink-0 rounded-2xl object-cover"
                  />
                  <div className="pt-1">
                    <p className="text-[26px] font-extrabold leading-none tracking-tight text-slate-900">
                      10+
                    </p>
                    <p className="mt-1 text-[11px] font-semibold leading-snug text-slate-500">
                      Years of
                      <br />
                      Experience
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
                  Providing trusted, professional medical care since 2015.
                </p>
                <div className="my-3 h-px bg-slate-100" />
                <p className="text-[11px] leading-relaxed text-slate-500">
                  Recommended by leading clinics and patients alike.
                </p>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#2563eb] px-4 py-2.5 text-[11px] font-semibold text-white transition hover:bg-blue-700 sm:w-auto"
                >
                  Book an Appointment
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.4} />
                </motion.button>
              </motion.div>
            </motion.div>

            {/* Center portrait */}
            <div className="relative order-1 flex flex-col items-center lg:order-2">
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, ease, delay: 0.15 }}
                className="relative"
              >
                <div
                  className="absolute left-1/2 top-1/2 h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full sm:h-[400px] sm:w-[400px]"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(147,197,253,0.55) 0%, rgba(191,219,254,0.25) 45%, transparent 70%)",
                  }}
                />
                <img
                  src={IMG.doctor}
                  alt="Dr. William"
                  className="relative z-10 mx-auto h-[320px] w-[280px] rounded-[28px] object-cover object-top shadow-[0_20px_60px_rgba(37,99,235,0.15)] sm:h-[400px] sm:w-[340px]"
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease, delay: 0.4 }}
                className="relative z-20 -mt-6 text-center sm:-mt-8"
              >
                <h1 className="text-[40px] font-extrabold leading-[1.05] tracking-tight text-slate-900 sm:text-[56px] lg:text-[64px]">
                  Meet Dr. William
                </h1>
                <p className="mt-2 text-[12px] font-medium tracking-wide text-slate-500 sm:text-[13px]">
                  MBBS · FCPS (Medicine) · FRCS (UK)
                </p>
              </motion.div>
            </div>

            {/* Right floating card */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.75, ease, delay: 0.5 }}
              className="relative z-20 order-3 mx-auto w-full max-w-[260px] lg:mt-28 lg:max-w-none"
            >
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{
                  duration: 4.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 0.8,
                }}
                className="rounded-[22px] bg-white p-4 shadow-[0_12px_40px_rgba(37,99,235,0.08)]"
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex -space-x-2">
                    {[32, 12, 45].map((n) => (
                      <img
                        key={n}
                        src={`https://randomuser.me/api/portraits/men/${n}.jpg`}
                        alt=""
                        className="h-7 w-7 rounded-full border-2 border-white object-cover"
                      />
                    ))}
                  </div>
                  <div>
                    <p className="text-[14px] font-bold leading-none text-slate-900">
                      10k+
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-500">
                      Satisfied Patients
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex items-start gap-2.5">
                  <img
                    src={IMG.dna}
                    alt=""
                    className="h-12 w-12 shrink-0 rounded-xl object-cover"
                  />
                  <p className="text-[11px] leading-relaxed text-slate-500">
                    MBBS, FCPS (Medicine) — Dedicated to better health through
                    trusted care.
                  </p>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10">
        {/* ============================ WHY ME ============================ */}
        <section className="py-16 sm:py-20">
          <SectionReveal>
            <motion.h2
              variants={fadeUp}
              className="text-center text-[28px] font-bold tracking-tight text-slate-900 sm:text-[32px]"
            >
              Why Me?
            </motion.h2>
            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {WHY_ME.map(({ title, desc, Icon }, i) => (
                <motion.div
                  key={title}
                  variants={fadeUp}
                  custom={i}
                  whileHover={{
                    y: -6,
                    boxShadow: "0 16px 40px rgba(37,99,235,0.1)",
                  }}
                  className="rounded-[22px] p-6 transition-shadow"
                  style={{ background: SOFT }}
                >
                  <div className="mb-8 flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#2563eb] shadow-sm">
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
            <SectionHead title="My Services" action="More Services" />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {SERVICES.map((s, i) => (
                <motion.div
                  key={s.title}
                  variants={fadeUp}
                  custom={i}
                  whileHover={{ y: -6 }}
                  className="group overflow-hidden rounded-[22px] p-4"
                  style={{ background: SOFT }}
                >
                  <div className="flex items-start justify-between gap-3 px-1 pt-1">
                    <div>
                      <h3 className="text-[15px] font-bold leading-snug text-slate-900">
                        {s.title}
                      </h3>
                      <p className="mt-1.5 text-[12px] leading-relaxed text-slate-500">
                        {s.desc}
                      </p>
                    </div>
                    <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-slate-700 shadow-sm transition duration-300 group-hover:bg-[#2563eb] group-hover:text-white">
                      <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} />
                    </span>
                  </div>
                  <img
                    src={s.img}
                    alt={s.title}
                    className="mt-4 h-[180px] w-full rounded-2xl object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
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
                className="max-w-[420px] text-[28px] font-bold leading-tight tracking-tight text-slate-900 sm:text-[32px]"
              >
                Trusted by Patients, Driven by Care
              </motion.h2>
              <motion.div variants={fadeUp} className="flex shrink-0 gap-2">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() =>
                    setTestimonialPage((p) =>
                      p === 0 ? TESTIMONIALS.length - 1 : p - 1
                    )
                  }
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600"
                >
                  <ChevronLeft className="h-4 w-4" strokeWidth={2.2} />
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() =>
                    setTestimonialPage((p) => (p + 1) % TESTIMONIALS.length)
                  }
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2563eb] text-white"
                >
                  <ChevronRight className="h-4 w-4" strokeWidth={2.2} />
                </motion.button>
              </motion.div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {TESTIMONIALS.map((t, i) => (
                <motion.div
                  key={t.name}
                  variants={fadeUp}
                  custom={i}
                  whileHover={{ y: -4 }}
                  animate={{
                    scale: i === testimonialPage ? 1.02 : 1,
                    boxShadow:
                      i === testimonialPage
                        ? "0 0 0 2px rgba(37,99,235,0.25)"
                        : "0 0 0 0px transparent",
                  }}
                  transition={{ duration: 0.35 }}
                  className="rounded-[22px] p-5"
                  style={{ background: SOFT }}
                >
                  <div className="flex items-center justify-between gap-3">
                    <StarRow filled={t.stars} />
                    <div className="flex items-center gap-2.5">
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
                  </div>
                  <p className="mt-4 text-[12px] leading-relaxed text-slate-600">
                    {t.quote}
                  </p>
                </motion.div>
              ))}
            </div>

            <div className="mt-8 h-[3px] w-full overflow-hidden rounded-full bg-slate-100">
              <motion.div
                className="h-full rounded-full bg-[#2563eb]"
                animate={{
                  width: `${((testimonialPage + 1) / TESTIMONIALS.length) * 100}%`,
                }}
                transition={{ duration: 0.4, ease }}
              />
            </div>
          </SectionReveal>
        </section>

        {/* =========================== CONTACT ============================ */}
        <section className="pb-16 sm:pb-20">
          <SectionReveal>
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[0.9fr_1.1fr]">
              <motion.div
                variants={fadeUp}
                className="rounded-[24px] p-6 sm:p-8"
                style={{ background: SOFT }}
              >
                <h2 className="text-[28px] font-bold tracking-tight text-slate-900 sm:text-[32px]">
                  Contact Info
                </h2>
                <p className="mt-1.5 text-[12px] text-slate-500">
                  Questions? Comments? We&apos;re just a message away.
                </p>

                <form
                  className="mt-8 space-y-6"
                  onSubmit={(e) => e.preventDefault()}
                >
                  {[
                    { label: "Name", type: "text", placeholder: "John Doe?" },
                    {
                      label: "E-mail",
                      type: "email",
                      placeholder: "hello@mailburn.com",
                    },
                  ].map((f) => (
                    <div key={f.label}>
                      <label className="mb-1.5 block text-[12px] font-semibold text-slate-800">
                        {f.label}
                      </label>
                      <input
                        type={f.type}
                        placeholder={f.placeholder}
                        className="w-full border-b border-slate-300/80 bg-transparent pb-2 text-[12px] text-slate-700 placeholder:text-slate-400 transition focus:border-[#2563eb] focus:outline-none"
                      />
                    </div>
                  ))}

                  <div>
                    <label className="mb-1.5 block text-[12px] font-semibold text-slate-800">
                      Services
                    </label>
                    <div className="relative">
                      <select className="w-full appearance-none border-b border-slate-300/80 bg-transparent pb-2 text-[12px] text-slate-400 focus:border-[#2563eb] focus:outline-none">
                        <option>Select Service</option>
                        {SERVICES.map((s) => (
                          <option key={s.title}>{s.title}</option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-0 top-0 h-4 w-4 text-slate-400" />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[12px] font-semibold text-slate-800">
                      Message
                    </label>
                    <input
                      type="text"
                      placeholder="I'd love to learn more about your services here?"
                      className="w-full border-b border-slate-300/80 bg-transparent pb-2 text-[12px] text-slate-700 placeholder:text-slate-400 focus:border-[#2563eb] focus:outline-none"
                    />
                  </div>

                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="mt-2 w-full rounded-full bg-[#2563eb] py-3 text-[13px] font-semibold text-white shadow-md shadow-blue-500/20 transition hover:bg-blue-700"
                  >
                    Book an Appointment
                  </motion.button>
                </form>
              </motion.div>

              <motion.div variants={fadeUp} className="flex flex-col gap-5">
                <motion.img
                  whileHover={{ scale: 1.01 }}
                  transition={{ duration: 0.4 }}
                  src={IMG.contact}
                  alt="Consultation"
                  className="h-[280px] w-full rounded-[24px] object-cover sm:h-[300px]"
                />
                <div
                  className="grid flex-1 grid-cols-1 gap-6 rounded-[24px] p-6 sm:grid-cols-3 sm:p-7"
                  style={{ background: SOFT }}
                >
                  <div>
                    <p className="text-[13px] font-bold text-slate-900">
                      Location
                    </p>
                    <p className="mt-2 text-[12px] leading-relaxed text-slate-500">
                      123 Maple Street,
                      <br />
                      Springfield
                    </p>
                  </div>
                  <div>
                    <p className="text-[13px] font-bold text-slate-900">
                      Work Hours
                    </p>
                    <p className="mt-2 text-[12px] text-slate-500">
                      Monday-Friday
                    </p>
                    <p className="text-[13px] font-semibold text-slate-800">
                      11AM-7PM
                    </p>
                    <p className="mt-2 text-[12px] text-slate-500">Sunday</p>
                    <p className="text-[13px] font-semibold text-slate-800">
                      11AM-7PM
                    </p>
                  </div>
                  <div>
                    <p className="text-[13px] font-bold text-slate-900">
                      Support
                    </p>
                    <p className="mt-2 text-[12px] text-slate-500">
                      hello@william.com
                    </p>
                    <p className="text-[12px] text-slate-500">+8232 193 2231</p>
                    <SocialRow className="mt-3" />
                  </div>
                </div>
              </motion.div>
            </div>
          </SectionReveal>
        </section>

        {/* =========================== PRICING ============================ */}
        <section className="pb-16 sm:pb-20">
          <SectionReveal>
            <div className="text-center">
              <motion.h2
                variants={fadeUp}
                className="text-[28px] font-bold tracking-tight text-slate-900 sm:text-[32px]"
              >
                Right Care Plan for Your Health
              </motion.h2>
              <motion.p
                variants={fadeUp}
                className="mt-2 text-[13px] text-slate-500"
              >
                Flexible options designed to match your personal medical needs.
              </motion.p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
              {PLANS.map((plan, i) => (
                <motion.div
                  key={plan.name}
                  variants={fadeUp}
                  custom={i}
                  whileHover={{
                    y: -8,
                    boxShadow: "0 20px 50px rgba(37,99,235,0.12)",
                  }}
                  className="rounded-[24px] p-6 sm:p-7"
                  style={{ background: SOFT }}
                >
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    {plan.name}
                  </p>
                  <p className="mt-5 flex items-start gap-1 text-[40px] font-extrabold leading-none tracking-tight text-slate-900">
                    <span className="mt-1 text-[18px] font-bold">$</span>
                    {plan.price}
                    <span className="ml-1.5 mt-3 text-[12px] font-normal text-slate-500">
                      / per month
                    </span>
                  </p>
                  <p className="mt-3 flex items-center gap-2 text-[12px] text-slate-500">
                    <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-slate-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                    </span>
                    Billed Annually
                  </p>
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="mt-6 w-full rounded-full bg-[#2563eb] py-3 text-[13px] font-semibold text-white shadow-md shadow-blue-500/20 transition hover:bg-blue-700"
                  >
                    Choose Now
                  </motion.button>
                  <div className="my-6 h-px bg-white/80" />
                  <ul className="space-y-3.5">
                    {plan.features.map((f) => (
                      <li
                        key={f}
                        className="flex items-start gap-2.5 text-[12px] text-slate-600"
                      >
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2563eb]"
                          strokeWidth={2.6}
                        />
                        {f}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </div>
          </SectionReveal>
        </section>

        {/* =========================== ARTICLES =========================== */}
        <section className="pb-16 sm:pb-20">
          <SectionReveal>
            <SectionHead
              title="Read Articles"
              subtitle="Insights and tips from Dr. William to help you stay healthy."
              action="See All"
            />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {ARTICLES.map((a, i) => (
                <motion.article
                  key={a.title}
                  variants={fadeUp}
                  custom={i}
                  whileHover={{ y: -6 }}
                  className="group overflow-hidden rounded-[22px]"
                  style={{ background: SOFT }}
                >
                  <div className="overflow-hidden">
                    <img
                      src={a.img}
                      alt={a.title}
                      className="h-[200px] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5">
                    <span className="inline-block rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#2563eb]">
                      {a.tag}
                    </span>
                    <h3 className="mt-3 text-[15px] font-bold leading-snug text-slate-900">
                      {a.title}
                    </h3>
                    <p className="mt-3 text-[11px] text-slate-500">
                      {a.date}
                      <span className="mx-1.5 text-slate-300">|</span>
                      {a.read}
                    </p>
                  </div>
                </motion.article>
              ))}
            </div>
          </SectionReveal>
        </section>

        {/* ============================= FAQ ============================== */}
        <section className="pb-16 sm:pb-20">
          <SectionReveal>
            <SectionHead title="Any Question?" action="See All" />
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[0.85fr_1.15fr]">
              <motion.img
                variants={scaleIn}
                src={IMG.faq}
                alt="Consultation"
                className="h-[280px] w-full rounded-[24px] object-cover lg:h-full lg:min-h-[320px]"
              />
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

        {/* ========================== CASE STUDY ========================== */}
        <section className="pb-16 sm:pb-20">
          <SectionReveal>
            <SectionHead title="My Case Study" action="See All" />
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
                    className="h-[200px] w-full object-cover sm:h-full sm:min-h-[200px]"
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

        {/* ============================= CTA ============================== */}
        <section className="pb-16 sm:pb-20">
          <SectionReveal>
            <motion.div
              variants={fadeUp}
              whileHover={{ scale: 1.005 }}
              className="grid grid-cols-1 items-center gap-8 rounded-[28px] p-8 sm:p-10 lg:grid-cols-2"
              style={{ background: SOFT }}
            >
              <div>
                <h2 className="text-[28px] font-bold leading-snug tracking-tight text-slate-900 sm:text-[34px]">
                  Get in touch with me
                  <br />
                  for Appointment
                </h2>
                <PillButton className="mt-6">Contact Me</PillButton>
              </div>
              <img
                src={IMG.cta}
                alt="Doctor at desk"
                className="h-[220px] w-full rounded-[22px] object-cover sm:h-[240px]"
              />
            </motion.div>
          </SectionReveal>
        </section>
      </div>

      {/* ============================ FOOTER ============================= */}
      <footer className="px-5 pb-6 pt-14 sm:px-8" style={{ background: SOFT2 }}>
        <div className="mx-auto max-w-[1180px] lg:px-2">
          <SectionReveal>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <motion.h2
                variants={fadeUp}
                className="text-[28px] font-bold tracking-tight text-slate-900 sm:text-[36px]"
              >
                Let&apos;s Connect With Me
              </motion.h2>
              <motion.div
                variants={fadeUp}
                className="flex items-center gap-2 rounded-full bg-white p-1.5 pl-5 shadow-sm sm:w-[360px]"
              >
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
              </motion.div>
            </div>

            <motion.div
              variants={fadeUp}
              className="mt-14 grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-[1fr_1fr_1fr_1.5fr]"
            >
              <div>
                <p className="mb-4 text-[13px] font-bold text-slate-900">
                  Explore
                </p>
                <ul className="space-y-2.5 text-[12px] text-slate-600">
                  {["Case Studies", "Blog & Insights", "Resources", "FAQs"].map(
                    (x) => (
                      <li key={x}>
                        <a href="#" className="transition hover:text-[#2563eb]">
                          {x}
                        </a>
                      </li>
                    )
                  )}
                </ul>
              </div>
              <div>
                <p className="mb-4 text-[13px] font-bold text-slate-900">
                  Quick Links
                </p>
                <ul className="space-y-2.5 text-[12px] text-slate-600">
                  {["Home", "About", "Service", "Testimonials", "Pricing"].map(
                    (x) => (
                      <li key={x}>
                        <a href="#" className="transition hover:text-[#2563eb]">
                          {x}
                        </a>
                      </li>
                    )
                  )}
                </ul>
              </div>
              <div>
                <p className="mb-4 text-[13px] font-bold text-slate-900">
                  Legal Links
                </p>
                <ul className="space-y-2.5 text-[12px] text-slate-600">
                  <li>
                    <a href="#" className="transition hover:text-[#2563eb]">
                      Privacy Policy
                    </a>
                  </li>
                </ul>
              </div>

              <div className="col-span-2 flex items-center justify-between gap-4 sm:col-span-3 lg:col-span-1">
                <div>
                  <div className="flex items-center gap-3">
                    <img
                      src={IMG.doctor}
                      alt="Dr. William"
                      className="h-11 w-11 rounded-full object-cover object-top"
                    />
                    <div>
                      <p className="text-[14px] font-bold text-slate-900">
                        Dr. William
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Medicine Specialist
                      </p>
                    </div>
                  </div>
                  <SocialRow className="mt-4" />
                </div>
                <img
                  src={IMG.dna}
                  alt=""
                  className="hidden h-[88px] w-[110px] rounded-2xl object-cover sm:block"
                />
              </div>
            </motion.div>
          </SectionReveal>

          <div className="mt-12 border-t border-slate-200/80 pt-5 text-center text-[11px] text-slate-500">
            Copyright © 2025 Dr. William. All Rights Reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
