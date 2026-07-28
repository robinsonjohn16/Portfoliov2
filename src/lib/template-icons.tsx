/**
 * Centralized icon abstraction for all portfolio templates.
 *
 * Rendering engine decides visuals. Templates store semantic data
 * ({ platform: "github", style: "default" }) and call getTemplateIcon().
 *
 * Usage:
 *   getTemplateIcon("github")                           // default style
 *   getTemplateIcon("github", { style: "colored" })    // brand-colored circle
 *   getTemplateIcon("github", { size: 20, style: "rounded" })
 *
 * Available styles:
 *   default    — bare SVG, inherits currentColor
 *   rounded    — circle container, semi-transparent bg
 *   square     — rounded-square container, semi-transparent bg
 *   colored    — circle, full brand color bg, white icon
 *   monochrome — bare SVG, forced gray filter
 *   glass      — circle, frosted-glass white bg, colored icon
 *   gradient   — circle, gradient from brand color to lighter shade
 */

import React from "react";

// ─────────────────────── types ───────────────────────

export type IconStyle =
  | "default"
  | "rounded"
  | "square"
  | "colored"
  | "monochrome"
  | "glass"
  | "gradient";

export interface IconOptions {
  size?: number;
  style?: IconStyle;
  className?: string;
  /** Override the wrapper element (only applies to non-default styles). Defaults to "span". */
  as?: "span" | "div";
}

interface PlatformDef {
  label: string;
  brandColor: string;
  /** hex to build a lighter gradient stop from */
  brandColorLight?: string;
  /** one or more SVG path elements as strings */
  paths: string[];
  viewBox?: string;
}

// ─────────────────────── platform registry ───────────────────────

