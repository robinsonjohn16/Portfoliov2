"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import dynamic from "next/dynamic";
import Cursor from "./Cursor";
import {
  ArchiveIndex,
  CaseFile,
  Documents,
  DocLightbox,
  TheWall,
  SecretArchive,
  CubeSection,
  Timeline,
  Editorial,
  Footer,
} from "./Sections";
import { experienceIdentity } from "@/lib/experience-portfolio";
import "./archive.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const Hero3D = dynamic(() => import("./Hero3D"), { ssr: false });

function Opening({ onDone, titleLine1, titleLine2 }) {
  const root = useRef(null);

  useGSAP(
    () => {
      const tl = gsap.timeline({
        onComplete: () => {
          gsap.to(root.current, {
            opacity: 0,
            duration: 0.8,
            ease: "power2.inOut",
            onComplete: onDone,
          });
        },
      });

      tl.to(".aos-opening__line", {
        width: "min(70vw, 420px)",
        duration: 1.2,
        ease: "power3.inOut",
      })
        .to(".aos-opening__num", { opacity: 1, duration: 0.6 }, "-=0.3")
        .to(".aos-opening__title", { opacity: 1, duration: 0.9 }, "-=0.1")
        .to({}, { duration: 0.85 });
    },
    { scope: root }
  );

  return (
    <div ref={root} className="aos-opening" aria-hidden>
      <div className="aos-opening__line" />
      <p className="aos-opening__num">ARCHIVE 001</p>
      <h1 className="aos-opening__title">
        <span>{titleLine1 || "THE ARCHIVE"}</span>
        <span>{titleLine2 || "OF SECRETS"}</span>
      </h1>
    </div>
  );
}

