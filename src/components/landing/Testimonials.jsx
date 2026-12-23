"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "./useReducedMotion";
import { MessagesSquare, Star } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const VOICES = [
  {
    quote:
      "I uploaded the same PDF I send to clients and had a polished portfolio live the same afternoon. Setup was genuinely effortless.",
    name: "Mara Ito",
    role: "Art director",
    company: "Studio North",
    rating: "5.0",
    when: "Mar 2026",
    avatar: "/landing/testimonials/mara.png",
  },
  {
    quote:
      "Finally a portfolio tool that feels product-ready, not like another design canvas. Import, refine, publish — done.",
    name: "Alex Chen",
    role: "Software engineer",
    company: "Lattice",
    rating: "4.9",
    when: "Feb 2026",
    avatar: "/landing/testimonials/alex.png",
  },
  {
    quote:
      "The templates are calm enough for client work and sharp enough that people notice. I switched layouts without rewriting everything.",
    name: "Jamie Smith",
    role: "Product designer",
    company: "Orbit",
    rating: "5.0",
    when: "Jan 2026",
    avatar: "/landing/testimonials/jamie.png",
  },
  {
    quote:
      "Custom domain connected without friction. I shared the link with prospects the same day I started.",
    name: "Daniel Cruz",
    role: "Freelance strategist",
    company: "Independent",
    rating: "4.9",
    when: "Dec 2025",
    avatar: "/landing/testimonials/daniel.png",
  },
  {
    quote:
      "Went from a messy résumé dump to a site I am proud to put in my email signature. Editing sections felt instant.",
    name: "Priya Nair",
    role: "Brand designer",
    company: "Atelier",
    rating: "5.0",
    when: "Nov 2025",
    avatar: "/landing/testimonials/priya.png",
  },
];

const STEP = 96;
const MOBILE_MQ = "(max-width: 900px)";

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function paintPerson(el, offset) {
  if (!el) return;
  const abs = Math.abs(offset);
  const y = offset * STEP;
  // Gentle bow toward the curve (left rail)
  const x = abs * abs * 7;
  const scale = clamp(1.12 - abs * 0.22, 0.68, 1.12);
  const opacity = abs > 2.15 ? 0 : clamp(1 - abs * 0.38, 0.22, 1);
  const on = abs < 0.45;

  el.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
  el.style.opacity = String(opacity);
  el.style.zIndex = String(Math.round(40 - abs * 10));
  el.style.pointerEvents = opacity < 0.2 ? "none" : "auto";
  el.classList.toggle("is-on", on);

  const meta = el.querySelector(".aw-arc-person-meta");
  if (meta) {
    const metaOpacity = clamp(1 - abs * 2.2, 0, 1);
    meta.style.opacity = String(metaOpacity);
    meta.style.transform = `translateX(${(1 - metaOpacity) * -8}px)`;
  }
}

/**
 * Scroll-driven arc testimonials with continuous motion + solid mobile UX.
 */
