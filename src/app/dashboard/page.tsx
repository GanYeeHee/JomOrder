import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatRM } from "@/lib/utils";
import { PageHeader, StatCard } from "@/components/page-header";
import {
  Receipt,
  Money,
  ClockClockwise,
  BellRinging,
  SquaresFour,
} from "@phosphor-icons/react/dist/ssr";

export const instant = false;

export default async function DashboardHome() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: business } = await supabase
    .from("businesses")
    .select("*")
    .eq("owner_id", user.id)
    .maybeSingle();

  if (!business) redirect("/dashboard/onboarding");

  const today = new Date().toISOString().slice(0, 10);
  const todayStr = new Date().toLocaleDateString("en-MY", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const [{ data: todayOrders }, { data: recentOrders }, { count: productCount }] =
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

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <PageHeader
        chip="Analytics"
        title="Store Overview"
        subtitle={`${todayStr} · ${business.name}`}
        icon={<SquaresFour weight="bold" />}
        actions={
          !business.published ? (
            <Link
              href="/dashboard/settings"
              className="btn-outline border-red-600 text-red-600"
            >
              ⚠️ Publish your store
            </Link>
          ) : (
            <Link href={`/s/${business.slug}`} target="_blank" className="btn-outline">
              🔗 View my store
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

      {productCount === 0 && (
        <div className="neo-card border-dashed p-8 text-center">
          <p className="text-lg font-bold">Start by adding your products</p>
          <p className="mt-1 text-sm text-muted">
            Your menu is what customers will see in your store.
          </p>
          <Link href="/dashboard/products" className="btn-primary mt-5">
            Add products
          </Link>
        </div>
      )}

      <div className="neo-card p-0">
        <div className="flex items-center justify-between px-6 py-4">
          <div>
            <h2 className="font-serif-display text-xl font-bold">Recent orders</h2>
            <p className="mt-0.5 text-xs text-muted">
              Latest incoming orders across all dates
            </p>
          </div>
          <Link href="/dashboard/orders" className="text-sm font-bold text-primary hover:underline">
            View all ↗
          </Link>
        </div>
        <div className="border-t border-line">
          {recentOrders?.length === 0 && (
            <p className="p-8 text-center text-sm text-muted">
              No orders yet. Share your store link to get your first order! 🎉
            </p>
          )}
          {recentOrders?.map((o) => (
            <Link
              key={o.id}
              href={`/dashboard/orders/${o.id}`}
              className="flex items-center justify-between px-6 py-4 transition-colors hover:bg-violet-tint/50"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-tint text-primary">
                  <Receipt size={16} weight="bold" />
                </span>
                <div>
                  <p className="text-sm font-bold">{o.order_number}</p>
                  <p className="text-xs text-muted">
                    {o.customer_name} · {o.pickup_date ?? "—"}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-tabular text-sm font-bold">{formatRM(o.total_amount)}</p>
                <p className="text-xs capitalize text-muted">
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
