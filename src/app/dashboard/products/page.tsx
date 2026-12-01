import { redirect } from "next/navigation";
import { getMerchantContext } from "@/lib/dashboard-context";
import { ProductsManager } from "./manager";

export default async function ProductsPage() {
  const { supabase, business } = await getMerchantContext();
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
      initialOptionTemplates={
        Array.isArray(business.option_templates)
          ? business.option_templates
          : []
      }
    />
  );
}
