import { ReactNode } from "react";

/** Page header card: uppercase chip + serif title + subtitle + right-side actions */
export function PageHeader({
  chip,
  title,
  subtitle,
  actions,
}: {
  chip: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="neo-card flex flex-wrap items-center justify-between gap-3 p-6">
      <div>
        <div className="flex items-center gap-3">
          <span className="badge-outline px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider">
            {chip}
          </span>
        </div>
        <h1 className="font-serif-display mt-2 text-3xl font-bold">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </div>
  );
}

/** Stat card: uppercase label + colored icon chip + big tabular number */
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
  icon: string;
  tone?: "violet" | "green" | "red" | "amber" | "neutral";
}) {
  const toneBg: Record<string, string> = {
    violet: "bg-violet-tint",
    green: "bg-emerald-50",
    red: "bg-red-50",
    amber: "bg-amber-50",
    neutral: "bg-surface-soft",
  };
  return (
    <div className="neo-card p-5">
      <div className="flex items-start justify-between">
        <p className="text-xs font-bold uppercase tracking-wider text-muted">{label}</p>
        <span className={`flex h-10 w-10 items-center justify-center rounded-full border-2 border-ink ${toneBg[tone]} text-lg`}>
          {icon}
        </span>
      </div>
      <p className="font-tabular mt-3 text-3xl font-extrabold">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}
