"use client";

import { ArchiveOfSecretsTemplateView } from "@/components/templates/archive-of-secrets/template";
import { defaultPortfolio } from "@/components/templates/archive-of-secrets/defaultPortfolio";

export default function ArchiveOfSecretsDemoPage() {
  return (
    <ArchiveOfSecretsTemplateView
      portfolio={defaultPortfolio}
      isDarkMode
      previewViewport={null}
    />
  );
}
