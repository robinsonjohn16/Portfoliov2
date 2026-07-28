export default function PortfolioSectionLoading() {
  return (
    <div className="animate-pulse space-y-5">
      <div className="space-y-2">
        <div className="h-7 w-48 rounded-xl bg-white/50 dark:bg-white/[0.06]" />
        <div className="h-4 w-80 max-w-full rounded-lg bg-white/40 dark:bg-white/[0.04]" />
      </div>

      <div className="builder-card p-6 space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-1.5">
            <div className="h-3.5 w-24 rounded bg-white/50 dark:bg-white/[0.07]" />
            <div className="h-11 rounded-[14px] bg-white/40 dark:bg-white/[0.05]" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="builder-card h-28" />
        ))}
      </div>
    </div>
  );
}
