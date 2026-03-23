import { SiteLayout } from "@/components/SiteLayout";
import { AuthProvider } from "@/components/AuthProvider";

export default function AppGroupLayout({ children }) {
  return (
    <AuthProvider>
      <SiteLayout>{children}</SiteLayout>
    </AuthProvider>
  );
}
