"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  useScroll,
  useTransform,
  AnimatePresence,
} from "framer-motion";
import { Instagram, Mail, Phone, X, ChevronLeft, ChevronRight } from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Content                                                            */
/* ------------------------------------------------------------------ */

const SECTIONS = [
  { id: "hero", label: "Intro" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "gallery-1", label: "Work I" },
  { id: "gallery-2", label: "Work II" },
  { id: "gallery-3", label: "Work III" },
  { id: "trailer", label: "Trailer" },
  { id: "contact", label: "Contact" },
];

const SKILLS = [
  "Cinematography",
  "Color correction and grading",
  "Simple editing",
  "Photography",
  "Photo editing",
];

const HOBBIES = ["Oil painting", "Playing guitar"];

const TOOLS = [
  {
    label: "Lr",
    name: "Lightroom",
    bg: "linear-gradient(145deg, #0b63ce 0%, #001e36 100%)",
    color: "#31a8ff",
  },
  {
    label: "✧",
    name: "DaVinci Resolve",
    bg: "linear-gradient(145deg, #1a1a1a 0%, #0d0d0d 100%)",
    color: "#fff",
    custom: "davinci",
  },
  {
    label: "Ps",
    name: "Photoshop",
    bg: "linear-gradient(145deg, #001e36 0%, #0d66c2 100%)",
    color: "#31a8ff",
  },
  {
    label: "Ai",
    name: "Illustrator",
    bg: "linear-gradient(145deg, #330000 0%, #9a1f0e 100%)",
    color: "#ff9a00",
  },
];

const GALLERY_1 = [
  { src: "/cinemactic/g1-1.jpg", alt: "Kitchen night scene" },
  { src: "/cinemactic/g1-2.jpg", alt: "Mother and child warm light" },
  { src: "/cinemactic/g1-3.jpg", alt: "Table candlelight interview" },
  { src: "/cinemactic/g1-4.jpg", alt: "Hallway silhouette" },
  { src: "/cinemactic/g1-5.jpg", alt: "Close-up portrait" },
];

const GALLERY_2 = [
  { src: "/cinemactic/g2-1.jpg", alt: "Camel race moment" },
  { src: "/cinemactic/g2-2.jpg", alt: "Men resting with camel" },
  { src: "/cinemactic/g2-3.jpg", alt: "Desert portrait" },
  { src: "/cinemactic/g2-4.jpg", alt: "Camel close-up" },
  { src: "/cinemactic/g2-5.jpg", alt: "Group portrait" },
  { src: "/cinemactic/g2-6.jpg", alt: "Herd and truck" },
];

const GALLERY_3 = [
  { src: "/cinemactic/g3-1.jpg", alt: "Golden room trio" },
  { src: "/cinemactic/g3-2.jpg", alt: "Woman in veil portrait" },
  { src: "/cinemactic/g3-3.jpg", alt: "Ornate living room" },
  { src: "/cinemactic/g3-4.jpg", alt: "Man at lattice window" },
];

const ALL_GALLERY = [...GALLERY_1, ...GALLERY_2, ...GALLERY_3];

const CONTACT = {
  ig: "timz.art17",
  email: "timothygerges172003@gmail.com",
  phone: "+201212214134",
};

const ease = [0.22, 1, 0.36, 1];

/* ------------------------------------------------------------------ */
/*  Motion primitives                                                  */
/* ------------------------------------------------------------------ */

