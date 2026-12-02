"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Receipt,
  WhatsappLogo,
  Gift,
  Note,
  CheckCircle,
  ArrowSquareOut,
} from "@phosphor-icons/react";
import { createClient } from "@/lib/supabase/client";
import type { Order, OrderItem } from "@/lib/types";
import { formatRM, buildWhatsAppLink } from "@/lib/utils";
import { PageHeader } from "@/components/page-header";
import { sounds } from "@/utils/audio";

type OrderWithItems = Order & { order_items: OrderItem[] };

// Main flow: 3 statuses. Cancelled is rendered separately as a destructive action.
const MAIN_STATUSES = [
  {
    value: "pending",
    label: "Pending",
    activeClass:
      "border-[1.5px] border-amber-400 bg-amber-100 text-amber-800 shadow-none dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
  },
  {
    value: "ready",
    label: "Ready",
    activeClass:
      "border-[1.5px] border-emerald-400 bg-emerald-100 text-emerald-800 shadow-none dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  },
  {
    value: "completed",
    label: "Completed",
    activeClass:
      "border-[1.5px] border-sky-400 bg-sky-100 text-sky-800 shadow-none dark:border-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
  },
] as const;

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

  // Keep local state in sync when the parent refetches fresh order data
  useEffect(() => {
    setStatus(order.status);
    setPayment(order.payment_status);
  }, [order.status, order.payment_status]);

  async function update(field: "status" | "payment_status", value: string) {
    sounds.playTap();
    setSaving(true);
    const updateObj: Record<string, string> = { [field]: value };
    const { error } = await supabase
      .from("orders")
      .update(updateObj)
      .eq("id", order.id);
    if (error) {
      // RLS or network failure — surface it instead of silently doing nothing
      alert("Update failed: " + error.message);
      setSaving(false);
      return;
    }
    if (field === "status") setStatus(value as typeof status);
    else setPayment(value as typeof payment);
    onUpdated?.(order.id, field, value);
    setSaving(false);
    sounds.playCheckoutSuccess();
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5">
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

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Unified Receipt Card */}
        <div className="neo-card overflow-hidden p-0 lg:col-span-7">
          <div className="grid gap-4 border-b border-dashed border-line dark:border-[#242A3D] p-6 sm:grid-cols-2">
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
            {order.notes && (
              <div className="sm:col-span-2 flex items-start gap-2.5 rounded-xl border border-line dark:border-[#283046] bg-violet-tint/70 dark:bg-[#251E3E] p-3 text-xs text-ink">
                <Note
                  size={15}
                  weight="bold"
                  className="mt-0.5 shrink-0 text-primary"
                />
                <span>{order.notes}</span>
              </div>
            )}
          </div>

          <div className="divide-y divide-line dark:divide-[#1E2333] px-6">
            {order.order_items.map((i) => (
              <div
                key={i.id}
                className="flex items-center justify-between py-3.5 text-sm"
              >
                <span className="font-medium text-ink">
                  {i.product_name}{" "}
                  <span className="font-tabular text-muted">
                    × {i.quantity}
                  </span>
                </span>
                <span className="font-tabular font-bold text-ink">
                  {formatRM(i.line_total)}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between border-t-2 border-dashed border-line dark:border-[#242A3D] bg-surface-soft/50 dark:bg-[#161A26] px-6 py-4">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">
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

        {/* Right: 1-Tap Order & Payment Controls */}
        <div className="space-y-4 lg:col-span-5">
          <div className="card-soft space-y-3 p-5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
              Order Status
            </p>
            <div className="flex flex-wrap gap-2">
              {MAIN_STATUSES.map((s) => {
                const active = status === s.value;
                return (
                  <button
                    key={s.value}
                    type="button"
                    disabled={saving}
                    onClick={() => update("status", s.value)}
                    className={`rounded-full px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? s.activeClass
                        : "border border-line dark:border-[#283046] bg-surface dark:bg-[#161A26] text-muted hover:text-ink"
                    }`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>

            {/* Destructive: cancel requires double confirm */}
            <div className="border-t border-dashed border-line pt-3 dark:border-[#242A3D]">
              {status === "cancelled" ? (
                <div className="flex items-center justify-between gap-2 rounded-xl border-[1.5px] border-red-600 bg-red-600 px-3.5 py-2">
                  <span className="text-xs font-bold text-white">
                    This order is cancelled
                  </span>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => update("status", "pending")}
                    className="rounded-full bg-white px-3 py-1 text-[11px] font-bold text-red-600 hover:opacity-90 cursor-pointer"
                  >
                    Undo
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    sounds.playWarning();
                    if (
                      confirm(
                        `Cancel order ${order.order_number}?\n\nIt will be removed from the Prep Sheet and marked as cancelled. This needs your confirmation.`,
                      )
                    ) {
                      update("status", "cancelled");
                    }
                  }}
                  className="w-full rounded-xl border-[1.5px] border-dashed border-red-400 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-600 hover:bg-red-100 dark:border-red-800 dark:bg-red-950/40 dark:text-red-400 cursor-pointer"
                >
                  Cancel this order…
                </button>
              )}
            </div>
          </div>

          <div className="card-soft space-y-3 p-5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
              Payment
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {(
                [
                  ["unpaid", "Unpaid"],
                  ["paid", "Paid"],
                ] as const
              ).map(([val, label]) => {
                const active = payment === val;
                return (
                  <button
                    key={val}
                    type="button"
                    disabled={saving}
                    onClick={() => update("payment_status", val)}
                    className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? val === "paid"
                          ? "border-[1.5px] border-emerald-600 bg-emerald-600 text-white"
                          : "border-[1.5px] border-amber-500 bg-amber-500 text-white"
                        : "border border-line dark:border-[#283046] bg-surface dark:bg-[#161A26] text-muted hover:text-ink"
                    }`}
                  >
                    {active && <CheckCircle size={14} weight="bold" />}
                    {label}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-muted">
              Loyalty points are awarded automatically once the order is marked
              both <strong className="text-ink">Paid</strong> and{" "}
              <strong className="text-ink">Completed</strong>.
            </p>
          </div>

          {/* Payment Receipt Preview */}
          <div className="card-soft space-y-3 p-5">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
                Payment Receipt
              </p>
              {order.payment_receipt_url && (
                <a
                  href={order.payment_receipt_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-primary hover:underline"
                >
                  Full size
                  <ArrowSquareOut size={12} weight="bold" />
                </a>
              )}
            </div>
            {order.payment_receipt_url ? (
              <a
                href={order.payment_receipt_url}
                target="_blank"
                rel="noopener noreferrer"
                className="block overflow-hidden rounded-xl border border-line dark:border-[#283046]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={order.payment_receipt_url}
                  alt="Customer payment receipt"
                  className="max-h-64 w-full bg-white object-contain"
                />
              </a>
            ) : (
              <p className="text-xs text-muted">
                No payment receipt uploaded yet.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
