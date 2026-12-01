import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatRM } from "@/lib/utils";
import { CustomerSignOut } from "./signout";

export const instant = false; // auth-scoped page: always render per-request

export default async function AccountPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name, whatsapp_phone")
    .eq("id", user.id)
    .single();

  if (profile?.role === "merchant") redirect("/dashboard");

  // Order history with store names
  const { data: orders } = await supabase
    .from("orders")
    .select("*, store:businesses(name, slug)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  // Loyalty points per business
  const { data: memberships } = await supabase
    .from("customer_members")
    .select("points_balance, business:businesses(name, slug)")
    .eq("user_id", user.id);

  return (
    <main className="flex-1 px-4 py-8">
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">My account</h1>
            <p className="mt-1 text-sm text-muted">
              {profile?.full_name} · {profile?.whatsapp_phone}
            </p>
          </div>
          <CustomerSignOut />
        </div>

        {/* Loyalty points */}
        <h2 className="mt-8 font-semibold">🎁 Loyalty points</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {memberships?.length === 0 && (
            <p className="text-sm text-muted">
              Order from any store to start earning points!
            </p>
          )}
          {memberships?.map((m) => {
            const biz = m.business as unknown as
              | { name: string; slug: string }
              | undefined;
            return (
              <div key={biz?.slug} className="card">
                <p className="text-sm text-muted">{biz?.name}</p>
                <p className="mt-1 text-2xl font-bold text-primary">
                  {m.points_balance} <span className="text-sm font-normal">pts</span>
                </p>
              </div>
            );
          })}
        </div>

        {/* Order history */}
        <h2 className="mt-8 font-semibold">Order history</h2>
        <div className="card mt-3 divide-y divide-line p-0">
          {orders?.length === 0 && (
            <p className="p-6 text-center text-sm text-muted">No orders yet.</p>
          )}
          {orders?.map((o) => (
            <Link
              key={o.id}
              href={`/s/${o.store!.slug}/order/${o.id}`}
              className="flex items-center justify-between p-4 hover:bg-primary-soft/50"
            >
              <div>
                <p className="text-sm font-semibold">
                  {o.store!.name} · {o.order_number}
                </p>
                <p className="text-xs text-muted">
                  {o.pickup_date ?? o.created_at.slice(0, 10)} · {o.status}
                </p>
              </div>
              <p className="text-sm font-bold">{formatRM(o.total_amount)}</p>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
