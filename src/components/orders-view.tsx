"use client";

import { useMemo, useState } from "react";
import { Receipt, CookingPot, Copy, Check, ArrowRight } from "@phosphor-icons/react";
import type { Order, OrderItem } from "@/lib/types";
import { formatRM } from "@/lib/utils";
import { sounds } from "@/utils/audio";

type OrderWithItems = Order & { order_items?: OrderItem[] };

const STATUS_COLORS: Record<string, string> = {
  pending:
    "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
  confirmed:
    "bg-sky-100 text-sky-800 border-sky-300 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800",
  preparing:
    "bg-purple-100 text-purple-800 border-purple-300 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800",
  ready:
    "bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
  completed:
    "bg-violet-tint text-primary border-primary/30 dark:bg-[#251E3E] dark:text-[#C4B5FD] dark:border-violet-700",
  cancelled:
    "bg-red-100 text-red-700 border-red-300 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800",
};

const FILTERS = ["all", "pending", "confirmed", "ready", "completed", "cancelled"];

function getLocalDateStr(d = new Date()) {
  const tz = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - tz).toISOString().slice(0, 10);
}

/**
 * Unified Orders page: two tabs sharing the same data source.
 *  - "All Orders": per-order ledger (who ordered what, status, payment)
 *  - "Prep Sheet": per-date aggregate (how many of each item to make)
 */
export function OrdersView({
  orders,
  onSelectOrder,
}: {
  orders: OrderWithItems[];
  onSelectOrder?: (orderId: string) => void;
}) {
  const [tab, setTab] = useState<"orders" | "prep">("orders");
  const today = getLocalDateStr();

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Tab switcher */}
      <div className="flex gap-3">
        <TabButton
          active={tab === "orders"}
          onClick={() => {
            sounds.playTap();
            setTab("orders");
          }}
          icon={<Receipt size={17} weight="bold" />}
          label="All Orders"
          sub="Who ordered what · per-order records"
          count={orders.length}
        />
        <TabButton
          active={tab === "prep"}
          onClick={() => {
            sounds.playTap();
            setTab("prep");
          }}
          icon={<CookingPot size={17} weight="bold" />}
          label="Prep Sheet"
          sub="How many to make · per-date totals"
          count={null}
        />
      </div>

      {tab === "orders" ? (
        <OrdersTab orders={orders} onSelectOrder={onSelectOrder} />
      ) : (
        <PrepTab orders={orders} today={today} />
      )}
    </div>
  );
}

/* ---------------- Tab switch buttons ---------------- */

function TabButton({
  active,
  onClick,
  icon,
  label,
  sub,
  count,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  sub: string;
  count: number | null;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`neo-card-interactive flex min-h-[64px] flex-1 flex-col items-start rounded-2xl px-5 py-3 text-left ${
        active
          ? "border-2 border-ink bg-violet-tint shadow-[2.5px_2.5px_0px_#18181b] dark:bg-[#251E3E] dark:shadow-none"
          : "cursor-pointer border-2 border-transparent bg-surface shadow-none dark:bg-[#131622]"
      }`}
    >
      <span className="flex items-center gap-2 text-sm font-extrabold text-ink">
        <span className={active ? "text-primary" : "text-muted"}>{icon}</span>
        {label}
        {count !== null && (
          <span className="font-tabular rounded-full bg-surface-soft px-1.5 py-0.5 text-[10px] text-muted dark:bg-[#1C2030]">
            {count}
          </span>
        )}
      </span>
      <span className="mt-0.5 text-[11px] text-muted">{sub}</span>
    </button>
  );
}

/* ---------------- Tab 1: All Orders ---------------- */

