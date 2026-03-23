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
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { LoadingPage } from "@/components/ui/Loading";
import { useDashboard } from "../DashboardContext";

const PAGE_SIZES = [10, 25, 50];
const DEFAULT_PAGE_SIZE = 25;

function formatDate(d) {
  if (!d) return "—";
  const date = new Date(d);
  return date.toLocaleDateString(undefined, { dateStyle: "medium" });
}

export default function DashboardUsersPage() {
  const router = useRouter();
  const { user: currentUser, sessionStatus, showToast } = useDashboard();
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [searchDebounced, setSearchDebounced] = useState("");
  const [packageFilter, setPackageFilter] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  const isAdmin = currentUser?.role === "admin";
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

  if (!sessionReady) {
    return <LoadingPage message="Loading…" />;
  }

  if (sessionStatus === "authenticated" && currentUser && currentUser.role !== "admin") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <ShieldAlert className="w-12 h-12 text-amber-500 mb-4" />
        <h2 className="text-xl font-bold text-ink mb-2">Access denied</h2>
        <p className="text-muted text-sm mb-4">User Management is only available to administrators.</p>
        <Button variant="outline" onClick={() => router.push("/dashboard")}>
          Back to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="p-10 mx-auto">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted mb-4">
        <Link href="/dashboard" className="hover:text-ink transition-colors">
          Dashboard
        </Link>
        <span>/</span>
        <span className="text-ink font-medium">User Management</span>
      </nav>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-ink tracking-tight">User Management</h1>
          <p className="text-muted text-sm mt-1">
            Search, filter, and manage user accounts, packages, and roles.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => fetchUsers()}
          disabled={loading}
          className="shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
              <Users className="w-5 h-5 text-accent" />
            </div>
            <div>
              <p className="text-2xl font-bold text-ink">{total}</p>
              <p className="text-xs text-muted font-medium">
                {hasFilters ? "Matching users" : "Total users"}
              </p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
              <UserCircle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-ink">
                {users.filter((u) => u.package?.isTrial).length}
              </p>
              <p className="text-xs text-muted font-medium">On trial (this page)</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
              <UserCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-ink">
                {users.filter((u) => u.package && !u.package.isTrial).length}
              </p>
              <p className="text-xs text-muted font-medium">Paid (this page)</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-surface text-ink placeholder:text-muted text-sm focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition-colors"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Filter className="w-5 h-5 text-muted shrink-0" />
          <select
            value={packageFilter}
            onChange={(e) => setPackageFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-border bg-surface text-ink text-sm focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
          >
            <option value="">All packages</option>
            <option value="trial">Trial</option>
            <option value="paid">Paid</option>
          </select>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-border bg-surface text-ink text-sm focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
          >
            <option value="">All roles</option>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            className="px-3 py-2.5 rounded-xl border border-border bg-surface text-ink text-sm focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
          >
            {PAGE_SIZES.map((n) => (
              <option key={n} value={n}>
                {n} per page
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border bg-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-subtle/50">
                <th className="px-4 py-3 font-semibold text-ink">User</th>
                <th className="px-4 py-3 font-semibold text-ink">Package</th>
                <th className="px-4 py-3 font-semibold text-ink">Trial ends</th>
                <th className="px-4 py-3 font-semibold text-ink">Role</th>
                <th className="px-4 py-3 font-semibold text-ink">Joined</th>
                <th className="px-4 py-3 font-semibold text-ink w-24">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-muted">
                    Loading users…
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center">
                    <div className="flex flex-col items-center gap-3 text-muted">
                      <Users className="w-12 h-12 opacity-50" />
                      <p className="font-medium">No users found</p>
                      <p className="text-xs max-w-sm">
                        {hasFilters
                          ? "Try adjusting your search or filters."
                          : "No users in the system yet."}
                      </p>
                      {hasFilters && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSearch("");
                            setPackageFilter("");
                            setRoleFilter("");
                            setPage(0);
                          }}
                        >
                          Clear filters
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr
                    key={u.id}
                    className="border-b border-border last:border-0 hover:bg-subtle/30 transition-colors group"
                  >
                    <td className="px-4 py-3">
                      <Link
                        href={`/dashboard/users/${u.id}`}
                        className="flex items-center gap-3 no-underline text-inherit hover:opacity-90"
                      >
                        <div className="w-9 h-9 rounded-lg bg-accent/20 text-accent flex items-center justify-center font-semibold text-sm shrink-0 overflow-hidden">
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
                          <p className="font-medium text-ink">{u.name || "—"}</p>
                          <p className="text-muted text-xs">{u.email}</p>
                        </div>
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      {u.package ? (
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                            u.package.isTrial
                              ? "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400"
                              : "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400"
                          }`}
                        >
                          {u.package.name}
                        </span>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-muted">{formatDate(u.trialEndsAt)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                          u.role === "admin"
                            ? "bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400"
                            : "bg-subtle text-muted"
                        }`}
                      >
                        {u.role || "user"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted text-xs">
                      {formatDate(u.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/dashboard/users/${u.id}`}>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-muted hover:text-accent"
                          title="Manage user"
                        >
                          <Pencil className="w-4 h-4" />
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {total > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-border bg-subtle/30">
            <p className="text-xs text-muted">
              Showing {from}–{to} of {total} user{total !== 1 ? "s" : ""}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0 || loading}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span className="text-sm text-ink font-medium min-w-[80px] text-center">
                Page {page + 1} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={page >= totalPages - 1 || loading}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
