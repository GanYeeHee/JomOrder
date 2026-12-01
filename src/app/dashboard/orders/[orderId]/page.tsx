import { notFound, redirect } from "next/navigation";
import { getMerchantContext } from "@/lib/dashboard-context";
import { OrderDetail } from "./detail";

export default async function OrderDetailPage({
  params,
}: PageProps<"/dashboard/orders/[orderId]">) {
  const { orderId } = await params;
  const { supabase, business } = await getMerchantContext();
  if (!business) redirect("/dashboard/onboarding");

  const { data: order } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("id", orderId)
    .maybeSingle();

  if (!order || order.business_id !== business.id) notFound();

  return <OrderDetail order={order} />;
}
