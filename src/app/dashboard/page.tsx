import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getMerchantContext } from "@/lib/dashboard-context";
import { formatRM } from "@/lib/utils";
import { PageHeader, StatCard } from "@/components/page-header";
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
} from "@phosphor-icons/react/dist/ssr";

export default async function DashboardHome() {
  await connection();
  const { supabase, business } = await getMerchantContext();
  if (!business) redirect("/dashboard/onboarding");

  const today = new Date().toISOString().slice(0, 10);
  const todayStr = new Date().toLocaleDateString("en-MY", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const weekStart = new Date(Date.now() - 6 * 86400000)
    .toISOString()
    .slice(0, 10);

  const [{ data: todayOrders }, { data: recentOrders }, { count: productCount }, { data: weekOrders }] =
    await Promise.all([
      supabase
        .from("orders")
        .select("*")
        .eq("business_id", business.id)
        .eq("pickup_date", today)
        .neq("status", "cancelled"),
      supabase
        .from("orders")
        .select("*")
        .eq("business_id", business.id)
        .order("created_at", { ascending: false })
        .limit(5),
      supabase
        .from("products")
        .select("id", { count: "exact", head: true })
        .eq("business_id", business.id),
      supabase
        .from("orders")
        .select("total_amount, pickup_date, status, payment_status, created_at")
        .eq("business_id", business.id)
        .gte("created_at", weekStart)
        .neq("status", "cancelled"),
    ]);

  const todayRevenue = (todayOrders ?? [])
    .filter((o) => o.payment_status === "paid")
    .reduce((s, o) => s + Number(o.total_amount), 0);
  const pendingOrders = (todayOrders ?? []).filter(
    (o) => o.status === "pending",
  ).length;
  const unpaid = (todayOrders ?? []).filter(
    (o) => o.payment_status === "unpaid",
  ).length;

  // 7-day order trend for the bar chart
  const trend = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() - (6 - i) * 86400000);
    const key = d.toISOString().slice(0, 10);
    const dayOrders = (weekOrders ?? []).filter(
      (o) => (o.pickup_date ?? o.created_at.slice(0, 10)) === key,
    );
    return {
      label: d.toLocaleDateString("en-MY", { weekday: "short" }),
      date: key,
      orders: dayOrders.length,
      revenue: dayOrders.reduce((sum, o) => sum + Number(o.total_amount), 0),
      isToday: key === today,
    };
  });
  const maxOrders = Math.max(...trend.map((t) => t.orders), 1);

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <PageHeader
        chip="Analytics"
        title="Store Overview"
        subtitle={`${todayStr} · ${business.name}`}
        icon={<SquaresFour size={18} weight="bold" />}
        actions={
          !business.published ? (
            <Link
              href="/dashboard/settings"
              className="btn-outline border-red-500 text-red-600 dark:border-red-500/50 dark:text-red-400"
            >
              <WarningCircle size={16} weight="bold" />
              Publish your store
            </Link>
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
          value={todayOrders?.length ?? 0}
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


      {/* 7-day order trend — pure CSS bar chart */}
      <div className="neo-card p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-serif-display text-xl font-bold">Orders this week</h2>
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
          <Link
            href="/dashboard/production"
            className="text-sm font-bold text-primary hover:underline"
          >
            Production ↗
          </Link>
        </div>

        <div className="mt-6 flex h-40 items-end gap-2 sm:gap-3">
          {trend.map((t) => (
            <div key={t.date} className="flex flex-1 flex-col items-center gap-2">
              {/* revenue label on hover-worthy bars */}
              <span
                className={`font-tabular text-[11px] font-bold ${
                  t.orders > 0 ? "text-ink" : "text-transparent"
                }`}
              >
                {t.orders}
              </span>
              {/* bar */}
              <div className="flex h-full w-full items-end">
                <div
                  role="img"
                  aria-label={`${t.label}: ${t.orders} orders`}
                  className={`w-full rounded-t-lg border-2 transition-all duration-300 ${
                    t.orders === 0
                      ? "border-line bg-surface-soft"
                      : t.isToday
                        ? "border-ink bg-primary shadow-[2.5px_2.5px_0px_#18181b]"
                        : "border-ink bg-violet-tint"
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
          <Link href="/dashboard/products" className="btn-primary mt-5">
            Add products
          </Link>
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
          <Link
            href="/dashboard/orders"
            className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-primary hover:underline"
          >
            View all
            <ArrowUpRight size={14} weight="bold" />
          </Link>
        </div>
        <div className="divide-y divide-line dark:divide-[#1E2333]">
          {recentOrders?.length === 0 && (
            <p className="p-8 text-center text-sm text-muted">
              No orders yet. Share your store link to get your first order.
            </p>
          )}
          {recentOrders?.map((o) => (
            <Link
              key={o.id}
              href={`/dashboard/orders/${o.id}`}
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
