'use client';

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import VisualEditorApp from "@/components/editor/VisualEditorApp";
import { useDashboard } from "../DashboardContext";
import { LoadingPage } from "@/components/ui/Loading";

function EditorInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { primaryPortfolio, loadingPortfolios } = useDashboard();
  const id = searchParams.get("id");

  useEffect(() => {
    if (loadingPortfolios) return;
    if (!id && primaryPortfolio?.id) {
      router.replace(`/dashboard/editor?id=${primaryPortfolio.id}`);
    }
  }, [id, primaryPortfolio?.id, loadingPortfolios, router]);

  if (loadingPortfolios || (!id && primaryPortfolio?.id)) {
    return <LoadingPage message="Opening visual editor…" />;
  }

  if (!id && !primaryPortfolio) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-100 px-6 dark:bg-slate-950">
        <div className="builder-card max-w-md p-10 text-center">
          <h2 className="mb-2 text-[20px] font-medium text-ink">No portfolio yet</h2>
          <p className="mb-5 text-[13.5px] text-muted">
            Create a portfolio before opening the visual editor.
          </p>
          <a
            href="/"
            className="builder-cta inline-flex h-[42px] items-center rounded-[14px] px-6 text-[13px] font-medium"
          >
            Create portfolio
          </a>
        </div>
      </div>
    );
  }

  return <VisualEditorApp embedded={false} />;
}

export default function DashboardEditorPage() {
  return (
    <Suspense fallback={<LoadingPage message="Opening visual editor…" />}>
      <EditorInner />
    </Suspense>
  );
}
