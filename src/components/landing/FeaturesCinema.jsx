"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const FRAMES = [
  {
    n: "01",
    title: "Project structure",
    body: "Each project becomes its own section with a cover and case-study body.",
    visual: "structure",
  },
  {
    n: "02",
    title: "Images, full-res",
    body: "Extracted cleanly, then served responsively across devices.",
    visual: "images",
  },
  {
    n: "03",
    title: "Type & palette",
    body: "Matched to a calm, web-ready zinc pairing you can edit anytime.",
    visual: "type",
  },
];

/**
 * Features — cinematic extraction reel.
 * Chapter strip + full-bleed stage visual (not a card grid).
 */
export default function FeaturesCinema() {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef(null);
  const frame = FRAMES[active];

  useEffect(() => {
    if (reduce || paused) return undefined;
    timerRef.current = window.setInterval(() => {
      setActive((i) => (i + 1) % FRAMES.length);
    }, 4200);
    return () => window.clearInterval(timerRef.current);
  }, [reduce, paused, active]);

  return (
    <section
      className="fx-cinema"
      id="features"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false);
      }}
    >
      <div className="fx-cinema-atmosphere" aria-hidden="true">
        <div className="fx-cinema-vignette" />
        <div className="fx-cinema-grain" />
        <div className="fx-cinema-scan" />
      </div>

      <div className="fx-cinema-shell">
        <header className="fx-cinema-head" data-reveal>
          <span className="mono-label">FROM THE FILE</span>
          <h2 className="fx-cinema-title">What comes across from the file</h2>
          <p className="fx-cinema-lede">
            Not a form dump — a structured portfolio, frame by frame.
          </p>
        </header>

        <div className="fx-cinema-stage" data-reveal>
          <nav className="fx-cinema-chapters" aria-label="Extracted layers">
            {FRAMES.map((f, i) => (
              <button
                key={f.n}
                type="button"
                className={`fx-cinema-chapter${i === active ? " is-active" : ""}`}
                aria-current={i === active ? "true" : undefined}
                onClick={() => setActive(i)}
              >
                <span className="fx-cinema-chapter-n">{f.n}</span>
                <span className="fx-cinema-chapter-label">{f.title}</span>
                <i className="fx-cinema-chapter-bar" aria-hidden="true" />
              </button>
            ))}
          </nav>

          <div className="fx-cinema-screen">
            <AnimatePresence mode="wait">
              <motion.div
                key={frame.n}
                className="fx-cinema-frame"
                initial={reduce ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -12 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="fx-cinema-copy">
                  <span className="fx-cinema-index">{frame.n}</span>
                  <h3>{frame.title}</h3>
                  <p>{frame.body}</p>
                </div>

                <div className="fx-cinema-visual" aria-hidden="true" data-visual={frame.visual}>
                  {frame.visual === "structure" && (
                    <div className="fx-viz fx-viz--structure">
                      <div className="fx-viz-cover">
                        <span>Cover</span>
                      </div>
                      <div className="fx-viz-body">
                        <em>Case study</em>
                        <b /><b /><b />
                      </div>
                    </div>
                  )}
                  {frame.visual === "images" && (
                    <div className="fx-viz fx-viz--images">
                      <div className="fx-viz-shot fx-viz-shot--hero" />
                      <div className="fx-viz-shot" />
                      <div className="fx-viz-shot" />
                      <div className="fx-viz-shot" />
                    </div>
                  )}
                  {frame.visual === "type" && (
                    <div className="fx-viz fx-viz--type">
                      <div className="fx-viz-swatches">
                        <i style={{ background: "#09090b" }} />
                        <i style={{ background: "#27272a" }} />
                        <i style={{ background: "#71717a" }} />
                        <i style={{ background: "#f4f4f5" }} />
                      </div>
                      <div className="fx-viz-specimen">
                        <span>Aa</span>
                        <em>Zinc · DM Sans</em>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="fx-cinema-progress" aria-hidden="true">
              <i
                key={`${frame.n}-${paused}`}
                className={paused || reduce ? "is-paused" : ""}
                style={{ animationDuration: "4.2s" }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
