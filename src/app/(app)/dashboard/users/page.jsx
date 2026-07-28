'use client';

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Search,
  Pencil,
  ShieldAlert,
  Users,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Filter,
  UserCircle,
  CreditCard,
} from "lucide-react";
import { LoadingPage } from "@/components/ui/Loading";
import { useDashboard } from "../DashboardContext";
import {
  DashCard,
  DashPageHeader,
  DashKpi,
  dashTableWrap,
  dashTableHead,
  dashTh,
  dashTd,
  dashRowHover,
  dashBtnSecondary,
  dashInput,
  dashSelect,
  dashBadge,
} from "@/components/dashboard/ui";

const PAGE_SIZES = [10, 25, 50];
const DEFAULT_PAGE_SIZE = 25;

function formatDate(d) {
  if (!d) return "—";
  const date = new Date(d);
  return date.toLocaleDateString(undefined, { dateStyle: "medium" });
}

export default function DashboardUsersPage() {
  const router = useRouter();
  const { user: currentUser, isAdmin, sessionStatus } = useDashboard();
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [searchDebounced, setSearchDebounced] = useState("");
  const [packageFilter, setPackageFilter] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  const sessionReady = sessionStatus !== "loading";

  useEffect(() => {
    if (!isAdmin) return;
    const t = setTimeout(() => setSearchDebounced(search), 300);
    return () => clearTimeout(t);
  }, [search, isAdmin]);

  const fetchUsers = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({
        limit: String(pageSize),
        skip: String(page * pageSize),
      });
      if (searchDebounced) params.set("q", searchDebounced);
      if (packageFilter) params.set("package", packageFilter);
      if (roleFilter) params.set("role", roleFilter);
      const res = await fetch(`/api/admin/users?${params}`);
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
        setTotal(data.total ?? 0);
      } else if (res.status === 403) {
        setUsers([]);
        setTotal(0);
      }
    } finally {
      setLoading(false);
    }
  }, [isAdmin, searchDebounced, packageFilter, roleFilter, page, pageSize]);

  useEffect(() => {
    if (!isAdmin) return;
    fetchUsers();
  }, [isAdmin, fetchUsers]);

  useEffect(() => {
    setPage(0);
  }, [searchDebounced, packageFilter, roleFilter, pageSize]);

  useEffect(() => {
    if (!isAdmin) return;
    const check = async () => {
      const me = await fetch("/api/user/me");
      if (me.ok) {
        const data = await me.json();
        if (data.user?.role !== "admin") router.replace("/dashboard");
      }
    };
    check();
  }, [isAdmin, router]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : page * pageSize + 1;
  const to = Math.min((page + 1) * pageSize, total);
  const hasFilters = searchDebounced || packageFilter || roleFilter;
  const trialOnPage = users.filter((u) => u.package?.isTrial).length;
  const paidOnPage = users.filter((u) => u.package && !u.package.isTrial).length;

  if (!sessionReady) {
    return <LoadingPage message="Loading…" />;
  }

  if (sessionStatus === "authenticated" && currentUser && !isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <DashCard className="max-w-md w-full text-center">
          <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-500/15 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-6 h-6 text-amber-500" />
          </div>
          <h2 className="text-[18px] font-bold text-slate-900 dark:text-white mb-2">Access denied</h2>
          <p className="text-[13px] text-slate-500 dark:text-slate-400 mb-5">
            User Management is only available to administrators.
          </p>
          <button type="button" onClick={() => router.push("/dashboard")} className={dashBtnSecondary}>
            Back to Dashboard
          </button>
        </DashCard>
      </div>
    );
  }

  return (
    <div className="space-y-6 md:space-y-8 pb-10 w-full max-w-[1200px]">
      <nav className="flex items-center gap-2 text-[12px] text-slate-500 dark:text-slate-400 -mb-2">
        <Link href="/dashboard" className="hover:text-accent transition-colors">
          Dashboard
        </Link>
        <span>/</span>
        <span className="text-slate-700 dark:text-slate-300 font-medium">User Management</span>
      </nav>

      <DashPageHeader
        showTitle
        title="User Management"
        description="Search, filter, and manage user accounts, packages, and roles."
        actions={
          <button
            type="button"
            onClick={() => fetchUsers()}
            disabled={loading}
            className={dashBtnSecondary}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
        <DashKpi
          label={hasFilters ? "Matching users" : "Total users"}
          value={total}
          icon={Users}
          accent
          hint={hasFilters ? "After filters" : "All accounts"}
        />
        <DashKpi
          label="On trial (this page)"
          value={trialOnPage}
          icon={UserCircle}
          hint="Current page"
        />
        <DashKpi
          label="Paid (this page)"
          value={paidOnPage}
          icon={CreditCard}
          hint="Current page"
        />
      </div>

      <DashCard>
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`${dashInput} !pl-10`}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Filter className="w-4 h-4 text-muted shrink-0 hidden sm:block" />
            <select
              value={packageFilter}
              onChange={(e) => setPackageFilter(e.target.value)}
              className={`${dashSelect} min-w-[140px]`}
              aria-label="Package filter"
            >
              <option value="">All packages</option>
              <option value="trial">Trial</option>
              <option value="paid">Paid</option>
            </select>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className={`${dashSelect} min-w-[120px]`}
              aria-label="Role filter"
            >
              <option value="">All roles</option>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              className={`${dashSelect} min-w-[120px]`}
              aria-label="Page size"
            >
              {PAGE_SIZES.map((n) => (
                <option key={n} value={n}>
                  {n} per page
                </option>
              ))}
            </select>
          </div>
        </div>
      </DashCard>

      <div className={dashTableWrap}>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className={dashTableHead}>
              <tr>
                <th className={dashTh}>User</th>
                <th className={dashTh}>Package</th>
                <th className={dashTh}>Trial ends</th>
                <th className={dashTh}>Role</th>
                <th className={dashTh}>Joined</th>
                <th className={`${dashTh} w-24`}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className={`${dashTd} py-12 text-center text-slate-500`}>
                    Loading users…
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className={`${dashTd} py-12 text-center`}>
                    <div className="flex flex-col items-center gap-3 text-slate-500 dark:text-slate-400">
                      <div className="w-12 h-12 rounded-xl bg-accent-soft dark:bg-accent-muted flex items-center justify-center text-accent">
                        <Users className="w-6 h-6" />
                      </div>
                      <p className="font-semibold text-slate-900 dark:text-white">No users found</p>
                      <p className="text-[12px] max-w-sm">
                        {hasFilters
                          ? "Try adjusting your search or filters."
                          : "No users in the system yet."}
                      </p>
                      {hasFilters && (
                        <button
                          type="button"
                          onClick={() => {
                            setSearch("");
                            setPackageFilter("");
                            setRoleFilter("");
                            setPage(0);
                          }}
                          className={dashBtnSecondary}
                        >
                          Clear filters
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className={dashRowHover}>
                    <td className={dashTd}>
                      <Link
                        href={`/dashboard/users/${u.id}`}
                        className="flex items-center gap-3 no-underline text-inherit hover:opacity-90"
                      >
                        <div className="w-9 h-9 rounded-xl bg-accent-soft dark:bg-accent-muted text-accent flex items-center justify-center font-semibold text-sm shrink-0 overflow-hidden">
                          {u.image ? (
                            <img
                              src={u.image}
                              alt=""
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            (u.name || u.email || "?").charAt(0).toUpperCase()
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-slate-900 dark:text-white">{u.name || "—"}</p>
                          <p className="text-slate-500 dark:text-slate-400 text-[12px]">{u.email}</p>
                        </div>
                      </Link>
                    </td>
                    <td className={dashTd}>
                      {u.package ? (
                        <span
                          className={`${dashBadge} ${
                            u.package.isTrial
                              ? "bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-200/80 dark:border-amber-500/25"
                              : "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-500/25"
                          }`}
                        >
                          {u.package.name}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className={`${dashTd} text-slate-500 dark:text-slate-400`}>
                      {formatDate(u.trialEndsAt)}
                    </td>
                    <td className={dashTd}>
                      <span
                        className={`${dashBadge} ${
                          u.role === "admin"
                            ? "bg-accent-soft dark:bg-accent-muted text-accent border border-accent/20 dark:border-accent/25"
                            : "bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-white/[0.08]"
                        }`}
                      >
                        {u.role || "user"}
                      </span>
                    </td>
                    <td className={`${dashTd} text-slate-500 dark:text-slate-400 text-[12px]`}>
                      {formatDate(u.createdAt)}
                    </td>
                    <td className={dashTd}>
                      <Link
                        href={`/dashboard/users/${u.id}`}
                        className="inline-flex items-center justify-center w-9 h-9 rounded-xl text-slate-400 hover:text-accent hover:bg-accent-soft dark:hover:bg-accent-muted transition-colors"
                        title="Manage user"
                      >
                        <Pencil className="w-4 h-4" />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {total > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-slate-100 dark:border-white/[0.06] bg-slate-50/50 dark:bg-white/[0.02]">
            <p className="text-[12px] text-slate-500 dark:text-slate-400">
              Showing {from}–{to} of {total} user{total !== 1 ? "s" : ""}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0 || loading}
                className={`${dashBtnSecondary} !h-9 !px-3`}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-[13px] text-slate-700 dark:text-slate-300 font-medium min-w-[80px] text-center">
                Page {page + 1} of {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={page >= totalPages - 1 || loading}
                className={`${dashBtnSecondary} !h-9 !px-3`}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
