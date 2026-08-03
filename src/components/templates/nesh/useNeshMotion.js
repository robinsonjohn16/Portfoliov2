"use client";

/**
 * Nesh motion engine — ports the heynesh.com animation language
 * (public/heynesh/index.html) onto the data-driven nesh template.
 *
 * Markup opts in with attributes instead of per-element JS:
 *   data-nesh="lines"   split-line mask reveal   (yPercent 100 → 0, stagger .1)
 *   data-nesh="rise"    card reveal              (y 10%, scale .88, opacity 0 → 1)
 *   data-nesh="pop"     chip / badge reveal      (scale .5, opacity 0 → 1)
 *   data-nesh="fade"    slow opacity settle      (duration 1.4)
 *   data-nesh="clip"    image wipe               (inset(100% 0 0 0) → inset(0))
 *   data-nesh="blur"    image blur-in            (blur(14px) + scale 1.06 → 0)
 *   data-nesh="width"   label pill grow          (width 0 → auto, expo.inOut)
 *   data-nesh-delay="0.3"          extra delay, seconds
 *   data-nesh-count="7"            number roll-up on enter
 *   data-nesh-hover                masked button label swap (text-only elements)
 *   data-nesh-track                horizontal scrubbed work track
 *
 * Registration is idempotent and re-runs on DOM changes, so sections that
 * re-render (filters, dashboard edits, section toggles) still animate.
 */

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";

const OUT = "power2.out";