function Hero({ lowPower, headline, titleLine1, titleLine2 }) {
  const section = useRef(null);
  const scrollProgress = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const [hero3dActive, setHero3dActive] = useState(true);
  const alive = useRef(true);

  useEffect(() => {
    if (lowPower) return undefined;
    const onMove = (e) => {
      pointer.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [lowPower]);

  useGSAP(
    () => {
      gsap.to(".aos-hero__copy", {
        opacity: 1,
        duration: 1.2,
        delay: 0.2,
        ease: "power2.out",
      });

      const st = ScrollTrigger.create({
        trigger: section.current,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          scrollProgress.current = self.progress;
          const p = self.progress;
          gsap.set(".aos-hero__copy", {
            opacity: Math.max(0, 1 - p * 2.2),
            x: -p * 80,
          });
          gsap.set(".aos-hero__title-block", {
            opacity: gsap.utils.clamp(0, 1, (p - 0.35) * 2.2),
          });
          gsap.set(".aos-hero__scroll", { opacity: Math.max(0, 1 - p * 4) });

          if (!lowPower) {
            if (p > 0.82 && alive.current) {
              alive.current = false;
              setHero3dActive(false);
            } else if (p < 0.7 && !alive.current) {
              alive.current = true;
              setHero3dActive(true);
            }
          }
        },
      });

      return () => st.kill();
    },
    { scope: section, dependencies: [lowPower] }
  );

  return (
    <section ref={section} className="aos-hero" id="hero">
      <div className="aos-hero__sticky">
        {lowPower ? (
          <div className="aos-hero__fallback" aria-hidden>
            <div className="aos-hero__fallback-box" />
          </div>
        ) : hero3dActive ? (
          <Hero3D
            scrollProgress={scrollProgress}
            pointer={pointer}
            active={hero3dActive}
            lowPower={lowPower}
          />
        ) : (
          <div className="aos-hero__fallback" aria-hidden />
        )}
        <div className="aos-hero__copy">
          <p>{headline || "Some stories were never meant to be found."}</p>
        </div>
        <div className="aos-hero__title-block">
          <h1>
            {titleLine1 || "THE ARCHIVE"}
            <br />
            {titleLine2 || "OF SECRETS"}
          </h1>
        </div>
        <p className="aos-hero__scroll">SCROLL</p>
      </div>
    </section>
  );
}

function detectDevice() {
  if (typeof window === "undefined") {
    return { mobile: false, lowPower: false };
  }
  const narrow = window.matchMedia("(max-width: 800px)").matches;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mem = navigator.deviceMemory;
  const low =
    narrow || coarse || reduce || (typeof mem === "number" && mem <= 4);
  return { mobile: narrow || coarse, lowPower: low };
}

export default function ArchiveOfSecrets({ portfolio } = {}) {
  const identity = experienceIdentity(portfolio);
  const titleLine1 = identity.name || "THE ARCHIVE";
  const titleLine2 = identity.name ? "ARCHIVE" : "OF SECRETS";
  const [booted, setBooted] = useState(false);
  const [device, setDevice] = useState(detectDevice);
  const { mobile, lowPower } = device;
  const [caseEntry, setCaseEntry] = useState(null);
  const [caseOpen, setCaseOpen] = useState(false);
  const [secretOpen, setSecretOpen] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const curtain = useRef(null);
  const lenisRef = useRef(null);

  useEffect(() => {
    const onResize = () => setDevice(detectDevice());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (!booted) {
      document.documentElement.style.overflow = "hidden";
      return;
    }
    document.documentElement.style.overflow = "";

    const lenis = new Lenis({
      smoothWheel: true,
      syncTouch: false,
      lerp: 0.085,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);
    let rafId = 0;
    const raf = (t) => {
      lenis.raf(t);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    ScrollTrigger.refresh();

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [booted]);

  useEffect(() => {
    const locked = caseOpen || secretOpen || !!lightbox;
    if (lenisRef.current) {
      if (locked) lenisRef.current.stop();
      else lenisRef.current.start();
    }
    document.documentElement.style.overflow = locked || !booted ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [caseOpen, secretOpen, lightbox, booted]);

  const playCurtain = useCallback((fn) => {
    const el = curtain.current;
    if (!el) {
      fn();
      return;
    }
    const tl = gsap.timeline();
    tl.set(el, { transformOrigin: "top", pointerEvents: "auto" })
      .to(el, { scaleY: 1, duration: 0.45, ease: "power3.inOut" })
      .add(() => fn())
      .set(el, { transformOrigin: "bottom" })
      .to(el, { scaleY: 0, duration: 0.5, ease: "power3.inOut" })
      .set(el, { pointerEvents: "none", transformOrigin: "top" });
  }, []);

  const openCase = useCallback(
    (entry) => {
      playCurtain(() => {
        setCaseEntry(entry);
        setCaseOpen(true);
      });
    },
    [playCurtain]
  );

  const closeCase = useCallback(() => {
    playCurtain(() => {
      setCaseOpen(false);
      setCaseEntry(null);
    });
  }, [playCurtain]);

  return (
    <div className={`aos-experience${mobile ? " is-mobile" : ""}`}>
      <div className="aos-grain" aria-hidden />
      <div className="aos-vignette" aria-hidden />
      <div className="aos-leak" aria-hidden />
      <div ref={curtain} className="aos-curtain" aria-hidden />
      <Cursor enabled={!mobile && booted} />

      {!booted ? (
        <Opening
          onDone={() => setBooted(true)}
          titleLine1={titleLine1}
          titleLine2={titleLine2}
        />
      ) : null}

      {booted ? (
        <>
          <Hero
            lowPower={lowPower}
            headline={identity.headline || identity.summary}
            titleLine1={titleLine1}
            titleLine2={titleLine2}
          />
          <ArchiveIndex onOpen={openCase} />
          <Documents
            onSecret={() => setSecretOpen(true)}
            onOpenDoc={setLightbox}
          />
          <TheWall onSecret={() => setSecretOpen(true)} />
          <CubeSection lowPower={lowPower} />
          <Timeline />
          <Editorial />
          <Footer />
        </>
      ) : null}

      <CaseFile entry={caseEntry} open={caseOpen} onClose={closeCase} />
      <SecretArchive open={secretOpen} onClose={() => setSecretOpen(false)} />
      <DocLightbox doc={lightbox} onClose={() => setLightbox(null)} />
    </div>
  );
}
