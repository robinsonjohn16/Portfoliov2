'use client';

import { Icon } from "@iconify/react";
import { resolveIconFromLabelSync } from "@/lib/icon-suggest";

/** True when value is an image URL/path (not an Iconify id like `logos:react`). */
export function isSavedImageSrc(value) {
  if (!value || typeof value !== "string") return false;
  const v = value.trim();
  if (!v) return false;
  return (
    /^(https?:\/\/|\/|data:)/i.test(v) ||
    /\.(png|jpe?g|gif|webp|svg|avif)(\?|#|$)/i.test(v)
  );
}

/**
 * Renders a saved iconify id or image URL.
 * Optional `label` is display-only fallback when `value` is empty (sync alias map, no network).
 */
export function SavedMedia({
  value,
  label = "",
  size = 16,
  className = "",
  alt = "",
  fallback = null,
}) {
  const raw =
    (typeof value === "string" && value.trim()) ||
    (label ? resolveIconFromLabelSync(label) : "");
  if (!raw) return fallback;

  if (isSavedImageSrc(raw)) {
    return (
      <img
        src={raw}
        alt={alt}
        width={size}
        height={size}
        loading="lazy"
        decoding="async"
        className={`shrink-0 object-cover ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <Icon
      icon={raw}
      width={size}
      height={size}
      className={`shrink-0 ${className}`}
      aria-hidden
    />
  );
}

/** Full-bleed saved image for cards (thumbnail / logo / avatar). */
export function SavedCover({ src, className = "", alt = "", fallback = null }) {
  if (!src || typeof src !== "string" || !src.trim()) return fallback;
  return (
    <img
      src={src.trim()}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={className}
    />
  );
}
