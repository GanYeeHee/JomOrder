import { redirect } from "next/navigation";
import { getMerchantContext } from "@/lib/dashboard-context";
import { AIParserClient } from "./client";

export default async function AIParserPage() {
  const { supabase, business } = await getMerchantContext();
  if (!business) redirect("/dashboard/onboarding");

  const { data: products } = await supabase
    .from("products")
    .select("id, name, price, unit")
    .eq("business_id", business.id)
    .order("created_at");

  return (
    <AIParserClient
      products={(products ?? []).map((p) => ({
        ...p,
        business_id: business.id,
        category_id: null,
        description: null,
        image_url: null,
        is_available: true,
      }))}
    />
  );
}
