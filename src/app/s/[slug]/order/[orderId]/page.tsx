export const instant = false;

import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/middleware";
import { OrderConfirmation } from "./confirmation";

export default async function OrderPage({
  params,
}: PageProps<"/s/[slug]/order/[orderId]">) {
  const { slug, orderId } = await params;
  const admin = createAdminClient();

  const { data: order } = await admin
    .from("orders")
    .select("*, order_items(*)")
    .eq("id", orderId)
    .maybeSingle();

  const { data: business } = await admin
    .from("businesses")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (!order || !business) notFound();

  return <OrderConfirmation order={order} business={business} />;
}
