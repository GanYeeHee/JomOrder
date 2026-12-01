import { redirect } from "next/navigation";
import { getMerchantContext } from "@/lib/dashboard-context";
import { OrdersList } from "./list";

export default async function OrdersPage() {
  const { supabase, business } = await getMerchantContext();
  if (!business) redirect("/dashboard/onboarding");

  const { data: orders } = await supabase
    .from("orders")
    .select("*")
    .eq("business_id", business.id)
    .order("created_at", { ascending: false })
    .limit(100);

  return <OrdersList orders={orders ?? []} />;
}
