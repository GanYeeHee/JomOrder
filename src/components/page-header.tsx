import { ReactNode } from "react";

/** Page header card: uppercase chip + serif title + subtitle + right-side actions */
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
    <div className="neo-card flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
      <div className="min-w-0">
        <div className="flex items-center gap-2.5">
          {icon && (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-line-dark dark:border-[#283046] bg-violet-tint text-primary shadow-[2px_2px_0px_#18181b] dark:shadow-none">
              {icon}
            </span>
          )}
          <span className="badge-outline px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider">
            {chip}
          </span>
        </div>
        <h1 className="font-serif-display mt-2.5 text-2xl font-bold tracking-tight sm:text-3xl">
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

/** Stat card matching TAPAU POS OwnerDashboard KPI cards */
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
    <div className="neo-card flex min-h-[136px] flex-col justify-between p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
          {label}
        </p>
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${toneStyles[tone]}`}
        >
          {icon}
        </span>
      </div>
      <div className="mt-2">
        <p className="font-tabular text-2xl font-extrabold leading-none tracking-tight text-ink sm:text-[28px]">
          {value}
        </p>
        {hint && (
          <p className="mt-2 text-xs font-medium text-muted">{hint}</p>
        )}
      </div>
    </div>
  );
}