export const PLATFORM_REGISTRY: Record<string, PlatformDef> = {
  github: {
    label: "GitHub",
    brandColor: "#24292e",
    brandColorLight: "#57606a",
    paths: [
      "M12 .5C5.37.5 0 5.87 0 12.5c0 5.3 3.44 9.8 8.2 11.38.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.6-4.04-1.6-.54-1.38-1.33-1.75-1.33-1.75-1.09-.74.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.48 1 .11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 3-.4c1.02 0 2.04.14 3 .4 2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.9 1.24 3.22 0 4.61-2.8 5.63-5.48 5.92.43.37.82 1.1.82 2.22v3.3c0 .32.21.7.83.58C20.57 22.3 24 17.8 24 12.5 24 5.87 18.63.5 12 .5z",
    ],
  },
  linkedin: {
    label: "LinkedIn",
    brandColor: "#0A66C2",
    brandColorLight: "#378fe9",
    paths: [
      "M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.38V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.26 2.37 4.26 5.45v6.29zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zm1.78 13.02H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z",
    ],
  },
  twitter: {
    label: "Twitter / X",
    brandColor: "#000000",
    brandColorLight: "#536471",
    paths: [
      "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
    ],
  },
  instagram: {
    label: "Instagram",
    brandColor: "#E4405F",
    brandColorLight: "#fd5949",
    paths: [
      "M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 1.5A4.25 4.25 0 0 0 3.5 7.75v8.5a4.25 4.25 0 0 0 4.25 4.25h8.5a4.25 4.25 0 0 0 4.25-4.25v-8.5A4.25 4.25 0 0 0 16.25 3.5h-8.5z",
      "M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 1.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM17.5 6.2a1.05 1.05 0 1 1 0 2.1 1.05 1.05 0 0 1 0-2.1z",
    ],
  },
  youtube: {
    label: "YouTube",
    brandColor: "#FF0000",
    brandColorLight: "#ff4444",
    paths: [
      "M21.6 7.2a2.9 2.9 0 0 0-2-2C17.8 4.7 12 4.7 12 4.7s-5.8 0-7.6.5a2.9 2.9 0 0 0-2 2A30.6 30.6 0 0 0 2 12a30.6 30.6 0 0 0 .4 4.8 2.9 2.9 0 0 0 2 2c1.8.5 7.6.5 7.6.5s5.8 0 7.6-.5a2.9 2.9 0 0 0 2-2A30.6 30.6 0 0 0 22 12a30.6 30.6 0 0 0-.4-4.8zM10 15.5v-7l6 3.5-6 3.5z",
    ],
  },
  dribbble: {
    label: "Dribbble",
    brandColor: "#EA4C89",
    brandColorLight: "#f082ac",
    paths: [
      "M12 2.5a9.5 9.5 0 1 0 9.5 9.5A9.51 9.51 0 0 0 12 2.5zm6.95 4.38a8 8 0 0 1 1.03 3.45 23.4 23.4 0 0 0-5.18-.14 20.7 20.7 0 0 0-1.2-2.38 13.8 13.8 0 0 0 5.35-.93zM12 4a8 8 0 0 1 5.57 2.27 12.1 12.1 0 0 1-4.77.77A32 32 0 0 0 10.8 4.2 8.1 8.1 0 0 1 12 4zM9.2 4.6a30 30 0 0 1 2.03 2.84 34.5 34.5 0 0 1-5.84.72A8.02 8.02 0 0 1 9.2 4.6zM4.68 9.67a36.4 36.4 0 0 0 7.33-.96q.51.96.93 1.92c-.27.08-.55.16-.83.25a15.3 15.3 0 0 0-6.02 3.1A7.98 7.98 0 0 1 4.68 9.67zm2.52 5.55a13.7 13.7 0 0 1 5.4-2.94c.18-.06.36-.11.54-.16a27.4 27.4 0 0 1 1.3 5.45A7.97 7.97 0 0 1 7.2 15.22zm8.73 2.03a29.5 29.5 0 0 0-1.2-4.86 22.1 22.1 0 0 1 5.2.23 8.02 8.02 0 0 1-4 4.59z",
    ],
  },
  behance: {
    label: "Behance",
    brandColor: "#1769FF",
    brandColorLight: "#5b8cff",
    paths: [
      "M3 6.5h6.2c2.8 0 4.5 1.3 4.5 3.5 0 1.4-.7 2.4-1.8 2.9 1.5.4 2.4 1.6 2.4 3.3 0 2.5-2 4-5.1 4H3V6.5zm5.9 5.4c1.2 0 1.9-.5 1.9-1.5 0-1-.7-1.5-1.9-1.5H5.8v3h3.1zm.2 5.1c1.3 0 2.1-.6 2.1-1.7 0-1.1-.8-1.7-2.1-1.7H5.8v3.4h3.3zM15.8 8h5.2v1.4h-5.2V8zm5.5 7h-4.6c.1 1.2.9 1.9 2.1 1.9.8 0 1.4-.3 1.7-.9h1.7c-.4 1.6-1.8 2.6-3.5 2.6-2.4 0-3.9-1.7-3.9-4s1.6-4 3.9-4c2.5 0 3.8 1.8 3.6 4.4zm-4.6-1.3h2.9c-.1-1-.7-1.6-1.5-1.6-1 0-1.5.6-1.4 1.6z",
    ],
  },
  medium: {
    label: "Medium",
    brandColor: "#000000",
    brandColorLight: "#333333",
    paths: [
      "M4 6.5c.04-.4-.1-.8-.37-1.1L2.3 3.8V3.5h4.2l3.24 7.1 2.85-7.1h4.02v.3l-1.14 1.1a.7.7 0 0 0-.27.67v8.94a.7.7 0 0 0 .27.67l1.11 1.1v.3h-5.6v-.3l1.15-1.12c.11-.1.11-.13.11-.3V7.57l-3.2 8.1h-.43L4.9 7.56v6.1c-.03.25.06.5.25.67l1.49 1.8v.3H2.4v-.3l1.48-1.8c.19-.17.27-.43.22-.67V6.5z",
    ],
  },
  website: {
    label: "Website",
    brandColor: "#6366f1",
    brandColorLight: "#818cf8",
    viewBox: "0 0 24 24",
    paths: [
      // globe icon
      "M12 2a10 10 0 1 0 0 20A10 10 0 0 0 12 2zm0 1.5a8.5 8.5 0 0 1 5.47 2A13.3 13.3 0 0 1 14.7 7H9.3a13.3 13.3 0 0 1 2.7-3.5zm-2.15.36A14.8 14.8 0 0 0 7.7 7H4.5a8.52 8.52 0 0 1 5.35-3.14zm4.3 0A8.52 8.52 0 0 1 19.5 7h-3.2a14.8 14.8 0 0 0-2.15-3.14zM3.87 8.5h3.67A19.9 19.9 0 0 0 7.2 12c0 1.2.1 2.35.34 3.5H3.87A8.47 8.47 0 0 1 3.5 12c0-1.22.13-2.4.37-3.5zm5.2 0h5.86A18.4 18.4 0 0 1 15.3 12a18.4 18.4 0 0 1-.37 3.5H9.07A18.4 18.4 0 0 1 8.7 12c0-1.22.12-2.4.37-3.5zm7.39 0h3.67c.24 1.1.37 2.28.37 3.5s-.13 2.4-.37 3.5h-3.67c.24-1.15.34-2.3.34-3.5a19.9 19.9 0 0 0-.34-3.5zM4.5 17h3.2a14.8 14.8 0 0 0 2.15 3.14A8.52 8.52 0 0 1 4.5 17zm4.8 0h5.4a13.3 13.3 0 0 1-2.7 3.5A13.3 13.3 0 0 1 9.3 17zm7.2 0h3.2a8.52 8.52 0 0 1-5.35 3.14A14.8 14.8 0 0 0 16.5 17z",
    ],
  },
  link: {
    label: "Link",
    brandColor: "#64748b",
    brandColorLight: "#94a3b8",
    viewBox: "0 0 24 24",
    paths: [
      "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71",
      "M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71",
    ],
  },
  email: {
    label: "Email",
    brandColor: "#6366f1",
    brandColorLight: "#818cf8",
    viewBox: "0 0 24 24",
    paths: [
      "M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z",
      "M22 6l-10 7L2 6",
    ],
  },
  award: {
    label: "Award",
    brandColor: "#d97706",
    brandColorLight: "#f59e0b",
    viewBox: "0 0 24 24",
    paths: [
      "M12 2l2.4 4.9 5.4.8-3.9 3.8.9 5.3L12 14.8 7.2 16.8l.9-5.3L4.2 7.7l5.4-.8L12 2z",
    ],
  },
};

