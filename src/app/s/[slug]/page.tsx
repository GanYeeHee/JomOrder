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

  const [{ data: products }, { data: categories }] = await Promise.all([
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
  ]);

  return (
    <StorefrontClient
      business={business}
      products={products ?? []}
      categories={categories ?? []}
    />
  );
}
