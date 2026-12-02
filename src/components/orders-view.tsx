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
    "bg-sky-100 text-sky-800 border-sky-300 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800",
  cancelled:
    "bg-zinc-200 text-zinc-600 border-zinc-400 line-through dark:bg-zinc-800/60 dark:text-zinc-400 dark:border-zinc-700",
};

const FILTERS = ["all", "pending", "ready", "completed", "cancelled"];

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
  // first item with a product photo — gives the row a "shop shelf" feel
  const thumb = o.order_items?.find((i) => i.products?.image_url)?.products?.image_url;
  const firstItem = o.order_items?.[0];
  return (
    <div className="flex min-w-0 items-center gap-3">
      {thumb ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={thumb}
          alt=""
          className="h-10 w-10 shrink-0 rounded-xl border-2 border-ink object-cover dark:border-[#283046]"
        />
      ) : (
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-ink bg-violet-tint text-base dark:border-[#283046] dark:bg-[#251E3E]">
          {firstItem ? "🍽️" : "🧾"}
        </span>
      )}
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
        <span className="font-tabular">{o.pickup_date ?? "no date"}</span>
        {firstItem && o.order_items && o.order_items.length > 0 && (
          <span className="ml-1.5 font-semibold text-ink/70">
            · {firstItem.product_name}
            {o.order_items.length > 1 && ` +${o.order_items.length - 1} more`}
          </span>
        )}
      </p>
      </div>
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

      {/* Kitchen ticket — receipt-styled prep sheet */}
      <div className="relative mx-auto w-full max-w-xl">
        {/* perforation dots top & bottom */}
        <div className="absolute -top-1 left-1/2 flex -translate-x-1/2 gap-2">
          {Array.from({ length: 12 }).map((_, i) => (
            <span key={i} className="h-2.5 w-2.5 rounded-full border border-line bg-background dark:border-[#283046] dark:bg-[#0E1118]" />
          ))}
        </div>
        <div className="neo-card overflow-hidden p-0">
          {/* ticket header */}
          <div className="border-b-2 border-dashed border-line bg-violet-tint/60 px-7 py-5 text-center dark:border-[#242A3D] dark:bg-[#1C2030]">
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-primary">
              Kitchen Prep Sheet
            </p>
            <p className="font-tabular mt-1 text-lg font-extrabold text-ink">
              {date}
            </p>
            <p className="mt-0.5 text-xs text-muted">
              {dayOrders.length} order{dayOrders.length !== 1 ? "s" : ""} ·{" "}
              {totalPieces} pieces
            </p>
          </div>

          {rows.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-5xl">☕</p>
              <p className="mt-3 font-serif-display text-lg font-bold text-ink">
                Rest day
              </p>
              <p className="mt-1 text-sm text-muted">
                No prep needed for this date.
              </p>
            </div>
          ) : (
            <>
              {/* ticket items */}
              <div className="divide-y divide-dashed divide-line px-7 dark:divide-[#242A3D]">
                {rows.map(([name, t]) => (
                  <div key={name} className="flex items-center gap-4 py-4">
                    <span className="font-tabular flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-ink bg-primary text-base font-extrabold text-white shadow-[2px_2px_0px_#18181b] dark:shadow-none">
                      ×{t.qty}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold text-ink">{name}</p>
                      <p className="font-tabular text-xs text-muted">
                        {formatRM(t.revenue)}
                      </p>
                    </div>
                    <span className="font-tabular shrink-0 text-right text-xs font-bold uppercase tracking-wider text-muted">
                      pcs
                    </span>
                  </div>
                ))}
              </div>

              {/* receipt total */}
              <div className="border-t-2 border-dashed border-line bg-surface-soft/60 px-7 py-5 dark:border-[#242A3D] dark:bg-[#161A26]">
                <div className="flex items-end justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted">
                    Total to prepare
                  </span>
                  <span className="font-tabular text-4xl font-extrabold leading-none text-primary">
                    {totalPieces}
                    <span className="ml-1 text-sm font-bold text-muted">pcs</span>
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="text-muted">Estimated revenue</span>
                  <span className="font-tabular font-bold text-ink">
                    {formatRM(totalRevenue)}
                  </span>
                </div>
              </div>

              {/* ticket footer */}
              <div className="border-t border-dashed border-line px-7 py-3 text-center dark:border-[#242A3D]">
                <button
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    copyPrep();
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-bold text-primary hover:underline cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check size={14} weight="bold" className="text-emerald-600" />
                      Copied to clipboard!
                    </>
                  ) : (
                    <>
                      <Copy size={14} weight="bold" />
                      Copy sheet for the kitchen
                    </>
                  )}
                </button>
              </div>
            </>
          )}
        </div>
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
