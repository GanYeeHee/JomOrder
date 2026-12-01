export const instant = false;

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AIParserClient } from "./client";

export default async function AIParserPage() {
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
