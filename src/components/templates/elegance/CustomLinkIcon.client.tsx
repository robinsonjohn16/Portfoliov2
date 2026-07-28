"use client";

import { getTemplateIcon, resolvePlatformFromLabel } from "@/lib/template-icons";
import { SavedMedia } from "@/components/ui/SavedMedia";

export default function CustomLinkIcon({
  label = "",
  url = "",
  icon = "",
  size = 20,
}: {
  label?: string;
  url?: string;
  icon?: string;
  size?: number;
}) {
  if (icon) {
    return <SavedMedia value={icon} label={label} size={size} />;
  }
  const platform = resolvePlatformFromLabel(label, url);
  return <>{getTemplateIcon(platform, { size })}</>;
}
