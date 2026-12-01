export const instant = false;

import { redirect } from "next/navigation";
import { Users, Gift, UserCheck } from "@phosphor-icons/react/dist/ssr";
import { createClient } from "@/lib/supabase/server";
import { PageHeader, StatCard } from "@/components/page-header";

export default async function CustomersPage() {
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

  const { data: customers } = await supabase
    .from("customers")
    .select("*")
    .eq("business_id", business.id)
    .order("created_at", { ascending: false });

  const { data: members } = await supabase
    .from("customer_members")
    .select("user_id, points_balance, profiles(full_name, whatsapp_phone)")
    .eq("business_id", business.id);

  const memberMap = new Map(
    (members ?? []).map((m) => [m.user_id, m.points_balance]),
  );

  const memberCount = (customers ?? []).filter((c) => Boolean(c.user_id)).length;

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
          value={customers?.length ?? 0}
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
            {customers?.length ?? 0} total
          </span>
        </div>

        <div className="divide-y divide-line dark:divide-[#1E2333]">
          {customers?.length === 0 && (
            <p className="p-10 text-center text-sm text-muted">
              No customers yet.
            </p>
          )}
          {customers?.map((c) => {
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
