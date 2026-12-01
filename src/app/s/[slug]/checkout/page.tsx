export const instant = false;

import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CheckoutClient } from "./checkout-client";

export default async function CheckoutPage({
  params,
}: PageProps<"/s/[slug]/checkout">) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: business } = await supabase
    .from("businesses")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (!business) notFound();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let prefills = { fullName: "", whatsapp: "" };
  let pointsBalance = 0;

  if (user) {
    const [{ data: profile }, { data: member }] = await Promise.all([
      supabase
        .from("profiles")
        .select("full_name, whatsapp_phone")
        .eq("id", user.id)
        .single(),
      supabase
        .from("customer_members")
        .select("points_balance")
        .eq("business_id", business.id)
        .eq("user_id", user.id)
        .maybeSingle(),
    ]);
    prefills = {
      fullName: profile?.full_name ?? "",
      whatsapp: profile?.whatsapp_phone ?? "",
    };
    pointsBalance = member?.points_balance ?? 0;
  }

  return (
    <CheckoutClient
      business={business}
      prefills={prefills}
      isLoggedIn={Boolean(user)}
      pointsBalance={pointsBalance}
    />
  );
}
