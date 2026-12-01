export const instant = false;

import { notFound, redirect } from "next/navigation";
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

  // Prefill for registered customers
  const {
    data: { user },
  } = await supabase.auth.getUser();
  let prefills = { fullName: "", whatsapp: "" };
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name, whatsapp_phone")
      .eq("id", user.id)
      .single();
    prefills = {
      fullName: profile?.full_name ?? "",
      whatsapp: profile?.whatsapp_phone ?? "",
    };
  }

  return <CheckoutClient business={business} prefills={prefills} />;
}
