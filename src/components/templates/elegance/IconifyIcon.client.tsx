"use client";

import { SavedMedia } from "@/components/ui/SavedMedia";

export default function IconifyIcon({
  icon,
  size = 18,
  className = "",
  label = "",
  fallback = null,
}: {
  icon?: string;
  size?: number;
  className?: string;
  label?: string;
  fallback?: React.ReactNode;
}) {
  return (
    <SavedMedia
      value={icon}
      label={label}
      size={size}
      className={className}
      fallback={fallback}
    />
  );
}