// canonical render order for social link rows
export const SOCIAL_ORDER = [
  "github", "linkedin", "twitter", "instagram",
  "youtube", "dribbble", "behance", "medium",
];

// ─────────────────────── svg builder ───────────────────────

function buildSvg(def: PlatformDef, size: number, color: string): React.ReactNode {
  return (
    <svg
      viewBox={def.viewBox ?? "0 0 24 24"}
      fill={color}
      width={size}
      height={size}
      aria-hidden="true"
    >
      {def.paths.map((d, i) => <path key={i} d={d} />)}
    </svg>
  );
}

// ─────────────────────── style wrappers ───────────────────────

const WRAPPER_BASE: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
};

function wrapRounded(icon: React.ReactNode, size: number, color: string): React.ReactNode {
  const pad = Math.round(size * 0.45);
  return (
    <span style={{
      ...WRAPPER_BASE,
      width: size + pad * 2,
      height: size + pad * 2,
      borderRadius: "50%",
      background: `color-mix(in srgb, ${color} 12%, transparent)`,
      padding: pad,
    }}>
      {icon}
    </span>
  );
}

function wrapSquare(icon: React.ReactNode, size: number, color: string): React.ReactNode {
  const pad = Math.round(size * 0.4);
  return (
    <span style={{
      ...WRAPPER_BASE,
      width: size + pad * 2,
      height: size + pad * 2,
      borderRadius: "30%",
      background: `color-mix(in srgb, ${color} 12%, transparent)`,
      padding: pad,
    }}>
      {icon}
    </span>
  );
}

function wrapColored(icon: React.ReactNode, size: number, brandColor: string): React.ReactNode {
  const pad = Math.round(size * 0.45);
  return (
    <span style={{
      ...WRAPPER_BASE,
      width: size + pad * 2,
      height: size + pad * 2,
      borderRadius: "50%",
      background: brandColor,
      padding: pad,
    }}>
      {icon}
    </span>
  );
}

function wrapGlass(icon: React.ReactNode, size: number): React.ReactNode {
  const pad = Math.round(size * 0.45);
  return (
    <span style={{
      ...WRAPPER_BASE,
      width: size + pad * 2,
      height: size + pad * 2,
      borderRadius: "50%",
      background: "rgba(255,255,255,0.15)",
      backdropFilter: "blur(8px)",
      WebkitBackdropFilter: "blur(8px)",
      border: "1px solid rgba(255,255,255,0.25)",
      padding: pad,
    }}>
      {icon}
    </span>
  );
}

