"use client";

import { ForgottenHotelTemplateView } from "@/components/templates/forgotten-hotel/template";
import { defaultPortfolio } from "@/components/templates/forgotten-hotel/defaultPortfolio";

export default function ForgottenHotelDemoPage() {
  return (
    <ForgottenHotelTemplateView
      portfolio={defaultPortfolio}
      isDarkMode
      previewViewport={null}
    />
  );
}
