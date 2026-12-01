import { redirect } from "next/navigation";
import { getMerchantContext } from "@/lib/dashboard-context";
import { SettingsForm } from "./form";

export default async function SettingsPage() {
  const { business } = await getMerchantContext();
  if (!business) redirect("/dashboard/onboarding");

  return <SettingsForm business={business} />;
}
