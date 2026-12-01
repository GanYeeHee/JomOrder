export const instant = false;

import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { OrderDetail } from "./detail";

export default async function OrderDetailPage({
  params,
}: PageProps<"/dashboard/orders/[orderId]">) {
  const { orderId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: order } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("id", orderId)
    .maybeSingle();

  const { data: business } = await supabase
    .from("businesses")
    .select("id, whatsapp_phone")
    .eq("owner_id", user.id)
    .maybeSingle();

  if (!order || !business || order.business_id !== business.id) notFound();

  return <OrderDetail order={order} />;
}
