import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DashboardShell } from "@/components/dashboard-shell";

export const instant = false; // auth shell: blocking render is correct here

export default async function DashboardLayout({
  children,
}: LayoutProps<"/dashboard">) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "merchant") redirect("/account");

  const { data: business } = await supabase
    .from("businesses")
    .select("id, name, slug, published")
    .eq("owner_id", user.id)
    .maybeSingle();

  return (
    <DashboardShell business={business} profile={profile}>
      {children}
    </DashboardShell>
  );
}
