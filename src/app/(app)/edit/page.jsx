'use client';

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LoadingPage } from "@/components/ui/Loading";

function EditRedirect() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");

  useEffect(() => {
    const qs = id ? `?id=${encodeURIComponent(id)}` : "";
    router.replace(`/dashboard/editor${qs}`);
  }, [id, router]);

  return <LoadingPage message="Opening editor…" />;
}

export default function EditPage() {
  return (
    <Suspense fallback={<LoadingPage message="Opening editor…" />}>
      <EditRedirect />
    </Suspense>
  );
}
