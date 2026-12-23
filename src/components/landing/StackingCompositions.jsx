"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { useReducedMotion } from "./useReducedMotion";

/** Hash targets must be <a> — Next <Link href="/#…"> soft-nav loops RSC. */
function StackLink({ href, className, children }) {
  if (href.startsWith("#") || href.includes("/#")) {
    return <a href={href} className={className}>{children}</a>;
  }
  return <Link href={href} className={className}>{children}</Link>;
}

/**
 * Sticky stacking feature cards.
 * @see https://www.ui-layouts.com/components/stacking-card
 */
export default function StackingCompositions({ items = [], theme = "light" }) {
  const container = useRef(null);
  const reduce = useReducedMotion();
  const dark = theme === "dark";

  const { scrollYProgress } = useScroll({
    target: container,
    offset: ["start start", "end end"],
  });

  return (
    <div className={`stack-root${dark ? " is-dark" : " is-light"}`} ref={container}>
      {items.map((project, i) => {
        const targetScale = 1 - (items.length - i) * 0.05;
        return (
          <Card
            key={project.id}
            i={i}
            title={project.name}
            description={project.blurb}
            url={project.image}
            href={project.href || "#hero-cta"}
            cta={project.cta || "Learn more"}
            color={dark ? (project.colorDark || project.color) : project.color}
            progress={scrollYProgress}
            range={[i * 0.25, 1]}
            targetScale={targetScale}
            reduce={reduce}
          />
        );
      })}
    </div>
  );
}

function Card({
  i,
  title,
  description,
  url,
  href,
  cta,
  color,
  progress,
  range,
  targetScale,
  reduce,
}) {
  const container = useRef(null);

  const { scrollYProgress } = useScroll({
    target: container,
    offset: ["start end", "start start"],
  });

  const imageScale = useTransform(scrollYProgress, [0, 1], [2, 1]);
  const scale = useTransform(progress, range, [1, targetScale]);

  return (
    <div ref={container} className="stack-slot" style={{ zIndex: i + 1 }}>
      <motion.div
        className="stack-card"
        style={{
          "--stack-tint": color,
          scale: reduce ? 1 : scale,
          top: `calc(-5vh + ${i * 28}px)`,
          zIndex: i + 1,
        }}
      >
        <h2 className="stack-card-title">{title}</h2>
        <div className="stack-card-body">
          <div className="stack-card-copy">
            <p>{description}</p>
            <StackLink href={href} className="stack-card-link">
              {cta}
              <svg width="22" height="12" viewBox="0 0 22 12" fill="none" aria-hidden="true">
                <path
                  d="M21.5303 6.53033C21.8232 6.23744 21.8232 5.76256 21.5303 5.46967L16.7574 0.696699C16.4645 0.403806 15.9896 0.403806 15.6967 0.696699C15.4038 0.989592 15.4038 1.46447 15.6967 1.75736L19.9393 6L15.6967 10.2426C15.4038 10.5355 15.4038 11.0104 15.6967 11.3033C15.9896 11.5962 16.4645 11.5962 16.7574 11.3033L21.5303 6.53033ZM0 6.75L21 6.75V5.25L0 5.25L0 6.75Z"
                  fill="currentColor"
                />
              </svg>
            </StackLink>
          </div>
          <div className="stack-card-media">
            <motion.div
              className="stack-card-media-inner"
              style={{ scale: reduce ? 1 : imageScale }}
            >
              <Image
                src={url}
                alt={title}
                fill
                sizes="(max-width: 768px) 90vw, 40vw"
                className="stack-card-img"
              />
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
