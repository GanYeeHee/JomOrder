export const instant = false;

import { redirect } from "next/navigation";
import { CookingPot, Package, Receipt } from "@phosphor-icons/react/dist/ssr";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { formatRM } from "@/lib/utils";
import { PageHeader, StatCard } from "@/components/page-header";

export default async function ProductionPage({
  searchParams,
}: PageProps<"/dashboard/production">) {
  await connection();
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

  const { data: orders } = await supabase
    .from("orders")
    .select(
      "id, order_number, total_amount, status, order_items(product_name, quantity, unit_price, line_total)",
    )
    .eq("business_id", business.id)
    .eq("pickup_date", date)
    .neq("status", "cancelled");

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
    <div className="mx-auto max-w-5xl space-y-5">
      <PageHeader
        chip="Kitchen Prep"
        title="Production Planner"
        subtitle={`Exact quantities to prepare for ${date}`}
        icon={<CookingPot size={18} weight="bold" />}
        actions={
          <form className="flex items-center gap-2" method="get">
            <input
              type="date"
              name="date"
              defaultValue={date}
              className="input font-tabular w-auto py-2 text-xs"
            />
            <button type="submit" className="btn-primary px-4 py-2 text-xs">
              Show
            </button>
          </form>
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
          value={orders?.length ?? 0}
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
