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
  Sparkle,
  Plus,
} from "@phosphor-icons/react";
import type { Business, Order, OrderItem } from "@/lib/types";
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

const getLocalDateStr = (d = new Date()) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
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
  const today = getLocalDateStr();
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
  const recentOrders = useMemo(() => orders.slice(0, 6), [orders]);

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

  // 7-day order trend for the bar chart
  const trend = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(Date.now() - (6 - i) * 86400000);
      const key = getLocalDateStr(d);
      const dayOrders = orders.filter(
        (o) =>
          (o.pickup_date ?? o.created_at.slice(0, 10)) === key &&
          o.status !== "cancelled",
      );
      return {
        label: d.toLocaleDateString("en-MY", { weekday: "short" }),
        date: key,
        orders: dayOrders.length,
        revenue: dayOrders.reduce((sum, o) => sum + Number(o.total_amount), 0),
        isToday: key === today,
      };
    });
  }, [orders, today]);
  const maxOrders = Math.max(...trend.map((t) => t.orders), 1);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        chip="Analytics"
        title="Store Overview"
        subtitle={`${todayStr} · ${business.name}`}
        icon={<SquaresFour size={20} weight="bold" />}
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
              className="btn-primary"
            >
              <Storefront size={16} weight="bold" />
              View live store
              <ArrowUpRight size={14} weight="bold" />
            </Link>
          )
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
        <StatCard
          label="Today's Orders"
          value={todayOrders.length}
          icon={<Receipt size={19} weight="bold" />}
          tone="violet"
          hint="Pickup scheduled today"
        />
        <StatCard
          label="Paid Revenue"
          value={formatRM(todayRevenue)}
          icon={<Money size={19} weight="bold" />}
          tone="green"
          hint="Marked as paid today"
        />
        <StatCard
          label="Pending Confirmation"
          value={pendingOrders}
          icon={<ClockClockwise size={19} weight="bold" />}
          tone="amber"
          hint="Awaiting your confirmation"
        />
        <StatCard
          label="Unpaid Payments"
          value={unpaid}
          icon={<BellRinging size={19} weight="bold" />}
          tone="red"
          hint="Requires follow-up"
        />
      </div>

      {productCount === 0 && (
        <div className="card-warm flex flex-wrap items-center justify-between gap-4 p-6 sm:p-7">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-tint text-primary">
              <Basket size={24} weight="bold" />
            </span>
            <div>
              <p className="font-serif-display text-xl font-bold text-ink">
                Start by adding your products
              </p>
              <p className="mt-0.5 text-sm text-muted">
                Your menu is what customers will see in your storefront.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              sounds.playTap();
              onNavigate("/dashboard/products");
            }}
            className="btn-primary"
          >
            <Plus size={16} weight="bold" />
            Add products
          </button>
        </div>
      )}


      {/* 7-day order trend — pure CSS bar chart */}
      <div className="neo-card p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-serif-display text-xl font-bold text-ink">
              Orders this week
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              Last 7 days ·{" "}
              <span className="font-tabular">
                {trend.reduce((sum, t) => sum + t.orders, 0)} orders
              </span>{" "}
              ·{" "}
              <span className="font-tabular">
                {formatRM(trend.reduce((sum, t) => sum + t.revenue, 0))}
              </span>{" "}
              total
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              sounds.playTap();
              onNavigate("/dashboard/production");
            }}
            className="text-sm font-bold text-primary hover:underline"
          >
            Production ↗
          </button>
        </div>

        <div className="mt-6 flex h-40 items-end gap-2 sm:gap-3">
          {trend.map((t) => (
            <div key={t.date} className="flex flex-1 flex-col items-center gap-2">
              <span
                className={`font-tabular text-[11px] font-bold ${
                  t.orders > 0 ? "text-ink" : "text-transparent"
                }`}
              >
                {t.orders}
              </span>
              <div className="flex h-full w-full items-end">
                <div
                  role="img"
                  aria-label={`${t.label}: ${t.orders} orders`}
                  className={`w-full rounded-t-lg border-2 transition-[height] duration-300 ${
                    t.orders === 0
                      ? "border-line bg-surface-soft dark:border-[#242A3D] dark:bg-[#161A26]"
                      : t.isToday
                        ? "border-ink bg-primary shadow-[2.5px_2.5px_0px_#18181b] dark:shadow-none"
                        : "border-ink bg-violet-tint dark:bg-[#251E3E]"
                  }`}
                  style={{ height: `${Math.max((t.orders / maxOrders) * 100, 8)}%` }}
                />
              </div>
              <span
                className={`text-[11px] font-bold ${
                  t.isToday ? "text-primary" : "text-muted"
                }`}
              >
                {t.label}
                {t.isToday && " ·"}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Executive 12-Col Grid: Recent Orders + Quick Actions */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="neo-card overflow-hidden p-0 lg:col-span-8">
          <div className="flex items-center justify-between border-b border-dashed border-line dark:border-[#242A3D] px-5 py-4">
            <div>
              <h2 className="font-serif-display text-lg font-bold text-ink">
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
              className="inline-flex items-center gap-1 rounded-full border border-line dark:border-[#283046] bg-surface-soft dark:bg-[#1C2030] px-3.5 py-1.5 text-xs font-bold text-ink hover:border-primary hover:text-primary transition-colors cursor-pointer"
            >
              View all
              <ArrowUpRight size={13} weight="bold" />
            </button>
          </div>
          <div className="divide-y divide-line dark:divide-[#1E2333]">
            {recentOrders.length === 0 && (
              <p className="p-10 text-center text-sm text-muted">
                No orders yet. Share your store link to get your first order.
              </p>
            )}
            {recentOrders.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => {
                  sounds.playTap();
                  onNavigate(`/dashboard/orders/${o.id}`);
                }}
                className="flex w-full items-center justify-between px-5 py-3.5 text-left transition-colors hover:bg-violet-tint/40 dark:hover:bg-[#1C2030] cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-tint text-primary">
                    <Receipt size={16} weight="bold" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-tabular text-sm font-bold text-ink">
                        {o.order_number}
                      </p>
                      <span className="badge-soft capitalize text-[10px]">
                        {o.status}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted">
                      {o.customer_name} ·{" "}
                      <span className="font-tabular">
                        {o.pickup_date ?? "—"}
                      </span>
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-tabular text-sm font-extrabold text-ink">
                    {formatRM(o.total_amount)}
                  </p>
                  <p
                    className={`text-[11px] font-bold capitalize ${
                      o.payment_status === "paid"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-amber-600 dark:text-amber-400"
                    }`}
                  >
                    {o.payment_status}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right Executive Panel: Dark Espresso Contrast Card (Reference Aesthetic) */}
        <div className="space-y-4 lg:col-span-4">
          <div className="card-espresso p-6">
            <span className="inline-flex items-center rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#FB923C]">
              Quick Actions
            </span>
            <h3 className="font-serif-display mt-2.5 text-2xl font-medium text-white">
              Daily Workflow
            </h3>
            <p className="mt-1 text-xs text-stone-400">
              Jump straight to kitchen prep, menu updates, or AI order entry.
            </p>
            <div className="mt-4 space-y-2">
              <button
                type="button"
                onClick={() => onNavigate("/dashboard/production")}
                className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-left text-xs font-semibold text-white hover:border-[#FB923C]/50 hover:bg-white/10 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <CookingPot size={16} weight="bold" className="text-[#FB923C]" />
                  Production Planner
                </span>
                <ArrowUpRight size={14} weight="bold" className="text-stone-400" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate("/dashboard/ai-parser")}
                className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-left text-xs font-semibold text-white hover:border-[#FB923C]/50 hover:bg-white/10 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Sparkle size={16} weight="bold" className="text-[#FB923C]" />
                  AI WhatsApp Parser
                </span>
                <ArrowUpRight size={14} weight="bold" className="text-stone-400" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate("/dashboard/products")}
                className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-left text-xs font-semibold text-white hover:border-[#FB923C]/50 hover:bg-white/10 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Basket size={16} weight="bold" className="text-[#FB923C]" />
                  Manage Menu ({productCount})
                </span>
                <ArrowUpRight size={14} weight="bold" className="text-stone-400" />
              </button>
            </div>
          </div>

          <div className="card-soft p-5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
              Store Status
            </p>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-sm font-bold text-ink">
                {business.published ? "Publicly Live" : "Draft Mode"}
              </span>
              <span
                className={`badge border text-[10px] uppercase tracking-wider ${
                  business.published
                    ? "border-emerald-300 bg-emerald-100 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                    : "border-amber-300 bg-amber-100 text-amber-800 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                }`}
              >
                {business.published ? "Active" : "Hidden"}
              </span>
            </div>
            <p className="font-tabular mt-1.5 truncate text-xs text-muted">
              /s/{business.slug}
            </p>
          </div>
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
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        chip="Directory"
        title="Customers"
        subtitle="Everyone who has ordered from your store and their loyalty points"
        icon={<Users size={20} weight="bold" />}
      />

      <div className="grid grid-cols-2 gap-5">
        <StatCard
          label="Total Customers"
          value={customers.length}
          icon={<Users size={19} weight="bold" />}
          tone="violet"
          hint="Unique buyers recorded"
        />
        <StatCard
          label="Loyalty Members"
          value={memberCount}
          icon={<UserCheck size={19} weight="bold" />}
          tone="green"
          hint="Registered accounts earning points"
        />
      </div>

      <div className="neo-card overflow-hidden p-0">
        <div className="flex items-center justify-between border-b-2 border-dashed border-line dark:border-[#242A3D] px-6 py-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
            Customer List
          </span>
          <span className="font-tabular text-xs font-bold text-muted">
            {customers.length} total
          </span>
        </div>

        <div className="divide-y divide-line dark:divide-[#1E2333]">
          {customers.length === 0 && (
            <p className="p-12 text-center text-sm text-muted">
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
                  <span className="font-tabular badge border border-primary/25 bg-violet-tint px-3.5 py-1.5 text-xs font-bold text-primary">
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
  const [date, setDate] = useState(() => getLocalDateStr());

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
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        chip="Kitchen Prep"
        title="Production Planner"
        subtitle={`Exact quantities to prepare for ${date}`}
        icon={<CookingPot size={20} weight="bold" />}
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

      <div className="grid grid-cols-2 gap-5">
        <StatCard
          label="Total Pieces"
          value={totalPieces}
          icon={<Package size={19} weight="bold" />}
          tone="violet"
          hint="Units to prepare for this date"
        />
        <StatCard
          label="Scheduled Orders"
          value={dayOrders.length}
          icon={<Receipt size={19} weight="bold" />}
          tone="green"
          hint={`Est. ${formatRM(totalRevenue)}`}
        />
      </div>

      <div className="neo-card overflow-hidden p-0">
        <div className="flex items-center justify-between border-b-2 border-dashed border-line dark:border-[#242A3D] px-6 py-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
            Prep Sheet
          </span>
          <span className="font-tabular text-xs font-bold text-muted">
            {rows.length} items
          </span>
        </div>

        {rows.length === 0 ? (
          <p className="p-12 text-center text-sm text-muted">
            No orders scheduled for this date.
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line dark:border-[#1E2333] text-left text-[11px] font-bold uppercase tracking-wider text-muted">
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
    </div>
  );
}
