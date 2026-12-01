import { ReactNode } from "react";

/** Editorial PageHeader: sits cleanly on the warm dot-grid paper canvas (no heavy outer box) */
export function PageHeader({
  chip,
  title,
  subtitle,
  icon,
  actions,
}: {
  chip: string;
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line dark:border-[#202538] pb-5">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          {icon && (
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line-dark/20 dark:border-[#283046] bg-violet-tint text-primary">
              {icon}
            </span>
          )}
          <span className="badge-editorial">{chip}</span>
        </div>
        <h1 className="font-serif-display mt-2 text-2xl font-bold tracking-tight text-ink sm:text-[28px]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-xs font-medium text-muted sm:text-sm">
            {subtitle}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2.5">{actions}</div>
      )}
    </div>
  );
}

/** Sleek KPI StatCard: hairline card-soft tier so primary tables/lists stand out */
export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "violet",
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: ReactNode;
  tone?: "violet" | "green" | "red" | "amber" | "neutral";
}) {
  const toneStyles: Record<string, string> = {
    violet:
      "bg-violet-tint text-primary border-primary/20 dark:bg-[#251E3E] dark:text-[#C4B5FD] dark:border-violet-500/30",
    green:
      "bg-emerald-50 text-emerald-600 border-emerald-500/20 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-500/30",
    red: "bg-red-50 text-red-600 border-red-500/20 dark:bg-red-950/60 dark:text-red-400 dark:border-red-500/30",
    amber:
      "bg-amber-50 text-amber-600 border-amber-500/20 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-500/30",
    neutral:
      "bg-surface-soft text-ink border-line-dark/15 dark:bg-[#1E2333] dark:text-slate-200 dark:border-[#2E364D]",
  };

  return (
    <div className="card-soft flex min-h-[116px] flex-col justify-between p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
          {label}
        </p>
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${toneStyles[tone]}`}
        >
          {icon}
        </span>
      </div>
      <div className="mt-2">
        <p className="font-tabular text-2xl font-extrabold leading-none tracking-tight text-ink sm:text-[26px]">
          {value}
        </p>
        {hint && (
          <p className="mt-1.5 text-[11px] font-medium text-muted">{hint}</p>
        )}
      </div>
    </div>
  );
}
