export const instant = false;

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatRM } from "@/lib/utils";

export default async function ProductionPage({
  searchParams,
}: PageProps<"/dashboard/production">) {
  const { date: dateParam } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: business } = await supabase
    .from("businesses")
    .select("id")
    .eq("owner_id", user.id)
    .maybeSingle();
  if (!business) redirect("/dashboard/onboarding");

  const date =
    typeof dateParam === "string" && dateParam
      ? dateParam
      : new Date().toISOString().slice(0, 10);

  // All non-cancelled orders for that date
  const { data: orders } = await supabase
    .from("orders")
    .select("id, order_number, total_amount, status, order_items(product_name, quantity, unit_price, line_total)")
    .eq("business_id", business.id)
    .eq("pickup_date", date)
    .neq("status", "cancelled");

  // Aggregate quantities per product
  const tally = new Map<string, { qty: number; revenue: number }>();
  for (const o of orders ?? []) {
    for (const item of o.order_items ?? []) {
      const t = tally.get(item.product_name) ?? { qty: 0, revenue: 0 };
      t.qty += item.quantity;
      t.revenue += Number(item.line_total);
      tally.set(item.product_name, t);
    }
  }
  const rows = [...tally.entries()].sort((a, b) => b[1].qty - a[1].qty);
  const totalPieces = rows.reduce((s, [, t]) => s + t.qty, 0);
  const totalRevenue = (orders ?? []).reduce(
    (s, o) => s + Number(o.total_amount),
    0,
  );

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold">Production planner</h1>
      <p className="mt-1 text-sm text-muted">
        How much of each item to make for the selected date.
      </p>

      <form className="mt-4 flex items-end gap-3" method="get">
        <div>
          <label className="label">Date</label>
          <input type="date" name="date" defaultValue={date} className="input" />
        </div>
        <button type="submit" className="btn-primary">
          Show
        </button>
      </form>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="card">
          <p className="text-3xl font-bold text-primary">{totalPieces}</p>
          <p className="text-sm text-muted">Total pieces to make</p>
        </div>
        <div className="card">
          <p className="text-3xl font-bold text-primary">{orders?.length ?? 0}</p>
          <p className="text-sm text-muted">Orders ({formatRM(totalRevenue)})</p>
        </div>
      </div>

      <div className="card mt-4 p-0">
        {rows.length === 0 ? (
          <p className="p-6 text-center text-sm text-muted">
            No orders for this date.
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-muted">
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 text-right font-medium">Required</th>
                <th className="px-4 py-3 text-right font-medium">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map(([name, t]) => (
                <tr key={name}>
                  <td className="px-4 py-3 font-medium">{name}</td>
                  <td className="px-4 py-3 text-right font-bold text-primary">
                    {t.qty} pcs
                  </td>
                  <td className="px-4 py-3 text-right">{formatRM(t.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
