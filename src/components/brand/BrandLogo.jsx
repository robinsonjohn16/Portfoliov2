import Image from "next/image";
import { APP_CONFIG } from "@/lib/config";

const MARK = "/brand/portfolify-logo.svg";

/**
 * Simple Portfolify mark (+ optional wordmark).
 * Apple / Tesla style: one icon, one name, no clutter.
 */
export default function BrandLogo({
  size = 40,
  showWordmark = false,
  subtitle,
  className = "",
  markClassName = "",
  priority = false,
}) {
  const raw = (APP_CONFIG.appName || "Portfolify").replace(/\.io$/i, "");
  const pretty = raw.charAt(0).toUpperCase() + raw.slice(1);

  return (
    <span className={`inline-flex items-center gap-3 min-w-0 ${className}`}>
      <Image
        src={MARK}
        alt=""
        width={size}
        height={size}
        className={`shrink-0 rounded-[22%] ${markClassName}`}
        priority={priority}
        aria-hidden
      />
      {showWordmark && (
        <span className="min-w-0">
          <span className="block font-display text-[15px] font-bold text-ink tracking-[-0.35px] truncate leading-tight">
            {pretty}
          </span>
          {subtitle ? (
            <span className="block text-[11px] font-semibold text-muted truncate">
              {subtitle}
            </span>
          ) : null}
        </span>
      )}
    </span>
  );
}

export function BrandMark({ size = 40, className = "", priority = false }) {
  return (
    <Image
      src={MARK}
      alt={APP_CONFIG.appName || "Portfolify"}
      width={size}
      height={size}
      className={`shrink-0 rounded-[22%] ${className}`}
      priority={priority}
    />
  );
}
