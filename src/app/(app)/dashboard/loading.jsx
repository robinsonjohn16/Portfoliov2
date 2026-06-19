export default function DashboardLoading() {
  return (
    <div className="w-full max-w-[1280px] space-y-6 animate-pulse">
      {/* Page header skeleton */}
      <div className="rounded-2xl bg-slate-200 dark:bg-white/[0.07] h-[120px]" />

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-xl bg-slate-200 dark:bg-white/[0.07] h-[100px]" />
        ))}
      </div>

      {/* Content blocks */}
      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-xl bg-slate-200 dark:bg-white/[0.07] h-[260px]" />
        <div className="rounded-xl bg-slate-200 dark:bg-white/[0.07] h-[260px]" />
      </div>

      {/* Table-like block */}
      <div className="rounded-xl bg-slate-200 dark:bg-white/[0.07] h-[180px]" />
    </div>
  );
}
