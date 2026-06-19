'use client';

import { createContext, useContext, useState, useCallback, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";

const DashboardContext = createContext(null);

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error("useDashboard must be used within DashboardProvider");
  return ctx;
}

export function DashboardProvider({ children }) {
  const { data: session, status: sessionStatus } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [portfolios, setPortfolios] = useState([]);
  const [loadingPortfolios, setLoadingPortfolios] = useState(false);
  const [toast, setToast] = useState(null);
  const [userProfile, setUserProfile] = useState(null);

  useEffect(() => {
    if (sessionStatus === "unauthenticated") {
      router.replace(`/login?callbackUrl=${encodeURIComponent(pathname)}`);
    }
  }, [sessionStatus, router, pathname]);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
  }, []);

  const fetchPortfolios = useCallback(async () => {
    if (!session) return;
    setLoadingPortfolios(true);
    try {
      const res = await fetch("/api/portfolios");
      if (res.ok) {
        const data = await res.json();
        setPortfolios(
          (data.portfolios || []).map((p) => ({
            id: p._id || p.id,
            title: p.title,
            slug: p.slug,
            status: p.status,
            templateId: p.templateId,
            machineName: p.machineName,
            updatedAt: p.updatedAt,
          }))
        );
      }
    } finally {
      setLoadingPortfolios(false);
    }
  }, [session]);

  const fetchUserProfile = useCallback(async () => {
    if (!session) return;
    try {
      const res = await fetch("/api/user/me");
      if (res.ok) {
        const data = await res.json();
        setUserProfile(data.user ?? null);
      }
    } catch {
      setUserProfile(null);
    }
  }, [session]);

  useEffect(() => {
    if (sessionStatus === "authenticated") {
      fetchPortfolios();
      fetchUserProfile();
    } else {
      setUserProfile(null);
    }
  }, [sessionStatus, fetchPortfolios, fetchUserProfile]);

  const handleDeletePortfolio = useCallback(
    (id) => {
      setPortfolios((prev) => prev.filter((p) => p.id !== id));
      showToast("Portfolio deleted.", "success");
    },
    [showToast]
  );

  const user = session?.user;
  const primaryPortfolio = portfolios[0] || null;
  const packageInfo = userProfile?.package ?? null;
  const trialEndsAt = userProfile?.trialEndsAt ?? null;

  const value = {
    session,
    sessionStatus,
    user,
    userProfile,
    packageInfo,
    trialEndsAt,
    portfolios,
    loadingPortfolios,
    primaryPortfolio,
    fetchPortfolios,
    fetchUserProfile,
    handleDeletePortfolio,
    showToast,
    toast,
    setToast,
  };

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
}
