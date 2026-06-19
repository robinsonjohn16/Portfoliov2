export default function PortfolioSectionLoading() {
  return (
    <div className="animate-pulse">
      {/* Sticky top bar skeleton */}
      <div className="sticky top-0 z-20 h-14 border-b border-slate-200 dark:border-white/[0.07] bg-[#f8f7fc] dark:bg-[#07071a] flex items-center justify-between px-4 md:px-6 lg:px-8">
        <div className="h-5 w-28 rounded-md bg-slate-200 dark:bg-white/[0.08]" />
        <div className="flex gap-2">
          <div className="h-8 w-20 rounded-lg bg-slate-200 dark:bg-white/[0.08]" />
          <div className="h-8 w-20 rounded-lg bg-slate-200 dark:bg-white/[0.08]" />
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 md:px-6 lg:px-8 py-8 space-y-6">
        {/* Section header */}
        <div className="space-y-2">
          <div className="h-7 w-48 rounded-lg bg-slate-200 dark:bg-white/[0.08]" />
          <div className="h-4 w-80 rounded-md bg-slate-200 dark:bg-white/[0.06]" />
        </div>

        {/* Form card */}
        <div className="rounded-xl border border-slate-200 dark:border-white/[0.07] bg-white dark:bg-[#111128] p-6 space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-1.5">
              <div className="h-3.5 w-24 rounded bg-slate-200 dark:bg-white/[0.07]" />
              <div className="h-10 rounded-lg bg-slate-100 dark:bg-white/[0.05]" />
            </div>
          ))}
        </div>

        {/* Items list placeholder */}
        <div className="space-y-3">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-slate-200 dark:border-white/[0.07] bg-white dark:bg-[#111128] h-24" />
          ))}
        </div>
      </div>
    </div>
  );
}