export default function Testimonials() {
  const sectionRef = useRef(null);
  const stRef = useRef(null);
  const peopleRef = useRef([]);
  const focusRef = useRef(0);
  const activeRef = useRef(0);
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  const applyFocus = (focus) => {
    focusRef.current = focus;
    peopleRef.current.forEach((el, i) => paintPerson(el, i - focus));
    const next = clamp(Math.round(focus), 0, VOICES.length - 1);
    if (next !== activeRef.current) {
      activeRef.current = next;
      setActive(next);
    }
  };

  useLayoutEffect(() => {
    applyFocus(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_MQ);
    const syncMq = () => setIsMobile(mq.matches);
    syncMq();
    mq.addEventListener?.("change", syncMq);

    if (reduce) {
      applyFocus(activeRef.current);
      return () => mq.removeEventListener?.("change", syncMq);
    }

    gsap.registerPlugin(ScrollTrigger);
    const section = sectionRef.current;
    if (!section) return undefined;

    let st;

    const mount = () => {
      st?.kill();
      stRef.current = null;
      if (mq.matches) {
        applyFocus(activeRef.current);
        return;
      }

      st = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.7,
        onUpdate: (self) => {
          const focus = self.progress * (VOICES.length - 1);
          applyFocus(focus);
        },
      });
      stRef.current = st;
      ScrollTrigger.refresh();
    };

    mount();
    const onChange = () => mount();
    const onResize = () => ScrollTrigger.refresh();
    mq.addEventListener?.("change", onChange);
    window.addEventListener("resize", onResize);

    return () => {
      st?.kill();
      stRef.current = null;
      mq.removeEventListener?.("change", onChange);
      mq.removeEventListener?.("change", syncMq);
      window.removeEventListener("resize", onResize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce]);

  // Mobile/reduced-motion has no scroll scrub, so reviews rotate on their own.
  // Self-chaining timeout: a tap re-runs this effect and restarts the dwell.
  useEffect(() => {
    if (!isMobile || reduce) return undefined;
    const id = setTimeout(() => {
      applyFocus((activeRef.current + 1) % VOICES.length);
    }, 4600);
    return () => clearTimeout(id);
  }, [isMobile, reduce, active]);

  const select = (i) => {
    const st = stRef.current;
    if (!st || isMobile || reduce) {
      applyFocus(i);
      peopleRef.current[i]?.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
      return;
    }
    const p = VOICES.length <= 1 ? 0 : i / (VOICES.length - 1);
    const y = st.start + (st.end - st.start) * p;
    window.scrollTo({ top: y, behavior: "smooth" });
  };

  const voice = VOICES[active];

  return (
    <section className="aw-reviews" id="testimonials" ref={sectionRef}>
      <div className="aw-reviews-pin">
        <div className="aw-reviews-inner">
          <header className="aw-reviews-head">
            <span className="mono-label aw-label-ico">
              <MessagesSquare size={13} strokeWidth={2.25} aria-hidden="true" />
              Customer reviews
            </span>
            <h2 className="section-title">People who shipped with Portfolify</h2>
            {!isMobile && !reduce && (
              <p className="aw-reviews-hint">Scroll to browse reviews</p>
            )}
          </header>

          <div className="aw-arc">
            <div className="aw-arc-rail" aria-label="Reviewers">
              <svg className="aw-arc-path" viewBox="0 0 120 420" preserveAspectRatio="none" aria-hidden="true">
                <path
                  d="M78 12 C 18 110, 18 310, 78 408"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>

              <div className="aw-arc-people">
                {VOICES.map((v, i) => (
                  <button
                    key={v.name}
                    type="button"
                    ref={(el) => {
                      peopleRef.current[i] = el;
                    }}
                    className={`aw-arc-person${i === active ? " is-on" : ""}`}
                    onClick={() => select(i)}
                    aria-pressed={i === active}
                    aria-label={`${v.name}, ${v.role}`}
                  >
                    <span className="aw-arc-avatar">
                      <img src={v.avatar} alt="" width={72} height={72} draggable={false} />
                    </span>
                    <span className="aw-arc-person-meta">
                      <strong>{v.name}</strong>
                      <span>
                        <Star size={11} strokeWidth={0} fill="currentColor" aria-hidden="true" />
                        {v.rating}
                        <em> on {v.when}</em>
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="aw-arc-quote-wrap">
              <span className="aw-arc-mark" aria-hidden="true">
                “
              </span>
              <AnimatePresence mode="wait">
                <motion.blockquote
                  key={voice.name}
                  className="aw-arc-quote"
                  initial={reduce ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                >
                  <p>{voice.quote}</p>
                  <footer>
                    <strong>{voice.name}</strong>
                    <span>
                      {voice.role} · {voice.company}
                    </span>
                  </footer>
                </motion.blockquote>
              </AnimatePresence>

              <div className="aw-arc-dots" role="tablist" aria-label="Review index">
                {VOICES.map((v, i) => (
                  <button
                    key={v.name}
                    type="button"
                    role="tab"
                    aria-selected={i === active}
                    aria-label={`Show review from ${v.name}`}
                    className={`aw-arc-dot${i === active ? " is-on" : ""}`}
                    onClick={() => select(i)}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
