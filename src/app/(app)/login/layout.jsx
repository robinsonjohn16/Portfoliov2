import { APP_CONFIG } from "@/lib/config";

export const metadata = {
  title: `Sign in – ${APP_CONFIG.appName}`,
  description: "Sign in to manage your portfolio.",
};

export default function LoginLayout({ children }) {
  return children;
}
