'use client';

import { createContext, useContext, useState, useCallback, useEffect } from "react";
import { useSession, getSession } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import { useToast } from "@/components/ui/toast";

const DashboardContext = createContext(null);

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error("useDashboard must be used within DashboardProvider");
  return ctx;
}

export function DashboardProvider({ children }) {
  const { data: session, status: sessionStatus, update } = useSession();
  const hasSession = Boolean(session);
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();
  const [portfolios, setPortfolios] = useState([]);
  // idle → loading → ready | error. Start idle so first auth frame doesn't look "loaded empty".
  const [portfoliosStatus, setPortfoliosStatus] = useState("idle");
  const [userProfile, setUserProfile] = useState(null);
  const [sessionResolved, setSessionResolved] = useState(false);

  useEffect(() => {
    if (sessionStatus === "loading") return;

    if (sessionStatus === "authenticated") {
      setSessionResolved(true);
      return;
    }

    let cancelled = false;

    (async () => {
      // Dev recompiles can briefly 404 /api/auth/session while proxy auth already passed.
      await new Promise((resolve) => setTimeout(resolve, 150));
      if (cancelled) return;

      const recovered = await getSession();
      if (cancelled) return;

      if (recovered) {
        await update();
        setSessionResolved(true);
        return;
      }

      router.replace(`/login?callbackUrl=${encodeURIComponent(pathname)}`);
    })();

    return () => {
      cancelled = true;
    };
  }, [sessionStatus, router, pathname, update]);

  const showToast = useCallback(
    (message, type = "success") => toast.show(message, type),
    [toast]
  );

  const fetchPortfolios = useCallback(async () => {
    if (!hasSession) return;
    // A refresh stays "ready": the shell unmounts the page (and its unsaved
    // form edits) whenever this drops back to loading or error.
    setPortfoliosStatus((prev) => (prev === "ready" ? prev : "loading"));
    try {
      const res = await fetch("/api/portfolios");
      if (!res.ok) {
        setPortfoliosStatus((prev) => (prev === "ready" ? prev : "error"));
        return;
      }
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
      setPortfoliosStatus("ready");
    } catch {
      setPortfoliosStatus((prev) => (prev === "ready" ? prev : "error"));
    }
  }, [hasSession]);

  const fetchUserProfile = useCallback(async () => {
    if (!hasSession) return;
    try {
      const res = await fetch("/api/user/me");
      if (res.ok) {
        const data = await res.json();
        setUserProfile(data.user ?? null);
      }
    } catch {
      setUserProfile(null);
    }
  }, [hasSession]);

  useEffect(() => {
    if (sessionStatus === "authenticated") {
      fetchPortfolios();
      fetchUserProfile();
    } else {
      setUserProfile(null);
      setPortfolios([]);
      setPortfoliosStatus("idle");
    }
  }, [sessionStatus, fetchPortfolios, fetchUserProfile]);

  const handleDeletePortfolio = useCallback(
    (id) => {
      setPortfolios((prev) => prev.filter((p) => p.id !== id));
      showToast("Portfolio deleted.", "success");
    },
    [showToast]
  );

  const markTourComplete = useCallback(
    async (tourId) => {
      if (!tourId || !session) return;
      setUserProfile((prev) => {
        if (!prev) return prev;
        const list = Array.isArray(prev.completedTours) ? prev.completedTours : [];
        if (list.includes(tourId)) return prev;
        return { ...prev, completedTours: [...list, tourId] };
      });
      try {
        const res = await fetch("/api/user/me", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ completedTour: tourId }),
        });
        if (!res.ok) return;
        const data = await res.json().catch(() => null);
        if (Array.isArray(data?.user?.completedTours)) {
          setUserProfile((prev) =>
            prev ? { ...prev, completedTours: data.user.completedTours } : prev
          );
        }
      } catch {
        // optimistic local update already applied
      }
    },
    [session]
  );

  const user = session?.user;
  const isAdmin = userProfile?.role === "admin" || user?.role === "admin";
  const primaryPortfolio = portfolios[0] || null;
  const packageInfo = userProfile?.package ?? null;
  const trialEndsAt = userProfile?.trialEndsAt ?? null;
  const completedTours = userProfile?.completedTours ?? null; // null = not loaded yet
  const loadingPortfolios =
    portfoliosStatus === "idle" || portfoliosStatus === "loading";

  const value = {
    session,
    sessionStatus,
    sessionResolved,
    user,
    isAdmin,
    userProfile,
    packageInfo,
    trialEndsAt,
    completedTours,
    markTourComplete,
    portfolios,
    loadingPortfolios,
    portfoliosStatus,
    primaryPortfolio,
    fetchPortfolios,
    fetchUserProfile,
    handleDeletePortfolio,
    showToast,
  };

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
}
