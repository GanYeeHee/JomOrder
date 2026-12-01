export const instant = false;

import { getMerchantContext } from "@/lib/dashboard-context";
import { DashboardShell } from "@/components/dashboard-shell";

export default async function DashboardLayout({
  children,
}: LayoutProps<"/dashboard">) {
  const { business, profile } = await getMerchantContext();

  return (
    <DashboardShell business={business} profile={profile}>
      {children}
    </DashboardShell>
  );
}
