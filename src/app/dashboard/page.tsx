export const instant = false;

import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatRM } from "@/lib/utils";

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

  const stats = [
    { label: "Today's orders", value: todayOrders?.length ?? 0, icon: "🧾" },
    { label: "Paid revenue today", value: formatRM(todayRevenue), icon: "💰" },
    { label: "Pending confirmation", value: pendingOrders, icon: "⏳" },
    { label: "Unpaid payments", value: unpaid, icon: "🔔" },
  ];

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Overview</h1>
        {!business.published ? (
          <Link href="/dashboard/settings" className="badge bg-amber-100 text-amber-800 px-4 py-2">
            ⚠️ Store is not published — go to Settings to publish
          </Link>
        ) : (
          <Link href={`/s/${business.slug}`} target="_blank" className="btn-outline text-xs">
            🔗 View my store
          </Link>
        )}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="card">
            <p className="text-2xl">{s.icon}</p>
            <p className="mt-2 text-xl font-bold">{s.value}</p>
            <p className="text-xs text-muted">{s.label}</p>
          </div>
        ))}
      </div>

      {productCount === 0 && (
        <div className="card mt-5 border-dashed text-center">
          <p className="font-medium">Start by adding your products</p>
          <p className="mt-1 text-sm text-muted">
            Your menu is what customers will see in your store.
          </p>
          <Link href="/dashboard/products" className="btn-primary mt-4">
            Add products
          </Link>
        </div>
      )}

      <h2 className="mt-8 font-semibold">Recent orders</h2>
      <div className="card mt-3 divide-y divide-line p-0">
        {recentOrders?.length === 0 && (
          <p className="p-6 text-center text-sm text-muted">
            No orders yet. Share your store link to get your first order! 🎉
          </p>
        )}
        {recentOrders?.map((o) => (
          <Link
            key={o.id}
            href={`/dashboard/orders/${o.id}`}
            className="flex items-center justify-between p-4 hover:bg-primary-soft/50"
          >
            <div>
              <p className="text-sm font-semibold">{o.order_number}</p>
              <p className="text-xs text-muted">
                {o.customer_name} · {o.pickup_date ?? "—"}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold">{formatRM(o.total_amount)}</p>
              <p className="text-xs text-muted">
                {o.status} · {o.payment_status}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
