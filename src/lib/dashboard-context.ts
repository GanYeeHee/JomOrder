import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * Request-scoped cached merchant context.
 * Deduplicates supabase.auth.getUser(), profiles, and businesses queries
 * across dashboard/layout.tsx and any dashboard subpage in the same request.
 */
export const getMerchantContext = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const [{ data: profile }, { data: business }] = await Promise.all([
    supabase
      .from("profiles")
      .select("role, full_name")
      .eq("id", user.id)
      .single(),
    supabase
      .from("businesses")
      .select("*")
      .eq("owner_id", user.id)
      .maybeSingle(),
  ]);

  if (profile?.role !== "merchant") redirect("/account");

  return { supabase, user, profile, business };
});
