export const instant = false;

import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { StorefrontClient } from "./storefront-client";

export default async function StorefrontPage({
  params,
}: PageProps<"/s/[slug]">) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: business } = await supabase
    .from("businesses")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();

  if (!business) notFound();

  const [
    { data: products },
    { data: categories },
    {
      data: { user },
    },
  ] = await Promise.all([
    supabase
      .from("products")
      .select("*")
      .eq("business_id", business.id)
      .eq("is_available", true)
      .order("created_at"),
    supabase
      .from("categories")
      .select("*")
      .eq("business_id", business.id)
      .order("sort_order"),
    supabase.auth.getUser(),
  ]);

  let memberPoints: number | null = null;
  if (user) {
    const { data: member } = await supabase
      .from("customer_members")
      .select("points_balance")
      .eq("business_id", business.id)
      .eq("user_id", user.id)
      .maybeSingle();
    memberPoints = member?.points_balance ?? 0;
  }

  return (
    <StorefrontClient
      business={business}
      products={products ?? []}
      categories={categories ?? []}
      memberPoints={memberPoints}
    />
  );
}
