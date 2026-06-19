import Link from "next/link";
import { APP_CONFIG } from "@/lib/config";

export default function PortfolioNotFound() {
  const rootDomain = APP_CONFIG.rootDomain;
  const homeUrl = rootDomain.startsWith("localhost")
    ? `http://${rootDomain}`
    : `https://${rootDomain}`;

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-[#fafaf9] dark:bg-stone-950 px-6 text-center transition-colors">
      <div className="max-w-md">
        <p className="text-6xl font-bold text-indigo-500 mb-4">404</p>
        <h1 className="text-3xl font-semibold text-stone-800 dark:text-stone-100 mb-3 transition-colors">
          Portfolio not found
        </h1>
        <p className="text-stone-500 dark:text-stone-400 mb-8 transition-colors">
          This portfolio doesn&apos;t exist yet or hasn&apos;t been published. If
          you&apos;re the owner, make sure you&apos;ve hit&nbsp;
          <span className="font-medium text-stone-700 dark:text-stone-200">Publish</span> in the
          builder.
        </p>
        <Link
          href={homeUrl}
          className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-6 py-3 rounded-lg transition-colors"
        >
          ← Back to {APP_CONFIG.appName}
        </Link>
      </div>
    </main>
  );
}
