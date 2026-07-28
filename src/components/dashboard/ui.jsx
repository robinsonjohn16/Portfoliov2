import { ArrowDownRight, ArrowUpRight } from "lucide-react";

/** Builder glass card — 22px radius, frosted surface */
export function DashCard({
  children,
  className = "",
  padding = true,
  as: Tag = "div",
  accent = false,
  hover = false,
}) {
  const base = accent
    ? "rounded-[22px] bg-accent text-white border border-transparent shadow-sm shadow-slate-900/10"
    : "builder-card";
  const hoverCls = hover
    ? "transition-[box-shadow,transform] duration-200 hover:shadow-[0_16px_40px_rgba(43,52,99,0.1)] hover:-translate-y-0.5 dark:hover:shadow-[0_16px_40px_rgba(0,0,0,0.35)]"
    : "";
  return (
    <Tag className={`${base} ${hoverCls} ${padding ? "p-5 md:p-6" : ""} ${className}`}>
      {children}
    </Tag>
  );
}

export function BuilderCard({ children, className = "", padding = true, as: Tag = "div" }) {
  return (
    <Tag className={`builder-card ${padding ? "p-5 md:p-6" : ""} ${className}`}>
      {children}
    </Tag>
  );
}

export function DashPanelAccent({ children, className = "" }) {
  return (
    <div className={`rounded-[22px] bg-accent p-5 text-white shadow-sm shadow-slate-900/10 ${className}`}>
      {children}
    </div>
  );
}

