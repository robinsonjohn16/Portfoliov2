"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLenis } from "lenis/react";

/** Keeps GSAP ScrollTrigger in sync with Lenis + smooth in-page anchors. */
export function LenisScrollSync() {
  const lenis = useLenis();

  useLenis(() => {
    ScrollTrigger.update();
  });

  useEffect(() => {
    if (!lenis) return undefined;

    const html = document.documentElement;
    html.classList.add("has-lenis");

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      lenis.stop();
      return () => {
        html.classList.remove("has-lenis");
        lenis.start();
      };
    }

    const onClick = (e) => {
      const a = e.target.closest?.('a[href^="#"]');
      if (
        !a ||
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }
      const href = a.getAttribute("href");
      if (!href || href === "#") return;
      const root = a.closest(".aw-landing") || document;
      const target = root.querySelector?.(href) || document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, {
        offset: -88,
        duration: 1.25,
        easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)),
      });
    };

    document.addEventListener("click", onClick);

    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener("resize", onResize);
    requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("resize", onResize);
      html.classList.remove("has-lenis");
    };
  }, [lenis]);

  return null;
}

/**
 * Landing motion — hero entrance, scroll reveals, marquees, FAQ, nav menu.
 */
export function useLandingMotion(rootRef, enabled = true) {
  useEffect(() => {
    if (!enabled || !rootRef?.current) return;

    const root = rootRef.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.registerPlugin(ScrollTrigger);

    const EASE = "0.22,1,0.36,1";
    const q = (sel) => root.querySelector(sel);
    const qa = (sel) => gsap.utils.toArray(root.querySelectorAll(sel));
    const ownedTriggers = [];

    /* ── Hero title sequence ── */
    const title = q("[data-hero-title]");
    const fades = qa("[data-hero-fade]");
    const form = q("[data-hero-form]");
    const visual = q("[data-hero-visual]");

    if (!reduce) {
      if (title) gsap.set(title, { opacity: 0, y: 28 });
      fades.forEach((el) => gsap.set(el, { opacity: 0, y: 22 }));
      if (form) gsap.set(form, { opacity: 0, y: 26 });
      if (visual) gsap.set(visual, { opacity: 0, y: 32, scale: 0.96 });

      const tl = gsap.timeline({ defaults: { ease: EASE, duration: 1 } });
      if (title) tl.to(title, { opacity: 1, y: 0 }, 0.08);
      fades.forEach((el, i) => tl.to(el, { opacity: 1, y: 0 }, 0.16 + i * 0.08));
      if (form) tl.to(form, { opacity: 1, y: 0 }, 0.32);
      if (visual) tl.to(visual, { opacity: 1, y: 0, scale: 1 }, 0.28);
    }

    /* ── Scroll reveals ── */
    qa("[data-reveal]").forEach((el, i) => {
      if (reduce) {
        gsap.set(el, { clearProps: "all", opacity: 1 });
        return;
      }
      gsap.set(el, { opacity: 0, y: 36 });
      ownedTriggers.push(
        ScrollTrigger.create({
          trigger: el,
          start: "top 88%",
          once: true,
          onEnter: () => {
            gsap.to(el, {
              opacity: 1,
              y: 0,
              duration: 0.95,
              ease: EASE,
              delay: (i % 4) * 0.06,
              overwrite: true,
            });
          },
        }),
      );
    });

    /* ── Marquee ── */
    const track = q("[data-logo-marquee]");
    if (track && !reduce) {
      if (!track.dataset.marqueeReady) {
        track.innerHTML = track.innerHTML + track.innerHTML;
        track.dataset.marqueeReady = "1";
      }
      gsap.set(track, { xPercent: 0 });
      gsap.to(track, {
        xPercent: -50,
        duration: 32,
        ease: "none",
        repeat: -1,
      });
    }

    /* ── FAQ accordion ── */
    const faq = q("[data-faq]");
    const faqCleanups = [];
    if (faq) {
      const items = [...faq.querySelectorAll("details")];
      items.forEach((item) => {
        const summary = item.querySelector("summary");
        const onClick = (e) => {
          e.preventDefault();
          const open = !item.open;
          items.forEach((other) => {
            if (other !== item && other.open) animateFaq(other, false);
          });
          animateFaq(item, open);
        };
        summary?.addEventListener("click", onClick);
        faqCleanups.push(() => summary?.removeEventListener("click", onClick));
      });

      function animateFaq(item, open) {
        const body = item.querySelector(".faq-body");
        if (!body) return;
        if (reduce) {
          item.open = open;
          return;
        }
        if (open) {
          item.open = true;
          gsap.fromTo(
            body,
            { height: 0, opacity: 0 },
            { height: "auto", opacity: 1, duration: 0.45, ease: EASE },
          );
        } else {
          gsap.to(body, {
            height: 0,
            opacity: 0,
            duration: 0.4,
            ease: EASE,
            onComplete: () => {
              item.open = false;
              gsap.set(body, { clearProps: "height,opacity" });
            },
          });
        }
      }
    }

    /* ── Nav + menu ── */
    const nav = q("[data-nav]");
    const onScroll = () => nav?.classList.toggle("is-scrolled", window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });

    const menuBtns = qa("[data-menu-btn]");
    const menuOverlay = q("[data-menu-overlay]");
    const primaryMenuBtn = q(".nav-menu[data-menu-btn]");
    function setMenu(open) {
      primaryMenuBtn?.setAttribute("aria-expanded", String(open));
      menuOverlay?.classList.toggle("is-open", open);
      document.body.style.overflow = open ? "hidden" : "";
    }
    const onMenu = () => {
      const open = primaryMenuBtn?.getAttribute("aria-expanded") !== "true";
      setMenu(open);
    };
    menuBtns.forEach((btn) => btn.addEventListener("click", onMenu));
    const menuLinks = menuOverlay ? [...menuOverlay.querySelectorAll("a")] : [];
    const onMenuLink = () => setMenu(false);
    menuLinks.forEach((a) => a.addEventListener("click", onMenuLink));
    const onOverlay = (e) => {
      if (e.target === menuOverlay) setMenu(false);
    };
    menuOverlay?.addEventListener("click", onOverlay);
    const onKey = (e) => {
      if (e.key === "Escape") setMenu(false);
    };
    document.addEventListener("keydown", onKey);

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);
    requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      faqCleanups.forEach((fn) => fn());
      window.removeEventListener("scroll", onScroll);
      menuBtns.forEach((btn) => btn.removeEventListener("click", onMenu));
      menuLinks.forEach((a) => a.removeEventListener("click", onMenuLink));
      menuOverlay?.removeEventListener("click", onOverlay);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("load", onLoad);
      document.body.style.overflow = "";
      ownedTriggers.forEach((t) => t.kill());
      gsap.killTweensOf(track || []);
    };
  }, [rootRef, enabled]);
}
