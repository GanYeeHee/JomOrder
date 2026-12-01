export const instant = false;

import { getMerchantContext } from "@/lib/dashboard-context";
import {
  DashboardShell,
  type DashboardInitialData,
} from "@/components/dashboard-shell";

export default async function DashboardLayout({
  children,
}: LayoutProps<"/dashboard">) {
  const { supabase, business, profile } = await getMerchantContext();

  let initialData: DashboardInitialData | null = null;

  if (business) {
    const [
      { data: orders },
      { data: products },
      { data: categories },
      { data: customers },
      { data: members },
    ] = await Promise.all([
      supabase
        .from("orders")
        .select("*, order_items(*)")
        .eq("business_id", business.id)
        .order("created_at", { ascending: false })
        .limit(100),
      supabase
        .from("products")
        .select("*")
        .eq("business_id", business.id)
        .order("created_at", { ascending: true }),
      supabase
        .from("categories")
        .select("*")
        .eq("business_id", business.id)
        .order("sort_order"),
      supabase
        .from("customers")
        .select("id, name, whatsapp_phone, user_id")
        .eq("business_id", business.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("customer_members")
        .select("user_id, points_balance")
        .eq("business_id", business.id),
    ]);

    initialData = {
      orders: orders ?? [],
      products: products ?? [],
      categories: categories ?? [],
      customers: customers ?? [],
      members: members ?? [],
    };
  }

  return (
    <DashboardShell
      business={business}
      profile={profile}
      initialData={initialData}
    >
      {children}
    </DashboardShell>
  );
}
