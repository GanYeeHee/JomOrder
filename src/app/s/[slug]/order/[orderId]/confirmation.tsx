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
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-soft text-3xl">
            ✅
          </div>
          <h1 className="mt-4 text-2xl font-bold">Order placed!</h1>
          <p className="mt-1 text-sm text-muted">
            Order <span className="font-semibold">{order.order_number}</span> at{" "}
            {business.name}
          </p>
        </div>

        <div className="card mt-6">
          {order.order_items.map((i) => (
            <div key={i.id} className="flex justify-between py-1 text-sm">
              <span>
                {i.product_name} × {i.quantity}
              </span>
              <span className="font-medium">{formatRM(i.line_total)}</span>
            </div>
          ))}
          <div className="mt-2 flex justify-between border-t border-line pt-2 font-bold">
            <span>Total</span>
            <span className="text-primary">{formatRM(order.total_amount)}</span>
          </div>
          <div className="mt-3 space-y-1 text-xs text-muted">
            <p>
              {order.order_type === "pickup" ? "Pickup" : "Delivery"}:{" "}
              {order.pickup_date} {order.pickup_time}
            </p>
            <p>Name: {order.customer_name}</p>
            <p>WhatsApp: {order.customer_phone}</p>
            {order.notes && <p>Notes: {order.notes}</p>}
          </div>
        </div>

        <a href={waLink} target="_blank" rel="noopener noreferrer" className="btn-whatsapp mt-5 w-full py-3.5 text-base">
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
