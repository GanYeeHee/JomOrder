"use client";

import { useState } from "react";
import Link from "next/link";
import type { Order } from "@/lib/types";
import { formatRM } from "@/lib/utils";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-blue-100 text-blue-800",
  preparing: "bg-purple-100 text-purple-800",
  ready: "bg-green-100 text-green-800",
  completed: "bg-primary-soft text-primary",
  cancelled: "bg-red-100 text-red-700",
};

export function OrdersList({ orders }: { orders: Order[] }) {
  const [filter, setFilter] = useState<string>("all");
  const visible = filter === "all" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-bold">Orders</h1>
      <div className="mt-4 flex flex-wrap gap-2">
        {["all", "pending", "confirmed", "preparing", "ready", "completed", "cancelled"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`badge px-3 py-1.5 capitalize ${
              filter === f ? "bg-primary text-white" : "bg-primary-soft text-primary"
            }`}
          >
            {f}
          </button>
        ))}
      </div>
      <div className="card mt-4 divide-y divide-line p-0">
        {visible.length === 0 && (
          <p className="p-6 text-center text-sm text-muted">No orders here.</p>
        )}
        {visible.map((o) => (
          <Link
            key={o.id}
            href={`/dashboard/orders/${o.id}`}
            className="flex items-center justify-between p-4 hover:bg-primary-soft/50"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold">{o.order_number}</p>
                <span className={`badge ${STATUS_COLORS[o.status]}`}>{o.status}</span>
                {o.payment_status === "unpaid" && (
                  <span className="badge bg-red-100 text-red-700">unpaid</span>
                )}
              </div>
              <p className="mt-0.5 truncate text-xs text-muted">
                {o.customer_name} · {o.customer_phone} ·{" "}
                {o.pickup_date ?? "no date"} {o.pickup_time ?? ""}
              </p>
            </div>
            <p className="shrink-0 text-sm font-bold">{formatRM(o.total_amount)}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
