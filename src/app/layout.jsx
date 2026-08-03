import { Plus_Jakarta_Sans, Sora, Syne, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { APP_CONFIG } from "@/lib/config";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const rootHost = APP_CONFIG.mainDomain.split(":")[0];
const siteUrl = `https://${rootHost}`;
const title = `${APP_CONFIG.appName} – Your portfolio, crafted in seconds`;
const description =
  "Create a stunning, professional portfolio in seconds. Upload your resume or enter details manually, pick a template, and publish on your own domain.";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: `%s · ${APP_CONFIG.appName}` },
  description,
  keywords: [
    "portfolio builder",
    "online portfolio",
    "resume to portfolio",
    "personal website builder",
    "portfolio website",
    APP_CONFIG.appName,
  ],
  authors: [{ name: APP_CONFIG.appName }],
  applicationName: APP_CONFIG.appName,
  icons: {
    icon: [
      { url: "/brand/portfolify-logo.svg", type: "image/svg+xml" },
      { url: "/brand/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/brand/favicon-16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: [{ url: "/brand/apple-touch-icon.png", sizes: "180x180" }],
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: APP_CONFIG.appName,
    title,
    description,
    images: [{ url: "/brand/portfolify-logo-lockup.png", width: 1200, height: 630, alt: title }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/brand/portfolify-logo-lockup.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large" },
  },
  alternates: { canonical: siteUrl },
};

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${plusJakarta.variable} ${sora.variable} ${syne.variable} ${geistMono.variable} font-sans antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
