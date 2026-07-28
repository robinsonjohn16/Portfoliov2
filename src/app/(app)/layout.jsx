import { SiteLayout } from "@/components/SiteLayout";
import { AuthProvider } from "@/components/AuthProvider";
import { ToastProvider } from "@/components/ui/toast";

/** Main app (marketing + dashboard) favicon — not used on live portfolio subdomains. */
export const metadata = {
  icons: {
    icon: [
      { url: "/brand/portfolify-logo.svg", type: "image/svg+xml" },
      { url: "/brand/favicon-32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/brand/apple-touch-icon.png",
  },
};

export default function AppGroupLayout({ children }) {
  return (
    <AuthProvider>
      <ToastProvider>
        <SiteLayout>{children}</SiteLayout>
      </ToastProvider>
    </AuthProvider>
  );
}