function Reveal({ children, className = "", delay = 0, y = 28 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-12% 0px" });
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={{ duration: 0.9, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

function Stagger({ children, className = "", delay = 0 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  return (
    <motion.div
      ref={ref}
      className={className}
      initial="hidden"
      animate={inView ? "show" : "hidden"}
      variants={{
        hidden: {},
        show: {
          transition: { staggerChildren: 0.08, delayChildren: delay },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

const itemUp = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
};

/* ------------------------------------------------------------------ */
/*  Shared UI                                                          */
/* ------------------------------------------------------------------ */

function SectionTitle({ children, className = "" }) {
  return (
    <h2
      className={`cin-title text-center text-[clamp(2.6rem,7vw,5.25rem)] text-white ${className}`}
    >
      {children}
    </h2>
  );
}

function GalleryHeading() {
  return (
    <div className="mb-10 text-center md:mb-14">
      <SectionTitle>
        Cinematography
      </SectionTitle>
      <p
        className="cin-title mt-1 text-[clamp(2.2rem,5.5vw,3.8rem)] text-white/90"
        aria-hidden
      >
        &amp;
      </p>
      <SectionTitle className="!mt-0">Coloring</SectionTitle>
    </div>
  );
}

function Still({ src, alt, className = "", onOpen }) {
  return (
    <button
      type="button"
      className={`cin-still group block w-full border-0 p-0 text-left ${className}`}
      onClick={() => onOpen?.(src, alt)}
      aria-label={`Open ${alt}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} loading="lazy" draggable={false} />
    </button>
  );
}

function ToolBadge({ tool }) {
  return (
    <div className="flex flex-col items-center gap-2.5">
      <div
        className="cin-tool"
        style={{ background: tool.bg, color: tool.color }}
        title={tool.name}
      >
        {tool.custom === "davinci" ? (
          <span className="relative flex h-8 w-8 items-center justify-center">
            <span
              className="absolute inset-0 rounded-full"
              style={{
                background:
                  "conic-gradient(from 210deg, #ff4d4d, #ffcc00, #33cc66, #3399ff, #cc33ff, #ff4d4d)",
              }}
            />
            <span className="absolute inset-[3px] rounded-full bg-[#111]" />
            <span className="relative text-[10px] font-semibold tracking-wide text-white">
              DR
            </span>
          </span>
        ) : (
          tool.label
        )}
      </div>
      <span className="text-[10px] uppercase tracking-[0.18em] text-white/40">
        {tool.name}
      </span>
    </div>
  );
}

function Lightbox({ items, index, onClose, onPrev, onNext }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose, onPrev, onNext]);

  if (index == null || !items[index]) return null;
  const item = items[index];

  return (
    <motion.div
      className="cin-lightbox"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <button
        type="button"
        className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition hover:bg-white/10"
        onClick={onClose}
        aria-label="Close"
      >
        <X className="h-4 w-4" />
      </button>
      <button
        type="button"
        className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition hover:bg-white/10 md:left-6"
        onClick={(e) => {
          e.stopPropagation();
          onPrev();
        }}
        aria-label="Previous"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition hover:bg-white/10 md:right-6"
        onClick={(e) => {
          e.stopPropagation();
          onNext();
        }}
        aria-label="Next"
      >
        <ChevronRight className="h-5 w-5" />
      </button>
      <motion.div
        key={item.src}
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease }}
        onClick={(e) => e.stopPropagation()}
        className="flex flex-col items-center gap-3"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={item.src} alt={item.alt} />
        <p className="text-center text-xs tracking-[0.2em] text-white/50 uppercase">
          {item.alt}
        </p>
      </motion.div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Sections                                                           */
/* ------------------------------------------------------------------ */

function HeroSection() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, 40]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <section
      id="hero"
      ref={ref}
      className="cin-section relative !min-h-[100svh] !p-0"
    >
      <div className="absolute inset-0 bg-[#030303]" />
      <div
        className="absolute inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(ellipse 55% 70% at 72% 48%, rgba(40,70,110,0.35) 0%, transparent 65%), radial-gradient(ellipse 40% 50% at 28% 55%, rgba(120,50,20,0.12) 0%, transparent 70%)",
        }}
      />

      <motion.div
        style={{ opacity }}
        className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-6 px-6 py-24 md:grid-cols-[1.05fr_0.95fr] md:gap-4 md:px-10 lg:px-14"
      >
        <motion.div style={{ y: textY }} className="relative z-20 pt-8 md:pt-0">
          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, ease, delay: 0.15 }}
            className="cin-display text-[clamp(3.2rem,10vw,7.8rem)] leading-[0.88] text-[#b4532a]"
          >
            PORTFOLIO
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, ease, delay: 0.45 }}
            className="cin-script mt-2 text-[clamp(2rem,5.5vw,3.6rem)] text-white/95 md:-mt-2"
          >
            Timothy Alkess
          </motion.p>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.75 }}
            className="mt-3 font-light tracking-[0.35em] text-[#6b8cae] md:text-lg"
            style={{ fontFamily: "var(--cin-serif)" }}
          >
            2026
          </motion.p>
        </motion.div>

        <motion.div
          style={{ y: portraitY }}
          className="relative mx-auto w-full max-w-md md:max-w-none"
        >
          <motion.div
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.4, ease, delay: 0.2 }}
            className="relative aspect-[4/5] w-full overflow-hidden"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/cinemactic/portrait.png"
              alt="Timothy Alkess"
              className="h-full w-full object-cover object-[center_20%]"
              style={{
                filter: "contrast(1.05) saturate(0.85)",
                maskImage:
                  "radial-gradient(ellipse 70% 80% at 45% 40%, black 35%, transparent 78%)",
                WebkitMaskImage:
                  "radial-gradient(ellipse 70% 80% at 45% 40%, black 35%, transparent 78%)",
              }}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/40" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/70 via-transparent to-transparent" />
          </motion.div>
        </motion.div>
      </motion.div>

      <div className="cin-scroll-hint">
        <span>Scroll</span>
        <span className="line" />
      </div>
    </section>
  );
}

function AboutSection() {
  return (
    <section
      id="about"
      className="cin-section"
      style={{
        background:
          "radial-gradient(ellipse 80% 70% at 50% 100%, rgba(140,55,15,0.55) 0%, rgba(20,8,4,0.95) 45%, #050505 75%)",
      }}
    >
      <div className="relative z-10 mx-auto max-w-4xl text-center">
        <Reveal>
          <h2 className="cin-title text-[clamp(3rem,10vw,7.5rem)] tracking-[0.06em] text-white">
            TIM
            <span className="relative inline-block px-[0.05em]">
              O
              <span
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[48%] text-[0.42em] text-white"
                aria-hidden
              >
                ✦
              </span>
            </span>
            THY
          </h2>
        </Reveal>
        <Reveal delay={0.12}>
          <h2 className="cin-title mt-1 text-[clamp(3rem,10vw,7.5rem)] tracking-[0.08em] text-white">
            ALKESS
          </h2>
        </Reveal>

        <Reveal delay={0.28}>
          <p
            className="mx-auto mt-10 max-w-3xl text-pretty text-[clamp(0.95rem,1.7vw,1.2rem)] leading-relaxed text-white/80 md:mt-12"
            style={{ fontFamily: "var(--cin-serif)" }}
          >
            Hello, I&apos;m{" "}
            <span className="font-semibold tracking-wide text-white">
              TIMOTHY ALKESS
            </span>
            , a cinematography fresh graduate passionate about filmmaking and
            visual storytelling. My work focuses on creating clear, engaging
            unique visuals through thoughtful use of camera, lighting, and
            composition. This portfolio showcases a selection of projects that
            reflect my skills, experience, and creative approach.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

function SkillsSection() {
  return (
    <section
      id="skills"
      className="cin-section"
      style={{
        background:
          "radial-gradient(ellipse 70% 60% at 15% 0%, rgba(150,55,15,0.45) 0%, transparent 55%), radial-gradient(ellipse 50% 50% at 90% 80%, rgba(40,20,10,0.4) 0%, transparent 50%), #050505",
      }}
    >
      <div className="relative z-10 mx-auto grid w-full max-w-6xl gap-16 md:grid-cols-2 md:gap-10 lg:gap-20">
        {/* Skills */}
        <div className="text-center md:text-left">
          <Reveal>
            <h2 className="cin-title text-[clamp(3rem,8vw,5.5rem)] text-white">
              Skills
            </h2>
          </Reveal>
          <Stagger className="mt-8 space-y-3 md:mt-10" delay={0.15}>
            {SKILLS.map((s) => (
              <motion.p
                key={s}
                variants={itemUp}
                className="text-[clamp(1.05rem,2vw,1.35rem)] font-light tracking-wide text-white/75"
                style={{ fontFamily: "var(--cin-serif)" }}
              >
                {s}
              </motion.p>
            ))}
          </Stagger>
        </div>

        {/* Tools */}
        <div className="text-center md:text-right">
          <Reveal>
            <h2 className="cin-title text-[clamp(3rem,8vw,5.5rem)] text-white">
              Tools
            </h2>
          </Reveal>
          <Stagger
            className="mt-8 grid grid-cols-2 justify-items-center gap-x-8 gap-y-8 md:mt-10 md:justify-items-end md:gap-x-10"
            delay={0.2}
          >
            {TOOLS.map((t) => (
              <motion.div key={t.name} variants={itemUp}>
                <ToolBadge tool={t} />
              </motion.div>
            ))}
          </Stagger>
        </div>

        {/* Hobbies — centered bottom */}
        <div className="text-center md:col-span-2">
          <Reveal delay={0.1}>
            <h3 className="cin-title text-[clamp(1.8rem,4vw,2.6rem)] text-white">
              Hobbies
            </h3>
          </Reveal>
          <Stagger className="mt-4 space-y-1.5" delay={0.2}>
            {HOBBIES.map((h) => (
              <motion.p
                key={h}
                variants={itemUp}
                className="text-lg font-light text-white/70 md:text-xl"
                style={{ fontFamily: "var(--cin-serif)" }}
              >
                {h}
              </motion.p>
            ))}
          </Stagger>
        </div>
      </div>
    </section>
  );
}

function GallerySection({
  id,
  images,
  layout,
  gradient,
  onOpen,
}) {
  return (
    <section
      id={id}
      className="cin-section !items-start !py-20 md:!py-24"
      style={{ background: gradient }}
    >
      <div className="relative z-10 mx-auto w-full max-w-6xl">
        <Reveal>
          <GalleryHeading />
        </Reveal>

        {layout === "five" && (
          <Stagger className="flex flex-col gap-4 md:gap-5" delay={0.1}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 md:gap-5">
              {images.slice(0, 3).map((img) => (
                <motion.div key={img.src} variants={itemUp} className="aspect-video">
                  <Still {...img} className="h-full" onOpen={onOpen} />
                </motion.div>
              ))}
            </div>
            <div className="mx-auto grid w-full max-w-3xl grid-cols-1 gap-4 sm:grid-cols-2 md:gap-5">
              {images.slice(3, 5).map((img) => (
                <motion.div key={img.src} variants={itemUp} className="aspect-video">
                  <Still {...img} className="h-full" onOpen={onOpen} />
                </motion.div>
              ))}
            </div>
          </Stagger>
        )}

        {layout === "six" && (
          <Stagger
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 md:gap-5"
            delay={0.1}
          >
            {images.map((img) => (
              <motion.div key={img.src} variants={itemUp} className="aspect-video">
                <Still {...img} className="h-full" onOpen={onOpen} />
              </motion.div>
            ))}
          </Stagger>
        )}

        {layout === "four" && (
          <Stagger
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-5"
            delay={0.1}
          >
            {images.map((img) => (
              <motion.div key={img.src} variants={itemUp} className="aspect-[16/9]">
                <Still {...img} className="h-full" onOpen={onOpen} />
              </motion.div>
            ))}
          </Stagger>
        )}
      </div>
    </section>
  );
}

function TrailerSection() {
  return (
    <section
      id="trailer"
      className="cin-section"
      style={{
        background:
          "radial-gradient(ellipse 70% 60% at 50% 50%, #1a1a1a 0%, #080808 55%, #000 100%)",
      }}
    >
      <div className="relative z-10 text-center">
        <Reveal>
          <h2 className="cin-title text-[clamp(2.8rem,9vw,6.5rem)] text-white">
            Graduation
            <span className="relative ml-1 inline-block">
              <span
                className="absolute -right-3 -top-1 text-[0.35em] opacity-90"
                aria-hidden
              >
                ✦
              </span>
            </span>
          </h2>
        </Reveal>
        <Reveal delay={0.12}>
          <h2 className="cin-title mt-1 text-[clamp(2.8rem,9vw,6.5rem)] text-white">
            Project
            <span
              className="ml-1 inline-block text-[0.35em] align-super opacity-90"
              aria-hidden
            >
              ✦
            </span>
          </h2>
        </Reveal>
        <Reveal delay={0.28}>
          <p className="cin-script mt-4 text-[clamp(2.4rem,7vw,4.5rem)] text-white/95">
            Trailer
          </p>
        </Reveal>

        {/* Decorative play frame */}
        <Reveal delay={0.45}>
          <div className="mx-auto mt-12 flex max-w-xl flex-col items-center gap-4">
            <div className="relative aspect-video w-full overflow-hidden rounded-sm border border-white/10 bg-gradient-to-br from-white/5 to-transparent">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full border border-white/25 bg-white/5 backdrop-blur-sm transition hover:scale-105 hover:bg-white/10">
                  <div
                    className="ml-1 h-0 w-0 border-y-[10px] border-l-[16px] border-y-transparent border-l-white/90"
                    aria-hidden
                  />
                </div>
              </div>
              <p className="absolute bottom-4 left-0 right-0 text-center text-[10px] uppercase tracking-[0.3em] text-white/35">
                Coming soon
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function ContactSection() {
  return (
    <section
      id="contact"
      className="cin-section"
      style={{
        background:
          "linear-gradient(115deg, #8a3a12 0%, #5c1f3a 35%, #2a1a5c 70%, #1a0f40 100%)",
      }}
    >
      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center px-2">
        <Reveal>
          <h2 className="cin-title text-center text-[clamp(3.5rem,12vw,8rem)] leading-[0.9] text-white">
            Thank
            <br />
            You
            <span className="relative">
              !
              <span
                className="absolute -right-2 top-2 text-[0.28em] opacity-90"
                aria-hidden
              >
                ✦
              </span>
            </span>
          </h2>
        </Reveal>
        <Reveal delay={0.15}>
          <p className="cin-script mt-4 text-[clamp(2rem,5vw,3.4rem)] text-white/95">
            Timothy Alkess
          </p>
        </Reveal>

        <Reveal delay={0.35} className="mt-16 w-full md:mt-24">
          <div className="flex flex-col items-stretch justify-between gap-5 text-sm text-white/75 sm:flex-row sm:items-end sm:gap-8">
            <div className="space-y-2">
              <a
                href={`https://instagram.com/${CONTACT.ig}`}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center gap-2 transition hover:text-white"
              >
                <Instagram className="h-3.5 w-3.5 opacity-70 group-hover:opacity-100" />
                <span>
                  Ig: <span className="underline-offset-4 group-hover:underline">{CONTACT.ig}</span>
                </span>
              </a>
              <a
                href={`mailto:${CONTACT.email}`}
                className="group flex items-center gap-2 transition hover:text-white"
              >
                <Mail className="h-3.5 w-3.5 opacity-70 group-hover:opacity-100" />
                <span className="break-all">
                  Gmail:{" "}
                  <span className="underline-offset-4 group-hover:underline">
                    {CONTACT.email}
                  </span>
                </span>
              </a>
            </div>
            <a
              href={`tel:${CONTACT.phone.replace(/\s/g, "")}`}
              className="group flex items-center gap-2 transition hover:text-white sm:justify-end"
            >
              <Phone className="h-3.5 w-3.5 opacity-70 group-hover:opacity-100" />
              <span className="tracking-wide">{CONTACT.phone}</span>
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function CinemacticPage() {
  const [active, setActive] = useState("hero");
  const [lightbox, setLightbox] = useState(null); // { items, index }

  useEffect(() => {
    const observers = [];
    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActive(id);
        },
        { threshold: 0.45 }
      );
      obs.observe(el);
      observers.push(obs);
    });
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const scrollTo = useCallback((id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const openFrom = useCallback((src) => {
    const index = ALL_GALLERY.findIndex((g) => g.src === src);
    if (index >= 0) setLightbox({ items: ALL_GALLERY, index });
  }, []);

  const closeLightbox = useCallback(() => setLightbox(null), []);
  const prevLightbox = useCallback(() => {
    setLightbox((cur) => {
      if (!cur) return cur;
      const next = (cur.index - 1 + cur.items.length) % cur.items.length;
      return { ...cur, index: next };
    });
  }, []);
  const nextLightbox = useCallback(() => {
    setLightbox((cur) => {
      if (!cur) return cur;
      const next = (cur.index + 1) % cur.items.length;
      return { ...cur, index: next };
    });
  }, []);

  return (
    <>
      <div className="cin-grain" aria-hidden />

      {/* Top bar */}
      <header className="cin-topbar">
        <button
          type="button"
          onClick={() => scrollTo("hero")}
          className="cin-script text-xl text-white/90 transition hover:text-white md:text-2xl"
        >
          Timothy Alkess
        </button>
        <div className="hidden items-center gap-6 text-[11px] uppercase tracking-[0.22em] text-white/55 sm:flex">
          {["about", "skills", "gallery-1", "contact"].map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => scrollTo(id)}
              className="transition hover:text-white"
            >
              {SECTIONS.find((s) => s.id === id)?.label}
            </button>
          ))}
        </div>
      </header>

      {/* Side nav dots */}
      <nav className="cin-nav" aria-label="Section navigation">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            className="cin-nav-dot"
            data-active={active === s.id}
            onClick={() => scrollTo(s.id)}
            aria-label={s.label}
            title={s.label}
          />
        ))}
      </nav>

      <main>
        <HeroSection />
        <AboutSection />
        <SkillsSection />
        <GallerySection
          id="gallery-1"
          images={GALLERY_1}
          layout="five"
          gradient="radial-gradient(ellipse 90% 70% at 50% 100%, rgba(20,40,90,0.55) 0%, #050505 70%)"
          onOpen={openFrom}
        />
        <GallerySection
          id="gallery-2"
          images={GALLERY_2}
          layout="six"
          gradient="radial-gradient(ellipse 90% 70% at 50% 0%, rgba(15,35,80,0.65) 0%, #050505 65%)"
          onOpen={openFrom}
        />
        <GallerySection
          id="gallery-3"
          images={GALLERY_3}
          layout="four"
          gradient="radial-gradient(ellipse 80% 60% at 50% 50%, #141414 0%, #050505 70%)"
          onOpen={openFrom}
        />
        <TrailerSection />
        <ContactSection />
      </main>

      <AnimatePresence>
        {lightbox && (
          <Lightbox
            items={lightbox.items}
            index={lightbox.index}
            onClose={closeLightbox}
            onPrev={prevLightbox}
            onNext={nextLightbox}
          />
        )}
      </AnimatePresence>
    </>
  );
}
