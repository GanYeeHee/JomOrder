export const instant = false;

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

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

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold">Customers</h1>
      <p className="mt-1 text-sm text-muted">
        Everyone who has ordered from your store. Registered customers show their
        loyalty points.
      </p>
      <div className="card mt-5 divide-y divide-line p-0">
        {customers?.length === 0 && (
          <p className="p-6 text-center text-sm text-muted">
            No customers yet.
          </p>
        )}
        {customers?.map((c) => {
          const points = c.user_id ? memberMap.get(c.user_id) : undefined;
          return (
            <div key={c.id} className="flex items-center justify-between p-4">
              <div>
                <p className="text-sm font-semibold">
                  {c.name}
                  {c.user_id && (
                    <span className="badge ml-2 bg-primary-soft text-primary">
                      member
                    </span>
                  )}
                </p>
                <p className="text-xs text-muted">{c.whatsapp_phone}</p>
              </div>
              {points !== undefined && (
                <span className="badge bg-primary-soft text-primary">
                  🎁 {points} pts
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
