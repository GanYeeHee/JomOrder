"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Receipt,
  Money,
  ClockClockwise,
  BellRinging,
  SquaresFour,
  ArrowUpRight,
  WarningCircle,
  Storefront,
  Basket,
  Users,
  Gift,
  UserCheck,
  CookingPot,
  Package,
} from "@phosphor-icons/react";
import type { Business, Order, OrderItem, Product } from "@/lib/types";
import { formatRM } from "@/lib/utils";
import { PageHeader, StatCard } from "@/components/page-header";
import { sounds } from "@/utils/audio";

export type OrderWithItems = Order & { order_items?: OrderItem[] };
export type CustomerRow = {
  id: string;
  name: string;
  whatsapp_phone: string;
  user_id: string | null;
};
export type MemberRow = {
  user_id: string;
  points_balance: number;
};

export function OverviewView({
  business,
  orders,
  productCount,
  onNavigate,
}: {
  business: Business;
  orders: OrderWithItems[];
  productCount: number;
  onNavigate: (href: string) => void;
}) {
  const today = new Date().toISOString().slice(0, 10);
  const todayStr = new Date().toLocaleDateString("en-MY", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const todayOrders = useMemo(
    () =>
      orders.filter(
        (o) => o.pickup_date === today && o.status !== "cancelled",
      ),
    [orders, today],
  );
  const recentOrders = useMemo(() => orders.slice(0, 5), [orders]);

  const todayRevenue = useMemo(
    () =>
      todayOrders
        .filter((o) => o.payment_status === "paid")
        .reduce((s, o) => s + Number(o.total_amount), 0),
    [todayOrders],
  );
  const pendingOrders = useMemo(
    () => todayOrders.filter((o) => o.status === "pending").length,
    [todayOrders],
  );
  const unpaid = useMemo(
    () => todayOrders.filter((o) => o.payment_status === "unpaid").length,
    [todayOrders],
  );

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <PageHeader
        chip="Analytics"
        title="Store Overview"
        subtitle={`${todayStr} · ${business.name}`}
        icon={<SquaresFour size={18} weight="bold" />}
        actions={
          !business.published ? (
            <button
              type="button"
              onClick={() => {
                sounds.playTap();
                onNavigate("/dashboard/settings");
              }}
              className="btn-outline border-red-500 text-red-600 dark:border-red-500/50 dark:text-red-400"
            >
              <WarningCircle size={16} weight="bold" />
              Publish your store
            </button>
          ) : (
            <Link
              href={`/s/${business.slug}`}
              target="_blank"
              className="btn-outline"
            >
              <Storefront size={16} weight="bold" />
              View my store
              <ArrowUpRight size={14} weight="bold" />
            </Link>
          )
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Today's Orders"
          value={todayOrders.length}
          icon={<Receipt size={18} weight="bold" />}
          tone="violet"
          hint="Pickup scheduled today"
        />
        <StatCard
          label="Paid Revenue"
          value={formatRM(todayRevenue)}
          icon={<Money size={18} weight="bold" />}
          tone="green"
          hint="Marked as paid today"
        />
        <StatCard
          label="Pending Confirmation"
          value={pendingOrders}
          icon={<ClockClockwise size={18} weight="bold" />}
          tone="amber"
          hint="Awaiting your confirmation"
        />
        <StatCard
          label="Unpaid Payments"
          value={unpaid}
          icon={<BellRinging size={18} weight="bold" />}
          tone="red"
          hint="Requires follow-up"
        />
      </div>

      {productCount === 0 && (
        <div className="neo-card border-dashed p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-tint text-primary">
            <Basket size={24} weight="bold" />
          </span>
          <p className="mt-3 text-lg font-bold text-ink">
            Start by adding your products
          </p>
          <p className="mt-1 text-sm text-muted">
            Your menu is what customers will see in your storefront.
          </p>
          <button
            type="button"
            onClick={() => {
              sounds.playTap();
              onNavigate("/dashboard/products");
            }}
            className="btn-primary mt-5"
          >
            Add products
          </button>
        </div>
      )}

      <div className="neo-card overflow-hidden p-0">
        <div className="flex items-center justify-between border-b-2 border-dashed border-line dark:border-[#242A3D] px-6 py-4">
          <div>
            <h2 className="font-serif-display text-xl font-bold text-ink">
              Recent orders
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              Latest incoming orders across all dates
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              sounds.playTap();
              onNavigate("/dashboard/orders");
            }}
            className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-primary hover:underline cursor-pointer"
          >
            View all
            <ArrowUpRight size={14} weight="bold" />
          </button>
        </div>
        <div className="divide-y divide-line dark:divide-[#1E2333]">
          {recentOrders.length === 0 && (
            <p className="p-8 text-center text-sm text-muted">
              No orders yet. Share your store link to get your first order.
            </p>
          )}
          {recentOrders.map((o) => (
            <Link
              key={o.id}
              href={`/dashboard/orders/${o.id}`}
              onClick={() => sounds.playTap()}
              className="flex items-center justify-between px-6 py-4 transition-colors hover:bg-violet-tint/50 dark:hover:bg-[#1C2030]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-tint text-primary">
                  <Receipt size={16} weight="bold" />
                </span>
                <div className="min-w-0">
                  <p className="font-tabular text-sm font-bold text-ink">
                    {o.order_number}
                  </p>
                  <p className="truncate text-xs text-muted">
                    {o.customer_name} ·{" "}
                    <span className="font-tabular">{o.pickup_date ?? "—"}</span>
                  </p>
                </div>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-tabular text-sm font-extrabold text-ink">
                  {formatRM(o.total_amount)}
                </p>
                <p className="text-[11px] font-semibold capitalize text-muted">
                  {o.status} · {o.payment_status}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export function CustomersView({
  customers,
  members,
}: {
  customers: CustomerRow[];
  members: MemberRow[];
}) {
  const memberMap = useMemo(
    () => new Map(members.map((m) => [m.user_id, m.points_balance])),
    [members],
  );
  const memberCount = useMemo(
    () => customers.filter((c) => Boolean(c.user_id)).length,
    [customers],
  );

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <PageHeader
        chip="Directory"
        title="Customers"
        subtitle="Everyone who has ordered from your store and their loyalty points"
        icon={<Users size={18} weight="bold" />}
      />

      <div className="grid grid-cols-2 gap-4">
        <StatCard
          label="Total Customers"
          value={customers.length}
          icon={<Users size={18} weight="bold" />}
          tone="violet"
          hint="Unique buyers recorded"
        />
        <StatCard
          label="Loyalty Members"
          value={memberCount}
          icon={<UserCheck size={18} weight="bold" />}
          tone="green"
          hint="Registered accounts earning points"
        />
      </div>

      <div className="neo-card overflow-hidden p-0">
        <div className="flex items-center justify-between border-b-2 border-dashed border-line dark:border-[#242A3D] px-6 py-3.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
            Customer List
          </span>
          <span className="font-tabular text-xs font-bold text-muted">
            {customers.length} total
          </span>
        </div>

        <div className="divide-y divide-line dark:divide-[#1E2333]">
          {customers.length === 0 && (
            <p className="p-10 text-center text-sm text-muted">
              No customers yet.
            </p>
          )}
          {customers.map((c) => {
            const points = c.user_id ? memberMap.get(c.user_id) : undefined;
            return (
              <div
                key={c.id}
                className="flex items-center justify-between gap-4 px-6 py-4 transition-colors hover:bg-violet-tint/40 dark:hover:bg-[#1C2030]"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-bold text-ink">
                      {c.name}
                    </p>
                    {c.user_id && (
                      <span className="badge border border-primary/25 bg-violet-tint text-[10px] uppercase tracking-wider text-primary">
                        Member
                      </span>
                    )}
                  </div>
                  <p className="font-tabular mt-0.5 text-xs text-muted">
                    {c.whatsapp_phone}
                  </p>
                </div>
                {points !== undefined && (
                  <span className="font-tabular badge border border-primary/25 bg-violet-tint px-3 py-1 text-xs font-bold text-primary">
                    <Gift size={13} weight="bold" />
                    {points} pts
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function ProductionView({ orders }: { orders: OrderWithItems[] }) {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));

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

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <PageHeader
        chip="Kitchen Prep"
        title="Production Planner"
        subtitle={`Exact quantities to prepare for ${date}`}
        icon={<CookingPot size={18} weight="bold" />}
        actions={
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={date}
              onChange={(e) => {
                sounds.playTap();
                setDate(e.target.value);
              }}
              className="input font-tabular w-auto py-2 text-xs"
            />
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-4">
        <StatCard
          label="Total Pieces"
          value={totalPieces}
          icon={<Package size={18} weight="bold" />}
          tone="violet"
          hint="Units to prepare for this date"
        />
        <StatCard
          label="Scheduled Orders"
          value={dayOrders.length}
          icon={<Receipt size={18} weight="bold" />}
          tone="green"
          hint={`Est. ${formatRM(totalRevenue)}`}
        />
      </div>

      <div className="neo-card overflow-hidden p-0">
        <div className="flex items-center justify-between border-b-2 border-dashed border-line dark:border-[#242A3D] px-6 py-3.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
            Prep Sheet
          </span>
          <span className="font-tabular text-xs font-bold text-muted">
            {rows.length} items
          </span>
        </div>

        {rows.length === 0 ? (
          <p className="p-10 text-center text-sm text-muted">
            No orders scheduled for this date.
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line dark:border-[#1E2333] text-left text-[11px] font-bold uppercase tracking-wider text-muted">
                <th className="px-6 py-3">Product</th>
                <th className="px-6 py-3 text-right">Required</th>
                <th className="px-6 py-3 text-right">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line dark:divide-[#1E2333]">
              {rows.map(([name, t]) => (
                <tr
                  key={name}
                  className="transition-colors hover:bg-violet-tint/40 dark:hover:bg-[#1C2030]"
                >
                  <td className="px-6 py-3.5 font-bold text-ink">{name}</td>
                  <td className="font-tabular px-6 py-3.5 text-right font-extrabold text-primary">
                    {t.qty} pcs
                  </td>
                  <td className="font-tabular px-6 py-3.5 text-right font-semibold text-ink">
                    {formatRM(t.revenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
