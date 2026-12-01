"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Order, OrderItem } from "@/lib/types";
import { formatRM, buildWhatsAppLink } from "@/lib/utils";

type OrderWithItems = Order & { order_items: OrderItem[] };

const STATUSES = ["pending", "confirmed", "preparing", "ready", "completed", "cancelled"];

export function OrderDetail({ order }: { order: OrderWithItems }) {
  const router = useRouter();
  const supabase = createClient();
  const [status, setStatus] = useState(order.status);
  const [payment, setPayment] = useState(order.payment_status);
  const [saving, setSaving] = useState(false);

  async function update(field: "status" | "payment_status", value: string) {
    setSaving(true);
    const updateObj: Record<string, string> = { [field]: value };
    // Points are awarded by DB trigger when payment flips to paid.
    await supabase.from("orders").update(updateObj).eq("id", order.id);
    if (field === "status") setStatus(value as typeof status);
    else setPayment(value as typeof payment);
    setSaving(false);
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold">Order {order.order_number}</h1>

      <div className="card mt-5">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-muted">Customer</p>
            <p className="font-medium">{order.customer_name}</p>
          </div>
          <div>
            <p className="text-muted">WhatsApp</p>
            <a
              href={buildWhatsAppLink(order.customer_phone, `Hi ${order.customer_name}! About your order ${order.order_number}: `)}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary hover:underline"
            >
              {order.customer_phone} 💬
            </a>
          </div>
          <div>
            <p className="text-muted">Type</p>
            <p className="font-medium capitalize">{order.order_type}</p>
          </div>
          <div>
            <p className="text-muted">Date & time</p>
            <p className="font-medium">
              {order.pickup_date ?? "—"} {order.pickup_time ?? ""}
            </p>
          </div>
        </div>
        {order.notes && (
          <p className="mt-3 rounded-xl bg-primary-soft p-3 text-sm">
            📝 {order.notes}
          </p>
        )}
      </div>

      <div className="card mt-4">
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
        {order.points_earned > 0 && (
          <p className="mt-2 text-xs text-muted">
            🎁 Customer earned {order.points_earned} points
          </p>
        )}
      </div>

      <div className="card mt-4 space-y-4">
        <div>
          <label className="label">Order status</label>
          <select
            className="input"
            value={status}
            disabled={saving}
            onChange={(e) => update("status", e.target.value)}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.charAt(0).toUpperCase() + s.slice(1).replace("_", " ")}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Payment status</label>
          <select
            className="input"
            value={payment}
            disabled={saving}
            onChange={(e) => update("payment_status", e.target.value)}
          >
            <option value="unpaid">Unpaid</option>
            <option value="paid">Paid</option>
          </select>
          <p className="mt-1 text-xs text-muted">
            Marking as paid awards loyalty points to registered customers.
          </p>
        </div>
      </div>
    </div>
  );
}
