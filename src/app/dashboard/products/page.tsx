export const instant = false;

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ProductsManager } from "./manager";

export default async function ProductsPage() {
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

  const [{ data: products }, { data: categories }] = await Promise.all([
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
  ]);

  return (
    <ProductsManager
      businessId={business.id}
      initialProducts={products ?? []}
      initialCategories={categories ?? []}
    />
  );
}
