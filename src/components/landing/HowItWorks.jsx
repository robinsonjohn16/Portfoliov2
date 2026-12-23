"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "./useReducedMotion";
import { ArrowRight, FileUp, Sparkles, Globe2, Timer } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { APP_CONFIG } from "@/lib/config";

const STEPS = [
  {
    n: "01",
    title: "Upload your content",
    body: "Add a résumé or project deck, or write a short bio. Your files stay private until you publish.",
    hint: "Private until publish",
    icon: FileUp,
    image: "/landing/how-it-works/upload.png",
    caption: "Your file",
  },
  {
    n: "02",
    title: "Review the draft",
    body: "We organize projects, skills, and experience into editable sections you can refine instantly.",
    hint: "Structured in minutes",
    icon: Sparkles,
    image: "/landing/how-it-works/draft.png",
    caption: "Editable blocks",
  },
  {
    n: "03",
    title: "Customize and publish",
    body: "Select a template, adjust the details, then publish to your subdomain or custom domain.",
    hint: `you.${APP_CONFIG.brandDomain}`,
    icon: Globe2,
    image: "/landing/how-it-works/publish.png",
    caption: "Live portfolio",
  },
];

/**
 * How it works — vertical scroll scrub (desktop + mobile).
 * Sticky stage advances one step at a time as you scroll.
 */
export default function HowItWorks() {
  const sectionRef = useRef(null);
  const barRef = useRef(null);
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const section = sectionRef.current;
    const bar = barRef.current;
    if (!section) return;

    // Static first step when motion is reduced — no scrub height needed.
    if (reduce) {
      setActive(0);
      setProgress(1 / STEPS.length);
      if (bar) bar.style.width = `${(1 / STEPS.length) * 100}%`;
      return undefined;
    }

    let last = -1;
    const st = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.55,
      onUpdate: (self) => {
        const p = self.progress;
        setProgress(p);
        if (bar) bar.style.width = `${p * 100}%`;
        const i = Math.min(STEPS.length - 1, Math.floor(p * STEPS.length + 0.001));
        if (i !== last) {
          last = i;
          setActive(i);
        }
      },
    });

    requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      st.kill();
    };
  }, [reduce]);

  const step = STEPS[active];
  const Icon = step.icon;

  return (
    <section className={`aw-steps${reduce ? " is-static" : ""}`} id="steps" ref={sectionRef}>
      <div className="aw-steps-pin">
        <div className="aw-steps-inner">
          <header className="aw-steps-head">
            <div>
              <span className="ember-badge">
                <Timer size={12} strokeWidth={2.25} aria-hidden="true" />
                How it works
              </span>
              <h2 className="aw-steps-title">
                Three clear steps
                <br />
                to a live portfolio
              </h2>
            </div>
            <a href="#hero-cta" className="btn btn-primary">
              Start for free
              <ArrowRight size={16} strokeWidth={2} />
            </a>
          </header>

          <div className="aw-stage">
            <div className="aw-stage-top">
              <div className="aw-stage-steps" role="list" aria-label="How it works steps">
                {STEPS.map((s, i) => (
                  <div
                    key={s.n}
                    role="listitem"
                    aria-current={i === active ? "step" : undefined}
                    className={`aw-stage-step${i === active ? " is-active" : ""}${i < active ? " is-done" : ""}`}
                  >
                    <span className="aw-stage-step-n">{s.n}</span>
                    <span className="aw-stage-step-label">{s.title}</span>
                  </div>
                ))}
              </div>
              <div className="aw-stage-bar" aria-hidden="true">
                <i ref={barRef} />
              </div>
            </div>

            <div className="aw-stage-body">
              <div className="aw-stage-copy">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={step.n}
                    initial={reduce ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: -10 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div className="aw-stage-kicker">
                      <span className="aw-stage-icon" aria-hidden="true">
                        <Icon size={18} strokeWidth={2} />
                      </span>
                      <span>Step {step.n}</span>
                    </div>
                    <h3>{step.title}</h3>
                    <p>{step.body}</p>
                    <span className="aw-stage-hint">{step.hint}</span>
                  </motion.div>
                </AnimatePresence>

                <p className="aw-steps-foot">
                  Prefer browsing first?{" "}
                  <Link href="/templates">See templates →</Link>
                </p>
              </div>

              <div className="aw-stage-visual" aria-hidden="true">
                {STEPS.map((s, i) => (
                  <div
                    key={s.n}
                    className={`aw-viz aw-viz--image${i === active ? " is-on" : ""}`}
                  >
                    <div className="aw-viz-frame">
                      <Image
                        src={s.image}
                        alt=""
                        fill
                        sizes="(max-width: 900px) 100vw, 520px"
                        className="aw-viz-img"
                        priority={i === 0}
                      />
                    </div>
                    <p className="aw-viz-caption">{s.caption}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="aw-stage-meta" aria-hidden="true">
              <span>{Math.round(progress * 100)}%</span>
              <span>{active + 1} / {STEPS.length}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
