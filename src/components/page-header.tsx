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
    <div className="neo-card flex flex-wrap items-center justify-between gap-3 p-6">
      <div>
        <div className="flex items-center gap-2">
          {icon && (
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-ink bg-violet-tint text-primary shadow-[2px_2px_0px_#18181b]">
              {icon}
            </span>
          )}
          <span className="badge-outline px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider">
            {chip}
          </span>
        </div>
        <h1 className="font-serif-display mt-2.5 text-3xl font-bold">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </div>
  );
}

/** Stat card: uppercase label + colored icon chip + big number */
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
  const toneStyles: Record<string, { bg: string; fg: string }> = {
    violet: { bg: "bg-violet-tint", fg: "text-primary" },
    green: { bg: "bg-emerald-50", fg: "text-emerald-600" },
    red: { bg: "bg-red-50", fg: "text-red-500" },
    amber: { bg: "bg-amber-50", fg: "text-amber-600" },
    neutral: { bg: "bg-surface-soft", fg: "text-ink" },
  };
  const t = toneStyles[tone];
  return (
    <div className="neo-card p-5">
      <div className="flex items-start justify-between">
        <p className="text-[11px] font-bold uppercase tracking-wider text-muted">{label}</p>
        <span className={`flex h-10 w-10 items-center justify-center rounded-full border-[1.5px] border-ink ${t.bg} ${t.fg}`}>
          {icon}
        </span>
      </div>
      <p className="mt-3 text-[28px] font-extrabold leading-none tracking-tight">
        {value}
      </p>
      {hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}
