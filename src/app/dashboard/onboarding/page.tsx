export const instant = false;

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { OnboardingForm } from "./form";

export default async function OnboardingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: existing } = await supabase
    .from("businesses")
    .select("id")
    .eq("owner_id", user.id)
    .maybeSingle();

  if (existing) redirect("/dashboard");

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-2xl font-bold">Create your store</h1>
      <p className="mt-1 text-sm text-muted">
        Set up your business profile. You can change everything later.
      </p>
      <OnboardingForm />
    </div>
  );
}