function OrdersTab({
  orders,
  onSelectOrder,
}: {
  orders: OrderWithItems[];
  onSelectOrder?: (orderId: string) => void;
}) {
  const [filter, setFilter] = useState<string>("all");
  const visible =
    filter === "all" ? orders : orders.filter((o) => o.status === filter);

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const active = filter === f;
          const count =
            f === "all" ? orders.length : orders.filter((o) => o.status === f).length;
          return (
            <button
              key={f}
              type="button"
              onClick={() => {
                sounds.playTap();
                setFilter(f);
              }}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold capitalize transition-[transform,box-shadow,background-color,border-color,color] cursor-pointer ${
                active
                  ? "border-[1.5px] border-line-dark bg-primary text-white shadow-[2px_2px_0px_#18181b] dark:border-violet-400 dark:shadow-none"
                  : "border border-line bg-surface text-muted hover:border-ink hover:text-ink dark:border-[#283046] dark:bg-[#131622] dark:hover:border-violet-400"
              }`}
            >
              <span>{f}</span>
              <span
                className={`font-tabular rounded-full px-1.5 py-0.5 text-[10px] ${
                  active
                    ? "bg-white/20 text-white"
                    : "bg-surface-soft text-muted dark:bg-[#1C2030]"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="neo-card overflow-hidden p-0">
        <div className="flex items-center justify-between border-b-2 border-dashed border-line px-6 py-3.5 dark:border-[#242A3D]">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
            {filter === "all" ? "All Orders" : `${filter} Orders`}
          </span>
          <span className="font-tabular text-xs font-bold text-muted">
            {visible.length} shown
          </span>
        </div>

        <div className="divide-y divide-line dark:divide-[#1E2333]">
          {visible.length === 0 && (
            <p className="p-10 text-center text-sm text-muted">
              No orders in this status.
            </p>
          )}
          {visible.map((o) =>
            onSelectOrder ? (
              <button
                key={o.id}
                type="button"
                onClick={() => {
                  sounds.playTap();
                  onSelectOrder(o.id);
                }}
                className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-violet-tint/50 sm:px-6 dark:hover:bg-[#1C2030]"
              >
                <OrderRowLeft order={o} />
                <OrderRowRight order={o} />
              </button>
            ) : (
              <div
                key={o.id}
                className="flex items-center justify-between gap-4 px-5 py-4 sm:px-6"
              >
                <OrderRowLeft order={o} />
                <OrderRowRight order={o} />
              </div>
            ),
          )}
        </div>
      </div>
    </>
  );
}

function OrderRowLeft({ order: o }: { order: OrderWithItems }) {
  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        <p className="font-tabular text-sm font-extrabold text-ink">
          {o.order_number}
        </p>
        <span
          className={`badge border text-[10px] uppercase tracking-wider ${STATUS_COLORS[o.status] ?? ""}`}
        >
          {o.status}
        </span>
        {o.payment_status === "unpaid" ? (
          <span className="badge border border-red-300 bg-red-100 text-[10px] uppercase tracking-wider text-red-700 dark:border-red-800 dark:bg-red-950/60 dark:text-red-300">
            unpaid
          </span>
        ) : (
          <span className="badge border border-emerald-300 bg-emerald-100 text-[10px] uppercase tracking-wider text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
            paid
          </span>
        )}
      </div>
      <p className="mt-1 truncate text-xs text-muted">
        {o.customer_name} ·{" "}
        <span className="font-tabular">{o.customer_phone}</span> ·{" "}
        <span className="font-tabular">
          {o.pickup_date ?? "no date"} {o.pickup_time ?? ""}
        </span>
      </p>
    </div>
  );
}

function OrderRowRight({ order: o }: { order: OrderWithItems }) {
  return (
    <div className="flex shrink-0 items-center gap-3">
      <p className="font-tabular text-sm font-extrabold text-ink">
        {formatRM(o.total_amount)}
      </p>
      <ArrowRight size={15} weight="bold" className="text-muted" />
    </div>
  );
}

/* ---------------- Tab 2: Prep Sheet (per-date aggregate) ---------------- */

function PrepTab({ orders, today }: { orders: OrderWithItems[]; today: string }) {
  const [date, setDate] = useState(today);
  const [copied, setCopied] = useState(false);

  const { dayOrders, rows, totalPieces, totalRevenue } = useMemo(() => {
    const filtered = orders.filter(
      (o) => o.pickup_date === date && o.status !== "cancelled",
    );
    const tally = new Map<string, { qty: number; revenue: number }>();
    for (const o of filtered) {
      for (const item of o.order_items ?? []) {
        const t = tally.get(item.product_name) ?? { qty: 0, revenue: 0 };
        t.qty += item.quantity;
        t.revenue += Number(item.line_total);
        tally.set(item.product_name, t);
      }
    }
    const sorted = [...tally.entries()].sort((a, b) => b[1].qty - a[1].qty);
    const pieces = sorted.reduce((s, [, t]) => s + t.qty, 0);
    const rev = filtered.reduce((s, o) => s + Number(o.total_amount), 0);
    return {
      dayOrders: filtered,
      rows: sorted,
      totalPieces: pieces,
      totalRevenue: rev,
    };
  }, [orders, date]);

  const prepText = useMemo(() => {
    const lines = [
      `Prep Sheet ${date}`,
      ...rows.map(([name, t]) => `• ${name} × ${t.qty}`),
      `Total ${totalPieces} pcs · ${rows.length} products · Est. ${formatRM(totalRevenue)}`,
    ];
    return lines.join("\n");
  }, [rows, date, totalPieces, totalRevenue]);

  const copyPrep = async () => {
    try {
      await navigator.clipboard.writeText(prepText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <>
      {/* Date picker + summary */}
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        <div className="neo-card col-span-2 p-5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
            Prep date
          </p>
          <input
            type="date"
            value={date}
            onChange={(e) => {
              sounds.playTap();
              setDate(e.target.value);
            }}
            className="input font-tabular mt-2 w-auto py-2 text-xs"
          />
          {date === today && (
            <span className="badge-outline mt-2 inline-flex px-2 py-0.5 text-[10px]">
              Today
            </span>
          )}
        </div>
        <SummaryTile
          label="Total Pieces"
          value={String(totalPieces)}
          hint="Units to prepare"
        />
        <SummaryTile
          label="Orders"
          value={String(dayOrders.length)}
          hint={`Est. ${formatRM(totalRevenue)}`}
        />
      </div>

      {/* Prep sheet table */}
      <div className="neo-card overflow-hidden p-0">
        <div className="flex items-center justify-between border-b-2 border-dashed border-line px-6 py-4 dark:border-[#242A3D]">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
            Prep Sheet · {date}
          </span>
          <button
            type="button"
            onClick={() => {
              sounds.playTap();
              copyPrep();
            }}
            disabled={rows.length === 0}
            className="btn-outline min-h-[36px] px-3 py-1.5 text-xs"
          >
            {copied ? (
              <>
                <Check size={14} weight="bold" className="text-emerald-600" />
                Copied!
              </>
            ) : (
              <>
                <Copy size={14} weight="bold" />
                Copy sheet
              </>
            )}
          </button>
        </div>

        {rows.length === 0 ? (
          <p className="p-12 text-center text-sm text-muted">
            No orders scheduled for this date. Pick another date, or share your
            storefront to get orders 🎉
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-[11px] font-bold uppercase tracking-wider text-muted dark:border-[#1E2333]">
                <th className="px-6 py-3.5">Product</th>
                <th className="px-6 py-3.5 text-right">Required</th>
                <th className="px-6 py-3.5 text-right">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line dark:divide-[#1E2333]">
              {rows.map(([name, t]) => (
                <tr
                  key={name}
                  className="transition-colors hover:bg-violet-tint/40 dark:hover:bg-[#1C2030]"
                >
                  <td className="px-6 py-4 font-bold text-ink">{name}</td>
                  <td className="font-tabular px-6 py-4 text-right font-extrabold text-primary">
                    {t.qty} pcs
                  </td>
                  <td className="font-tabular px-6 py-4 text-right font-semibold text-ink">
                    {formatRM(t.revenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}

function SummaryTile({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="neo-card p-5">
      <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
        {label}
      </p>
      <p className="mt-3 text-[28px] font-extrabold leading-none tracking-tight">
        {value}
      </p>
      <p className="font-tabular mt-1.5 text-xs text-muted">{hint}</p>
    </div>
  );
}