function wrapGradient(icon: React.ReactNode, size: number, brandColor: string, lightColor: string): React.ReactNode {
  const pad = Math.round(size * 0.45);
  return (
    <span style={{
      ...WRAPPER_BASE,
      width: size + pad * 2,
      height: size + pad * 2,
      borderRadius: "50%",
      background: `linear-gradient(135deg, ${brandColor} 0%, ${lightColor} 100%)`,
      padding: pad,
    }}>
      {icon}
    </span>
  );
}

// ─────────────────────── main export ───────────────────────

/**
 * Returns a React node for a given platform icon.
 * If the platform is not in the registry, returns null.
 */
export function getTemplateIcon(
  platform: string,
  options: IconOptions = {},
): React.ReactNode {
  const key = platform?.toLowerCase?.() ?? "";
  const def = PLATFORM_REGISTRY[key];
  if (!def) return null;

  const { size = 18, style = "default", className } = options;

  switch (style) {
    case "rounded": {
      const svg = buildSvg(def, size, "currentColor");
      const wrapped = wrapRounded(svg, size, def.brandColor);
      return className
        ? <span className={className}>{wrapped}</span>
        : wrapped;
    }
    case "square": {
      const svg = buildSvg(def, size, "currentColor");
      const wrapped = wrapSquare(svg, size, def.brandColor);
      return className
        ? <span className={className}>{wrapped}</span>
        : wrapped;
    }
    case "colored": {
      const svg = buildSvg(def, size, "#ffffff");
      const wrapped = wrapColored(svg, size, def.brandColor);
      return className
        ? <span className={className}>{wrapped}</span>
        : wrapped;
    }
    case "monochrome": {
      const svg = buildSvg(def, size, "currentColor");
      return (
        <span style={{ filter: "grayscale(1)", opacity: 0.7 }} className={className}>
          {svg}
        </span>
      );
    }
    case "glass": {
      const svg = buildSvg(def, size, "currentColor");
      const wrapped = wrapGlass(svg, size);
      return className
        ? <span className={className}>{wrapped}</span>
        : wrapped;
    }
    case "gradient": {
      const svg = buildSvg(def, size, "#ffffff");
      const wrapped = wrapGradient(svg, size, def.brandColor, def.brandColorLight ?? def.brandColor);
      return className
        ? <span className={className}>{wrapped}</span>
        : wrapped;
    }
    default: {
      // "default" — bare SVG, inherits currentColor
      return (
        <svg
          viewBox={def.viewBox ?? "0 0 24 24"}
          fill="currentColor"
          width={size}
          height={size}
          aria-hidden="true"
          className={className}
        >
          {def.paths.map((d, i) => <path key={i} d={d} />)}
        </svg>
      );
    }
  }
}

/**
 * Returns the brand color for a platform (e.g. for hover effects).
 */
export function getPlatformColor(platform: string): string {
  return PLATFORM_REGISTRY[platform?.toLowerCase?.() ?? ""]?.brandColor ?? "currentColor";
}

/**
 * Returns the human-readable label for a platform.
 */
export function getPlatformLabel(platform: string): string {
  return PLATFORM_REGISTRY[platform?.toLowerCase?.() ?? ""]?.label ?? platform;
}

/** Match a custom link label/url to a known platform key for template icons. */
export function resolvePlatformFromLabel(label = "", url = ""): string {
  const haystack = `${label} ${url}`.toLowerCase();
  for (const key of SOCIAL_ORDER) {
    if (haystack.includes(key)) return key;
  }
  if (haystack.includes("twitter.com") || haystack.includes("x.com")) return "twitter";
  if (haystack.includes("mailto:") || haystack.includes("email")) return "email";
  if (haystack.includes("http") || haystack.includes("www.")) return "website";
  return "link";
}

/**
 * Ready-made social icon anchor tag. Renders nothing if href is falsy.
 */
export function SocialIconLink({
  platform,
  href,
  style = "default",
  size = 18,
  className = "",
  linkClassName = "",
  title,
}: {
  platform: string;
  href?: string | null;
  style?: IconStyle;
  size?: number;
  className?: string;
  linkClassName?: string;
  title?: string;
}) {
  if (!href) return null;
  const icon = getTemplateIcon(platform, { size, style, className });
  if (!icon) return null;
  const label = title ?? getPlatformLabel(platform);
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className={linkClassName}
    >
      {icon}
    </a>
  );
}
