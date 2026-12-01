"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Receipt,
  WhatsappLogo,
  Gift,
  Note,
  CheckCircle,
} from "@phosphor-icons/react";
import { createClient } from "@/lib/supabase/client";
import type { Order, OrderItem } from "@/lib/types";
import { formatRM, buildWhatsAppLink } from "@/lib/utils";
import { PageHeader } from "@/components/page-header";
import { sounds } from "@/utils/audio";

type OrderWithItems = Order & { order_items: OrderItem[] };

const STATUSES = [
  "pending",
  "confirmed",
  "preparing",
  "ready",
  "completed",
  "cancelled",
];

export function OrderDetail({
  order,
  onBack,
  onUpdated,
}: {
  order: OrderWithItems;
  onBack?: () => void;
  onUpdated?: (
    orderId: string,
    field: "status" | "payment_status",
    value: string,
  ) => void;
}) {
  const router = useRouter();
  const supabase = createClient();
  const [status, setStatus] = useState(order.status);
  const [payment, setPayment] = useState(order.payment_status);
  const [saving, setSaving] = useState(false);

  async function update(field: "status" | "payment_status", value: string) {
    sounds.playTap();
    setSaving(true);
    const updateObj: Record<string, string> = { [field]: value };
    await supabase.from("orders").update(updateObj).eq("id", order.id);
    if (field === "status") setStatus(value as typeof status);
    else setPayment(value as typeof payment);
    onUpdated?.(order.id, field, value);
    setSaving(false);
    sounds.playCheckoutSuccess();
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader
        chip="Order Receipt"
        title={`Order ${order.order_number}`}
        subtitle={`${order.customer_name} · ${order.order_type}`}
        icon={<Receipt size={18} weight="bold" />}
        actions={
          onBack ? (
            <button
              type="button"
              onClick={() => {
                sounds.playTap();
                onBack();
              }}
              className="btn-outline text-xs"
            >
              <ArrowLeft size={15} weight="bold" />
              All orders
            </button>
          ) : (
            <Link href="/dashboard/orders" className="btn-outline text-xs">
              <ArrowLeft size={15} weight="bold" />
              All orders
            </Link>
          )
        }
      />

      {/* Customer & Fulfilment Details */}
      <div className="neo-card p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
              Customer
            </p>
            <p className="mt-1 text-sm font-bold text-ink">
              {order.customer_name}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
              WhatsApp
            </p>
            <a
              href={buildWhatsAppLink(
                order.customer_phone,
                `Hi ${order.customer_name}! About your order ${order.order_number}: `,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="font-tabular mt-1 inline-flex items-center gap-1.5 text-sm font-bold text-whatsapp hover:underline"
            >
              <WhatsappLogo size={16} weight="fill" />
              {order.customer_phone}
            </a>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
              Fulfilment
            </p>
            <p className="mt-1 text-sm font-bold capitalize text-ink">
              {order.order_type}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
              Date &amp; Time
            </p>
            <p className="font-tabular mt-1 text-sm font-bold text-ink">
              {order.pickup_date ?? "—"} {order.pickup_time ?? ""}
            </p>
          </div>
        </div>

        {order.notes && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-line dark:border-[#283046] bg-violet-tint/70 dark:bg-[#251E3E] p-3.5 text-sm text-ink">
            <Note size={16} weight="bold" className="mt-0.5 shrink-0 text-primary" />
            <span>{order.notes}</span>
          </div>
        )}
      </div>

      {/* Receipt Items Breakdown */}
      <div className="neo-card overflow-hidden p-0">
        <div className="border-b-2 border-dashed border-line dark:border-[#242A3D] px-6 py-3.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
            Items Summary
          </span>
        </div>
        <div className="divide-y divide-line dark:divide-[#1E2333] px-6">
          {order.order_items.map((i) => (
            <div
              key={i.id}
              className="flex items-center justify-between py-3.5 text-sm"
            >
              <span className="font-medium text-ink">
                {i.product_name}{" "}
                <span className="font-tabular text-muted">× {i.quantity}</span>
              </span>
              <span className="font-tabular font-bold text-ink">
                {formatRM(i.line_total)}
              </span>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between border-t-2 border-dashed border-line dark:border-[#242A3D] bg-surface-soft/50 dark:bg-[#161A26] px-6 py-4">
          <span className="text-sm font-bold uppercase tracking-wider text-muted">
            Total
          </span>
          <span className="font-tabular text-xl font-extrabold text-primary">
            {formatRM(order.total_amount)}
          </span>
        </div>
        {order.points_earned > 0 && (
          <div className="flex items-center gap-2 border-t border-line dark:border-[#1E2333] px-6 py-3 text-xs font-semibold text-primary">
            <Gift size={15} weight="bold" />
            <span className="font-tabular">
              Customer earned {order.points_earned} loyalty points
            </span>
          </div>
        )}
      </div>

      {/* Status Controls */}
      <div className="neo-card grid gap-4 p-6 sm:grid-cols-2">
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
          <p className="mt-1.5 flex items-center gap-1 text-xs text-muted">
            <CheckCircle size={13} weight="bold" className="text-emerald-500" />
            Marking as paid awards loyalty points automatically.
          </p>
        </div>
      </div>
    </div>
  );
}
