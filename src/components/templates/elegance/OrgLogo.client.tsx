"use client";

import Image from "next/image";
import IconifyIcon from "./IconifyIcon.client";
import { resolveIconFromLabelSync } from "@/lib/icon-suggest";

export default function OrgLogo({
  logo,
  label,
  size = 44,
  className = "eg-org-logo",
  fallbackClassName = "eg-org-logo-fallback",
}: {
  logo?: string;
  label?: string;
  size?: number;
  className?: string;
  fallbackClassName?: string;
}) {
  if (logo) {
    return (
      <div className={className} style={{ width: size, height: size }}>
        <Image src={logo} alt={label || ""} fill unoptimized className="object-cover" />
      </div>
    );
  }

  const iconId = resolveIconFromLabelSync(label || "");
  if (iconId) {
    return (
      <div className={fallbackClassName} style={{ width: size, height: size }}>
        <IconifyIcon icon={iconId} size={Math.round(size * 0.45)} />
      </div>
    );
  }

  const initial = (label || "?").trim().charAt(0).toUpperCase() || "?";
  return (
    <div className={fallbackClassName} style={{ width: size, height: size }} aria-hidden>
      {initial}
    </div>
  );
}
