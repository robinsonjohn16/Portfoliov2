"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import GlassMarketingShell from "@/components/landing/GlassMarketingShell";

export function SiteLayout({ children }) {
  const pathname = usePathname();
  const [isEmbeddedPreview, setIsEmbeddedPreview] = useState(false);

  const isEditPage = pathname?.startsWith("/edit");
  const isBuilderPage = pathname?.startsWith("/builder");
  const isDashboard = pathname?.startsWith("/dashboard");
  const isPortfolioPage = pathname?.startsWith("/portfolio");
  const isHome = pathname === "/";
  const isLoginPage = pathname === "/login";
  const isVerifyEmail = pathname === "/verify-email";
  const isAuthish = isLoginPage || isVerifyEmail;

  useEffect(() => {
    try {
      setIsEmbeddedPreview(
        new URLSearchParams(window.location.search).get("previewMode") === "1"
      );
    } catch (_) {}
  }, []);

  if (isEditPage || isBuilderPage || isPortfolioPage || isEmbeddedPreview) {
    return <>{children}</>;
  }

  /* Home + dashboard own their chrome */
  if (isHome || isDashboard) {
    return <>{children}</>;
  }

  return (
    <GlassMarketingShell hideFooter={isAuthish} bare={isAuthish}>
      {children}
    </GlassMarketingShell>
  );
}
