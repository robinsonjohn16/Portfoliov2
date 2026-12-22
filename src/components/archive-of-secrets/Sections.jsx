"use client";

import { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ARCHIVE_ENTRIES,
  DOCUMENTS,
  WALL_IMAGES,
  TIMELINE,
  SECRET_LINES,
} from "./data";
import GlassCube from "./GlassCube";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function ArchiveIndex({ onOpen }) {
  return (
    <section className="aos-section aos-index" id="archive-index">
      <p className="aos-label">Archive Index</p>
      <h2 className="aos-h2">Case Files</h2>
      <p className="aos-lede">
        Six entries. Each one incomplete. Select a file to enter the record.
      </p>
      <ul className="aos-index__list">
        {ARCHIVE_ENTRIES.map((entry) => (
          <li key={entry.id} className="aos-index__item">
            <div
              className="aos-index__bg"
              style={{ backgroundImage: `url(${entry.hoverImage})` }}
              aria-hidden
            />
            <button
              type="button"
              className="aos-index__btn"
              data-cursor="ENTER"
              onClick={() => onOpen(entry)}
            >
              <span className="aos-index__num">{entry.id}</span>
              <span className="aos-index__title">{entry.title}</span>
              <span className="aos-index__meta">{entry.year}</span>
            </button>
            <span className="aos-index__line" aria-hidden />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function CaseFile({ entry, open, onClose }) {
  const root = useRef(null);
  const figure = useRef(null);

  useGSAP(
    () => {
      if (!open || !entry || !figure.current) return;
      const img = figure.current.querySelector("img");
      const tl = gsap.timeline();
      gsap.set(figure.current, { clipPath: "inset(0 100% 0 0)" });
      gsap.set(img, { scale: 1.08 });
      gsap.set(".aos-case__body p", { opacity: 0, y: 20 });

      tl.fromTo(
        ".aos-case__kicker, .aos-case__title, .aos-case__meta",
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.8, stagger: 0.08, ease: "power3.out" }
      )
        .to(
          figure.current,
          { clipPath: "inset(0 0% 0 0)", duration: 1.1, ease: "power4.inOut" },
          "-=0.4"
        )
        .to(img, { scale: 1, duration: 1.2, ease: "power2.out" }, "-=1")
        .to(
          ".aos-case__body p",
          { opacity: 1, y: 0, duration: 0.7, stagger: 0.12, ease: "power2.out" },
          "-=0.5"
        );

      gsap.to(img, {
        yPercent: 8,
        ease: "none",
        scrollTrigger: {
          trigger: root.current,
          scroller: root.current,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
        },
      });
    },
    { dependencies: [open, entry?.id], scope: root, revertOnUpdate: true }
  );

  if (!entry) return null;

  return (
    <div
      ref={root}
      className={`aos-case${open ? " is-open" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label={`Case ${entry.id}`}
    >
      <button
        type="button"
        className="aos-case__close"
        data-cursor="CLOSE"
        onClick={onClose}
      >
        CLOSE
      </button>
      <div className="aos-case__inner">
        <p className="aos-case__kicker">CASE {entry.id} · CONFIDENTIAL</p>
        <h2 className="aos-case__title">{entry.title}</h2>
        <dl className="aos-case__meta">
          <div>
            <dt>YEAR</dt>
            <dd>{entry.year}</dd>
          </div>
          <div>
            <dt>LOCATION</dt>
            <dd>{entry.location}</dd>
          </div>
          <div>
            <dt>STATUS</dt>
            <dd>{entry.status}</dd>
          </div>
        </dl>
        <figure ref={figure} className="aos-case__figure">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={entry.image} alt="" loading="lazy" />
        </figure>
        <div className="aos-case__body">
          {entry.body.map((para) => (
            <p key={para.slice(0, 24)}>{para}</p>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Documents({ onSecret, onOpenDoc }) {
  return (
    <section className="aos-section aos-docs" id="documents">
      <p className="aos-label">Physical Record</p>
      <h2 className="aos-h2">Documents</h2>
      <p className="aos-lede">
        Letters, blueprints, maps, tickets — paper that survived longer than
        its authors intended.
      </p>
      <div className="aos-docs__grid">
        {DOCUMENTS.map((doc) => (
          <button
            key={doc.id}
            type="button"
            className="aos-doc"
            data-cursor={doc.secret ? "DISCOVER" : doc.type === "image" ? "VIEW" : "OPEN"}
            onClick={() => (doc.secret ? onSecret() : onOpenDoc(doc))}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={doc.image} alt={doc.label} loading="lazy" />
            <span className="aos-doc__label">{doc.label}</span>
            {doc.secret ? <span className="aos-doc__mark" aria-hidden /> : null}
          </button>
        ))}
      </div>
    </section>
  );
}

export function DocLightbox({ doc, onClose }) {
  if (!doc) return null;
  return (
    <div className={`aos-lightbox${doc ? " is-open" : ""}`} role="dialog">
      <button
        type="button"
        className="aos-lightbox__close"
        data-cursor="CLOSE"
        onClick={onClose}
      >
        CLOSE
      </button>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={doc.image} alt={doc.label} />
    </div>
  );
}

export function TheWall({ onSecret }) {
  const stage = useRef(null);

  useGSAP(
    () => {
      const items = gsap.utils.toArray(".aos-wall__item");
      items.forEach((item, i) => {
        const dir = i % 2 === 0 ? 1 : -1;
        gsap.fromTo(
          item,
          { y: 40 * dir, x: 20 * -dir },
          {
            y: -50 * dir,
            x: 30 * dir,
            ease: "none",
            scrollTrigger: {
              trigger: stage.current,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      });
    },
    { scope: stage }
  );

  return (
    <section className="aos-section aos-wall" id="wall">
      <p className="aos-label">Evidence Wall</p>
      <h2 className="aos-h2">The Wall</h2>
      <p className="aos-lede">
        Fragments arranged by instinct, not chronology. One of them is marked.
      </p>
      <div ref={stage} className="aos-wall__stage">
        {WALL_IMAGES.map((img) => (
          <button
            key={img.id}
            type="button"
            className={`aos-wall__item${img.secret ? " is-secret" : ""}`}
            style={{
              width: `${img.w}%`,
              height: `${img.h}%`,
              left: `${img.x}%`,
              top: `${img.y}%`,
            }}
            data-cursor={img.secret ? "DISCOVER" : "VIEW"}
            onClick={() => img.secret && onSecret()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img.src} alt="" loading="lazy" />
            {img.secret ? (
              <>
                <span className="aos-doc__mark" aria-hidden />
                <span className="aos-wall__hint">LOOK CLOSER</span>
              </>
            ) : null}
          </button>
        ))}
      </div>
    </section>
  );
}

function SecretArchiveBody({ onClose }) {
  const [lineIndex, setLineIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const textRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    let char = 0;
    const full = SECRET_LINES[lineIndex] || "";
    gsap.set(textRef.current, { opacity: 0, filter: "blur(6px)" });

    const typeTimer = setInterval(() => {
      if (cancelled) return;
      char += 1;
      setTyped(full.slice(0, char));
      if (char >= full.length) {
        clearInterval(typeTimer);
        gsap.to(textRef.current, {
          opacity: 1,
          filter: "blur(0px)",
          duration: 0.6,
          ease: "power2.out",
        });
        if (lineIndex < SECRET_LINES.length - 1) {
          setTimeout(() => {
            if (!cancelled) {
              setTyped("");
              setLineIndex((i) => i + 1);
            }
          }, 1400);
        }
      }
    }, 38);

    gsap.to(textRef.current, {
      opacity: 1,
      filter: "blur(0px)",
      duration: 0.5,
      delay: 0.1,
    });

    return () => {
      cancelled = true;
      clearInterval(typeTimer);
    };
  }, [lineIndex]);

  return (
    <>
      <div className="aos-secret__scan" aria-hidden />
      <div className="aos-secret__line" aria-hidden />
      <div className="aos-secret__content">
        <p ref={textRef} className="aos-secret__line-text">
          {typed}
          <span className="aos-secret__cursor" aria-hidden />
        </p>
      </div>
      <button
        type="button"
        className="aos-secret__close"
        data-cursor="CLOSE"
        onClick={onClose}
      >
        RETURN TO ARCHIVE
      </button>
    </>
  );
}

export function SecretArchive({ open, onClose }) {
  return (
    <div className={`aos-secret${open ? " is-open" : ""}`} role="dialog">
      {open ? <SecretArchiveBody key="secret-body" onClose={onClose} /> : null}
    </div>
  );
}

export function CubeSection({ lowPower }) {
  const section = useRef(null);
  const progress = useRef(0);
  const [active, setActive] = useState(false);

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: section.current,
        start: "top bottom",
        end: "bottom top",
        onEnter: () => setActive(!lowPower),
        onEnterBack: () => setActive(!lowPower),
        onLeave: () => setActive(false),
        onLeaveBack: () => setActive(false),
        onUpdate: (self) => {
          progress.current = self.progress;
        },
      });
    },
    { scope: section, dependencies: [lowPower] }
  );

  return (
    <section ref={section} className="aos-section aos-cube" id="artifact">
      <div className="aos-cube__sticky">
        <div className="aos-cube__copy">
          <p className="aos-label">Restricted Artifact</p>
          <h2 className="aos-h2">Contained</h2>
          <p className="aos-lede">
            A glass enclosure. Something smaller inside — catalogued, never
            named. Scroll to turn it in the light.
          </p>
        </div>
        <div className="aos-cube__canvas-wrap">
          {lowPower || !active ? (
            <div className="aos-cube__fallback">
              <div className="aos-cube__fallback-shape" />
            </div>
          ) : (
            <GlassCube progress={progress} active={active} lowPower={lowPower} />
          )}
        </div>
      </div>
    </section>
  );
}

export function Timeline() {
  const wrap = useRef(null);
  const track = useRef(null);

  useGSAP(
    () => {
      const total = track.current.scrollWidth - wrap.current.clientWidth;
      gsap.to(track.current, {
        x: () => -Math.max(0, total),
        ease: "none",
        scrollTrigger: {
          trigger: wrap.current.parentElement,
          start: "top top+=10%",
          end: () => `+=${Math.max(total, 400)}`,
          scrub: 1,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
    },
    { scope: wrap }
  );

  return (
    <section className="aos-section aos-timeline" id="timeline">
      <p className="aos-label">Chronology</p>
      <h2 className="aos-h2">Timeline</h2>
      <p className="aos-lede">
        Vertical scroll moves the years. Each mark opens another layer of the
        archive.
      </p>
      <div ref={wrap} className="aos-timeline__track-wrap">
        <div ref={track} className="aos-timeline__track">
          {TIMELINE.map((item) => (
            <article key={item.year} className="aos-timeline__item">
              <h3 className="aos-timeline__year">{item.year}</h3>
              <p className="aos-timeline__title">
                {item.id} · {item.title}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Editorial() {
  const root = useRef(null);

  useGSAP(
    () => {
      gsap.utils.toArray(".aos-editorial__pull").forEach((el) => {
        gsap.from(el, {
          opacity: 0,
          x: -30,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 80%" },
        });
      });

      gsap.utils.toArray(".aos-editorial__figure img").forEach((img) => {
        gsap.fromTo(
          img,
          { clipPath: "inset(20% 0 20% 0)", scale: 1.12, filter: "blur(8px) grayscale(0.5)" },
          {
            clipPath: "inset(0% 0 0% 0)",
            scale: 1,
            filter: "blur(0px) grayscale(0.3)",
            ease: "none",
            scrollTrigger: {
              trigger: img.parentElement,
              start: "top 85%",
              end: "top 30%",
              scrub: true,
            },
          }
        );
      });
    },
    { scope: root }
  );

  return (
    <section ref={root} className="aos-section aos-editorial" id="story">
      <p className="aos-label">Long Form</p>
      <h2 className="aos-h2">Editorial</h2>
      <div className="aos-editorial__grid">
        <aside className="aos-editorial__side">
          <div>FILE SERIES</div>
          <div>ARCHIVE OF SECRETS</div>
          <div>—</div>
          <div>WORDS · CURATORIAL</div>
          <div>IMAGES · UNKNOWN</div>
          <div>STATUS · PARTIAL</div>
        </aside>
        <article className="aos-editorial__article">
          <p>
            There are rooms designed to be forgotten. Not abandoned —
            forgotten, which is quieter and more deliberate. This archive is
            one of those rooms. Its inventory grew in the dark, filed under
            numbers that never appeared in public ledgers.
          </p>
          <p>
            Visitors are rare. Those who arrive usually believe they are
            looking for something specific: a name, a date, a photograph of a
            building that no longer stands. What they find instead is
            adjacency — objects that refuse to explain themselves, documents
            that answer questions no one asked.
          </p>
          <blockquote className="aos-editorial__pull">
            Some stories were never meant to be found.
          </blockquote>
          <figure className="aos-editorial__figure">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1800&q=80"
              alt=""
              loading="lazy"
            />
            <figcaption className="aos-editorial__caption">
              PLATE 03 · COASTAL ARCHIVE · 1992
            </figcaption>
          </figure>
          <p>
            The letter from 1978 still smells faintly of tobacco. The
            blueprint from 2001 folds along a crease that was never drawn. The
            recording from Studio B ends mid-sentence — or mid-thought —
            depending on who listens.
          </p>
          <blockquote className="aos-editorial__pull">
            The red mark was a door.
          </blockquote>
          <p>
            We do not claim completeness. Completeness would be dishonest.
            What we offer is atmosphere, evidence, and the occasional
            impossibility: a sealed object that turns in light that should not
            exist on a page.
          </p>
          <figure className="aos-editorial__figure">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=1800&q=80"
              alt=""
              loading="lazy"
            />
            <figcaption className="aos-editorial__caption">
              PLATE 01 · THE LETTER · 1978
            </figcaption>
          </figure>
          <p>
            If you found the secret file, you already know: the archive
            watches back. Close the drawer carefully. Some doors prefer to
            stay open once opened.
          </p>
        </article>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="aos-footer">
      <p>The Archive of Secrets</p>
      <span>CONFIDENTIAL · END OF FILE</span>
    </footer>
  );
}