export function DashPageHeader({ title, description, actions, crumb, className = "", showTitle = false }) {
  // Builder layout owns crumb/title/subtitle — pages only pass actions unless showTitle.
  if (!showTitle) {
    if (!actions) return null;
    return (
      <div
        className={`flex flex-wrap items-center justify-start md:justify-end gap-2.5 mb-5 md:-mt-[68px] md:min-h-[48px] ${className}`}
      >
        {actions}
      </div>
    );
  }
  return (
    <div className={`flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6 ${className}`}>
      <div className="min-w-0">
        {crumb && (
          <div className="text-[12px] font-semibold text-muted tracking-[0.04em] uppercase">
            {crumb}
          </div>
        )}
        <h1 className="font-builder text-[28px] md:text-[30px] font-bold text-ink tracking-[-0.02em] leading-[1.2] mt-1">
          {title}
        </h1>
        {description && (
          <p className="text-[13.5px] text-muted mt-1.5 max-w-[620px] leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2.5 shrink-0 flex-wrap">{actions}</div>}
    </div>
  );
}

export function BuilderPageHeader({ crumb, title, subtitle, actions, className = "", showTitle = true }) {
  return (
    <DashPageHeader
      crumb={crumb}
      title={title}
      description={subtitle}
      actions={actions}
      className={className}
      showTitle={showTitle}
    />
  );
}

export function DashTrendPill({ value, invert = false }) {
  if (value === null || value === undefined) return null;
  const num = Number(value);
  if (Number.isNaN(num) || num === 0) return null;
  const isNeg = invert ? num > 0 : num < 0;
  const abs = Math.abs(num);
  return (
    <span
      className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-[7px] text-[11px] font-bold tabular-nums ${
        isNeg
          ? "bg-[#fdeaee] dark:bg-rose-500/15 text-[#c4425a] dark:text-rose-400"
          : "bg-[#e6f8f1] dark:bg-emerald-500/15 text-[#22a37c] dark:text-emerald-400"
      }`}
    >
      {isNeg ? <ArrowDownRight className="w-3.5 h-3.5" /> : <ArrowUpRight className="w-3.5 h-3.5" />}
      {abs}%
    </span>
  );
}

export function DashKpi({
  label,
  value,
  trend,
  hint,
  icon: Icon,
  accent = false,
  className = "",
}) {
  if (accent) {
    return (
      <DashPanelAccent className={className}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[12px] font-medium text-white/70 mb-1">{label}</p>
            <p className="text-[28px] font-bold tracking-tight tabular-nums leading-none">{value}</p>
            {(trend != null || hint) && (
              <div className="flex items-center gap-2 mt-2.5">
                {trend != null && <DashTrendPill value={trend} />}
                {hint && <span className="text-[12px] text-white/60">{hint}</span>}
              </div>
            )}
          </div>
          {Icon && (
            <div className="w-10 h-10 rounded-[14px] bg-white/10 flex items-center justify-center shrink-0">
              <Icon className="w-5 h-5 text-white" />
            </div>
          )}
        </div>
      </DashPanelAccent>
    );
  }

  return (
    <DashCard className={className} hover>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12px] font-medium text-muted mb-1">{label}</p>
          <p className="text-[26px] md:text-[28px] font-bold tracking-tight tabular-nums text-ink leading-none">
            {value}
          </p>
          {(trend != null || hint) && (
            <div className="flex items-center gap-2 mt-2.5 flex-wrap">
              {trend != null && <DashTrendPill value={trend} />}
              {hint && <span className="text-[12px] text-muted">{hint}</span>}
            </div>
          )}
        </div>
        {Icon && (
          <div className="w-10 h-10 rounded-[14px] bg-accent-soft dark:bg-accent-muted flex items-center justify-center text-accent shrink-0">
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </DashCard>
  );
}

export function DashSegmented({ options = [], value, onChange, className = "" }) {
  return (
    <div
      className={`inline-flex items-center gap-1 p-1 rounded-[14px] builder-glass ${className}`}
    >
      {options.map((opt) => {
        const id = typeof opt === "string" ? opt : opt.id;
        const label = typeof opt === "string" ? opt : opt.label;
        const active = value === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange?.(id)}
            className={`h-8 min-h-8 px-3 rounded-[10px] text-[12px] font-semibold transition-colors ${
              active
                ? "bg-accent text-white shadow-[0_6px_16px_rgba(43,108,255,0.3)]"
                : "text-muted hover:text-ink dark:hover:text-white"
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Titled glass card grouping related form fields.
 * `compact` is the denser sidebar variant.
 */
export function FormSection({ icon: Icon, title, description, compact = false, className = "", children }) {
  return (
    <section className={`builder-card ${compact ? "p-4 md:p-5" : "p-5 md:p-6"} ${className}`}>
      <div className={compact ? "mb-3" : "mb-5"}>
        <h2 className="flex items-center gap-2 text-[14px] font-semibold text-ink">
          {Icon ? <Icon className="h-4 w-4 text-muted" /> : null}
          {title}
        </h2>
        {description ? (
          <p className="mt-1 text-[12px] leading-relaxed text-muted">{description}</p>
        ) : null}
      </div>
      {children}
    </section>
  );
}

export function DashSectionTitle({ title, action, className = "" }) {
  return (
    <div className={`flex items-center justify-between gap-3 mb-4 ${className}`}>
      <h2 className="text-[15px] font-bold text-ink leading-[1.35]">{title}</h2>
      {action}
    </div>
  );
}

export const dashTableWrap =
  "builder-card overflow-hidden";

export const dashTableHead =
  "bg-subtle/80 dark:bg-white/[0.03] border-b border-border dark:border-white/[0.06]";

export const dashTh =
  "px-4 py-3 text-left text-[10px] font-bold uppercase tracking-[0.08em] text-muted";

export const dashTd =
  "px-4 py-3 text-[14px] text-ink dark:text-slate-300 border-b border-subtle dark:border-white/[0.04] last:border-0";

export const dashRowHover =
  "hover:bg-paper/60 dark:hover:bg-accent-muted/40 transition-colors";

export const dashSelect =
  "h-[46px] px-3.5 rounded-xl border border-[#dfe3ef] dark:border-[#30374b] bg-white dark:bg-[#171c2c] text-ink text-sm focus:outline-none focus:border-accent focus:ring-[3px] focus:ring-accent/15 transition";

export const dashInput =
  "w-full h-[46px] px-3.5 rounded-xl border border-[#dfe3ef] dark:border-[#30374b] bg-white dark:bg-[#171c2c] text-ink text-sm placeholder:text-[#9299b6] focus:outline-none focus:border-accent focus:ring-[3px] focus:ring-accent/15 transition";

export const dashLabel =
  "block text-xs font-semibold text-ink/75 mb-2";

export const dashBtnPrimary =
  "inline-flex items-center justify-center gap-1.5 min-h-[42px] h-[42px] px-[18px] rounded-[14px] builder-cta text-white text-[13px] font-bold transition-[background,box-shadow,transform] disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98]";

export const dashBtnSecondary =
  "inline-flex items-center justify-center gap-1.5 min-h-[42px] h-[42px] px-[18px] rounded-[14px] builder-glass text-ink text-[13px] font-semibold transition-colors hover:bg-white/80 dark:hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98]";

export const dashBtnGhost =
  "inline-flex items-center justify-center gap-1.5 min-h-[42px] h-[42px] px-[18px] rounded-[14px] bg-transparent hover:bg-white/55 dark:hover:bg-white/[0.08] hover:backdrop-blur-md text-muted hover:text-ink text-[13px] font-semibold transition-colors active:scale-[0.98]";

export const dashBtnDanger =
  "inline-flex items-center justify-center gap-1.5 min-h-[42px] h-[42px] px-[18px] rounded-[14px] bg-danger hover:opacity-90 text-white text-[13px] font-bold transition-colors disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98]";

/**
 * Compact Edit/Remove pair for list-card rows (certifications, publications,
 * testimonials, experience, education …). A bare-text "Remove" or a near-invisible
 * pale "Edit" doesn't read as a button — give both a filled, bordered hit target.
 */
export const dashBtnCardEdit =
  "inline-flex h-[34px] items-center justify-center rounded-[11px] border border-border bg-white px-4 text-[12.5px] font-semibold text-ink transition-colors hover:border-accent/40 hover:bg-accent-soft hover:text-accent dark:bg-white/[0.06] dark:border-white/10";

export const dashBtnCardRemove =
  "inline-flex h-[34px] items-center justify-center rounded-[11px] border border-rose-200 bg-rose-50 px-4 text-[12.5px] font-semibold text-danger transition-colors hover:bg-rose-100 dark:border-rose-500/25 dark:bg-rose-500/10 dark:hover:bg-rose-500/20";

/** Same idea, sized for an inline row (logo + title + actions) rather than a sidebar column. */
export const dashBtnRowEdit =
  "inline-flex h-7 shrink-0 items-center justify-center rounded-lg border border-border bg-white px-2.5 text-[11.5px] font-semibold text-ink transition-colors hover:border-accent/40 hover:bg-accent-soft hover:text-accent dark:bg-white/[0.06] dark:border-white/10";

export const dashBtnRowRemove =
  "inline-flex h-7 shrink-0 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-[11.5px] font-semibold text-danger transition-colors hover:bg-rose-100 dark:border-rose-500/25 dark:bg-rose-500/10 dark:hover:bg-rose-500/20";

export const dashBadge =
  "inline-flex items-center px-2 py-0.5 rounded-[7px] text-[10.5px] font-bold";

export const dashChip =
  "inline-flex items-center gap-1 px-3 py-1.5 rounded-[11px] builder-glass text-muted text-[12px] font-semibold hover:bg-white/70 dark:hover:bg-white/10 transition-colors";

export const dashChipActive =
  "inline-flex items-center gap-1 px-3 py-1.5 rounded-[11px] bg-accent-soft/80 dark:bg-accent-muted backdrop-blur-md text-accent text-[12px] font-semibold border border-white/70 dark:border-accent/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]";

export const dashWell =
  "builder-well p-3.5 md:p-4";

export const dashTabs = "builder-tabs";

export const dashTab = "builder-tab";

export const dashTabActive = "builder-tab builder-tab-active";
