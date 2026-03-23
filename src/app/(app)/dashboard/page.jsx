'use client';

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { LoadingPage } from "@/components/ui/Loading";

export default function DashboardIndexPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/dashboard/overview");
  }, [router]);
  return <LoadingPage message="Loading…" />;
}
