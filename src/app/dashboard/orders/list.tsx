"use client";

import { useState } from "react";
import Link from "next/link";
import { Receipt, ArrowRight } from "@phosphor-icons/react";
import type { Order } from "@/lib/types";
import { formatRM } from "@/lib/utils";
import { PageHeader } from "@/components/page-header";
import { sounds } from "@/utils/audio";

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

const FILTERS = [
  "all",
  "pending",
  "confirmed",
  "ready",
  "completed",
  "cancelled",
];

export function OrdersList({
  orders,
  onSelectOrder,
}: {
  orders: Order[];
  onSelectOrder?: (orderId: string) => void;
}) {
  const [filter, setFilter] = useState<string>("all");
  const visible =
    filter === "all" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        chip="Order Book"
        title="Orders"
        subtitle={`${orders.length} total orders · Filter by fulfilment status`}
        icon={<Receipt size={18} weight="bold" />}
      />

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const active = filter === f;
          const count =
            f === "all"
              ? orders.length
              : orders.filter((o) => o.status === f).length;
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
                  ? "border-[1.5px] border-line-dark dark:border-violet-400 bg-primary text-white shadow-[2px_2px_0px_#18181b] dark:shadow-none"
                  : "border border-line dark:border-[#283046] bg-surface dark:bg-[#131622] text-muted hover:border-ink dark:hover:border-violet-400 hover:text-ink"
              }`}
            >
              <span>{f}</span>
              <span
                className={`font-tabular rounded-full px-1.5 py-0.5 text-[10px] ${
                  active
                    ? "bg-white/20 text-white"
                    : "bg-surface-soft dark:bg-[#1C2030] text-muted"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="neo-card overflow-hidden p-0">
        <div className="flex items-center justify-between border-b-2 border-dashed border-line dark:border-[#242A3D] px-6 py-3.5">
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
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-violet-tint/50 dark:hover:bg-[#1C2030] sm:px-6 cursor-pointer"
              >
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
                    {o.payment_receipt_url && (
                      <span className="badge border border-sky-300 bg-sky-100 text-[10px] uppercase tracking-wider text-sky-700 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300">
                        Receipt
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
                <div className="flex shrink-0 items-center gap-3">
                  <p className="font-tabular text-sm font-extrabold text-ink">
                    {formatRM(o.total_amount)}
                  </p>
                  <ArrowRight size={15} weight="bold" className="text-muted" />
                </div>
              </button>
            ) : (
              <Link
                key={o.id}
                href={`/dashboard/orders/${o.id}`}
                onClick={() => sounds.playTap()}
                className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-violet-tint/50 dark:hover:bg-[#1C2030] sm:px-6"
              >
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
                    {o.payment_receipt_url && (
                      <span className="badge border border-sky-300 bg-sky-100 text-[10px] uppercase tracking-wider text-sky-700 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300">
                        Receipt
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
                <div className="flex shrink-0 items-center gap-3">
                  <p className="font-tabular text-sm font-extrabold text-ink">
                    {formatRM(o.total_amount)}
                  </p>
                  <ArrowRight size={15} weight="bold" className="text-muted" />
                </div>
              </Link>
            ),
          )}
        </div>
      </div>
    </div>
  );
}
