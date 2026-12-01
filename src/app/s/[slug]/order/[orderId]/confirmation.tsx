"use client";

import Link from "next/link";
import type { Business, Order, OrderItem } from "@/lib/types";
import { formatRM, buildWhatsAppLink, buildOrderSummary } from "@/lib/utils";

type OrderWithItems = Order & { order_items: OrderItem[] };

export function OrderConfirmation({
  order,
  business,
}: {
  order: OrderWithItems;
  business: Business;
}) {
  const summary = buildOrderSummary({
    storeName: business.name,
    orderNumber: order.order_number,
    items: order.order_items.map((i) => ({
      name: i.product_name,
      quantity: i.quantity,
      unit: "pcs",
      lineTotal: i.line_total,
    })),
    total: order.total_amount,
    customerName: order.customer_name,
    orderType: order.order_type,
    pickupDate: order.pickup_date,
    pickupTime: order.pickup_time,
  });

  const waLink = buildWhatsAppLink(business.whatsapp_phone, summary);

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center">
        <div className="badge-outline mx-auto flex h-20 w-20 items-center justify-center rounded-full border-2 border-ink text-4xl shadow-[2.5px_2.5px_0px_#18181b]">
          ✅
        </div>
        <h1 className="font-serif-display mt-5 text-3xl font-bold">Order placed!</h1>
        <p className="font-tabular mt-2 text-sm text-muted">
          Order <span className="font-bold text-ink">{order.order_number}</span> at{" "}
          {business.name}
        </p>
      </div>

      <div className="neo-card mt-7 p-5">
        {order.order_items.map((i) => (
          <div key={i.id} className="flex justify-between py-1 text-sm">
            <span>
              {i.product_name} <span className="font-tabular text-muted">× {i.quantity}</span>
            </span>
            <span className="font-tabular font-semibold">{formatRM(i.line_total)}</span>
          </div>
        ))}
        <div className="mt-3 flex justify-between border-t-2 border-dashed border-ink pt-3">
          <span className="font-bold">Total</span>
          <span className="font-tabular text-xl font-extrabold text-primary">{formatRM(order.total_amount)}</span>
        </div>
        <div className="mt-4 space-y-1 text-xs text-muted">
          <p>
            {order.order_type === "pickup" ? "Pickup" : "Delivery"}:{" "}
            <span className="font-tabular">{order.pickup_date}</span> {order.pickup_time}
          </p>
          <p>Name: {order.customer_name}</p>
          <p className="font-tabular">WhatsApp: {order.customer_phone}</p>
          {order.notes && <p>Notes: {order.notes}</p>}
        </div>
      </div>

      <a href={waLink} target="_blank" rel="noopener noreferrer" className="btn-whatsapp mt-6 w-full py-4 text-base">
        💬 Send order to seller via WhatsApp
      </a>
        <p className="mt-2 text-center text-xs text-muted">
          Tap to open WhatsApp with your order summary pre-filled. This helps the
          seller confirm your order faster.
        </p>

        <div className="mt-6 text-center">
          <Link href={`/s/${business.slug}`} className="text-sm font-medium text-primary hover:underline">
            ← Back to {business.name}
          </Link>
        </div>
      </div>
    </main>
  );
}