/** heynesh's data-tl-from / data-tl-to pairs, transcribed. */
const PRESETS = {
  rise: {
    from: { y: "10%", opacity: 0, scale: 0.88 },
    to: { y: "0%", opacity: 1, scale: 1, duration: 1, ease: "power3.out" },
  },
  pop: {
    from: { scale: 0.5, opacity: 0 },
    to: { scale: 1, opacity: 1, duration: 0.8, ease: "back.out(1.6)" },
  },
  fade: {
    from: { opacity: 0 },
    to: { opacity: 1, duration: 1.4, ease: OUT },
  },
  clip: {
    from: { clipPath: "inset(100% 0% 0% 0%)" },
    to: { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.out" },
  },
  blur: {
    from: { filter: "blur(14px)", scale: 1.06, opacity: 0 },
    to: { filter: "blur(0px)", scale: 1, opacity: 1, duration: 1.4, ease: OUT },
  },
  width: {
    from: { width: 0, opacity: 0 },
    to: { width: "auto", opacity: 1, duration: 0.7, ease: "expo.inOut" },
  },
};

const nativeScroll = (el) => el?.scrollIntoView({ behavior: "smooth" });
const delayOf = (el) => parseFloat(el?.dataset?.neshDelay || "0") || 0;

/**
 * @param rootRef  ref to the template root element
 * @param enabled  false inside the dashboard preview — no smooth scroll, no sticky track
 * @returns ref holding `scrollTo(el)`, Lenis-aware once smooth scroll is live
 */
export function useNeshMotion(rootRef, enabled = true) {
  const apiRef = useRef({ scrollTo: nativeScroll });

  /* ── Smooth scroll (heynesh runs Lenis) ────────────────────────────────
     Own effect so content re-renders never tear down the page scroller. */
  useEffect(() => {
    if (!enabled) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }

    gsap.registerPlugin(ScrollTrigger);
    const api = apiRef.current;
    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)),
      smoothWheel: true,
    });
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    api.scrollTo = (el) => el && lenis.scrollTo(el, { offset: -72, duration: 1.2 });

    return () => {
      gsap.ticker.remove(raf);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      api.scrollTo = nativeScroll;
    };
  }, [enabled]);

  /* ── Reveals, counters, hover masks, horizontal work track ─────────── */
  useEffect(() => {
    const root = rootRef?.current;
    if (!root) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Markup is authored visible-by-default, so there is nothing to reveal.
      return undefined;
    }

    gsap.registerPlugin(ScrollTrigger, SplitText);

    const cleanups = [];
    const splits = [];
    /** Elements are claimed once; re-scans only pick up newly rendered nodes. */
    const claim = (sel) =>
      gsap.utils
        .toArray(root.querySelectorAll(sel))
        .filter((el) => !el.dataset.neshReady);
    const markReady = (els) => els.forEach((el) => (el.dataset.neshReady = "1"));

    const register = () => {
      /* Split-line reveals */
      const lines = claim('[data-nesh="lines"]');
      markReady(lines);
      lines.forEach((el) => {
        const delay = delayOf(el);
        splits.push(
          SplitText.create(el, {
            type: "lines",
            mask: "lines",
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.lines, {
                yPercent: 100,
                duration: 0.6,
                stagger: 0.1,
                delay,
                ease: OUT,
                scrollTrigger: { trigger: el, start: "top 88%", once: true },
              }),
          }),
        );
      });

      /* Attribute-driven reveals, batched so grids stagger */
      Object.entries(PRESETS).forEach(([name, { from, to }]) => {
        const els = claim(`[data-nesh="${name}"]`);
        if (!els.length) return;
        markReady(els);
        gsap.set(els, from);
        ScrollTrigger.batch(els, {
          start: "top 88%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              ...to,
              stagger: 0.08,
              delay: (i, target) => delayOf(target),
              overwrite: true,
            }),
        });
      });

      /* Number roll-up
         ponytail: value tween instead of heynesh's per-digit mask tracks —
         same read at a fraction of the code. Swap in digit tracks only if
         the odometer look is specifically asked for. */
      const counters = claim("[data-nesh-count]");
      markReady(counters);
      counters.forEach((el) => {
        const end = parseFloat(el.dataset.neshCount);
        if (!Number.isFinite(end)) return;
        const suffix = el.dataset.neshCountSuffix || "";
        const box = { v: 0 };
        gsap.to(box, {
          v: end,
          duration: 1.6,
          ease: "power2.inOut",
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
          onUpdate: () => {
            el.textContent = `${Math.round(box.v)}${suffix}`;
          },
        });
      });

      /* Masked button label swap (heynesh [data-button-hover]) */
      const buttons = claim("[data-nesh-hover]");
      markReady(buttons);
      buttons.forEach((el) => {
        // Text-only labels only — anything with child nodes keeps its icons.
        if (el.children.length || !el.textContent.trim()) return;
        const label = el.textContent;
        el.textContent = "";
        el.classList.add("nesh-hover-mask");
        const real = document.createElement("span");
        real.className = "nesh-hover-real";
        real.textContent = label;
        const clone = document.createElement("span");
        clone.className = "nesh-hover-clone";
        clone.setAttribute("aria-hidden", "true");
        clone.textContent = label;
        el.append(real, clone);

        gsap.set(clone, { yPercent: 100 });
        const slide = (hovering) =>
          gsap.to([real, clone], {
            yPercent: (i) =>
              i === 0 ? (hovering ? -100 : 0) : hovering ? 0 : 100,
            duration: 0.4,
            ease: OUT,
            overwrite: true,
          });
        const enter = () => slide(true);
        const leave = () => slide(false);
        el.addEventListener("mouseenter", enter);
        el.addEventListener("mouseleave", leave);
        cleanups.push(() => {
          el.removeEventListener("mouseenter", enter);
          el.removeEventListener("mouseleave", leave);
        });
      });
    };

    const ctx = gsap.context(register, root);

    /* Horizontal work track: sticky viewport, scrubbed x.
       Mirrors heynesh's tall .work_section + sticky .work-sticky +
       .work-track. Desktop pointers only; touch keeps native swipe. */
    const mm = gsap.matchMedia();
    mm.add("(min-width: 992px) and (hover: hover)", () => {
      if (!enabled) return undefined;
      const track = root.querySelector("[data-nesh-track]");
      const section = track?.closest("section");
      const wrap = track?.parentElement;
      const sticky = track?.closest(".nesh-work-sticky");
      if (!track || !section || !wrap || !sticky) return undefined;

      const distance = () => Math.max(track.scrollWidth - wrap.clientWidth, 0);

      /* Extra scroll length = how far the track still has to travel. With
         few enough cards to fit on screen there is nothing to scrub, so the
         section keeps its natural height and never over-scrolls. */
      const sizeSection = () => {
        section.style.height = "";
        const d = distance();
        if (d > 0) section.style.height = `${sticky.offsetHeight + d}px`;
      };

      section.dataset.neshSticky = "on";
      sizeSection();

      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });

      // Re-measure before ScrollTrigger recalculates positions.
      ScrollTrigger.addEventListener("refreshInit", sizeSection);

      return () => {
        ScrollTrigger.removeEventListener("refreshInit", sizeSection);
        tween.scrollTrigger?.kill();
        tween.kill();
        gsap.set(track, { x: 0 });
        section.style.height = "";
        delete section.dataset.neshSticky;
      };
    });

    /* Re-scan whatever React swaps in — filtered projects, toggled sections,
       live dashboard edits. Debounced because registering mutates the DOM. */
    let pending = 0;
    const observer = new MutationObserver(() => {
      clearTimeout(pending);
      pending = setTimeout(() => {
        ctx.add(register);
        ScrollTrigger.refresh();
      }, 150);
    });
    observer.observe(root, { childList: true, subtree: true });

    requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      observer.disconnect();
      clearTimeout(pending);
      cleanups.forEach((fn) => fn());
      splits.forEach((s) => s.revert?.());
      mm.revert();
      ctx.revert();
      // Release the claims so a re-mount (React StrictMode, prop change)
      // registers these elements again instead of leaving them pre-hidden.
      root
        .querySelectorAll("[data-nesh-ready]")
        .forEach((el) => delete el.dataset.neshReady);
    };
  }, [rootRef, enabled]);

  return apiRef;
}

export default useNeshMotion;
