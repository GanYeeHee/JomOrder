"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle,
  WhatsappLogo,
  ArrowLeft,
  QrCode,
  Copy,
  Check,
} from "@phosphor-icons/react";
import type { Business, Order, OrderItem } from "@/lib/types";
import { formatRM, buildWhatsAppLink, buildOrderSummary } from "@/lib/utils";
import { sounds } from "@/utils/audio";

type OrderWithItems = Order & { order_items: OrderItem[] };

export function OrderConfirmation({
  order,
  business,
}: {
  order: OrderWithItems;
  business: Business;
}) {
  const [copiedAcc, setCopiedAcc] = useState(false);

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
  const hasPaymentInfo = Boolean(business.qr_url || business.bank_account_no);

  const copyAccount = async () => {
    if (!business.bank_account_no) return;
    sounds.playTap();
    await navigator.clipboard.writeText(business.bank_account_no);
    setCopiedAcc(true);
    setTimeout(() => setCopiedAcc(false), 2000);
  };

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-5">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border-[1.5px] border-line-dark dark:border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 shadow-[2.5px_2.5px_0px_#18181b] dark:shadow-none">
            <CheckCircle size={32} weight="fill" />
          </div>
          <h1 className="font-serif-display mt-5 text-3xl font-bold text-ink">
            Order placed!
          </h1>
          <p className="font-tabular mt-2 text-sm text-muted">
            Order{" "}
            <span className="font-bold text-ink">{order.order_number}</span> at{" "}
            {business.name}
          </p>
        </div>

        {/* Receipt Summary */}
        <div className="neo-card overflow-hidden p-0">
          <div className="border-b-2 border-dashed border-line dark:border-[#242A3D] px-5 py-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
              Receipt Summary
            </span>
          </div>
          <div className="divide-y divide-line dark:divide-[#1E2333] px-5">
            {order.order_items.map((i) => (
              <div
                key={i.id}
                className="flex justify-between py-2.5 text-sm text-ink"
              >
                <span>
                  {i.product_name}{" "}
                  <span className="font-tabular text-muted">
                    × {i.quantity}
                  </span>
                </span>
                <span className="font-tabular font-bold">
                  {formatRM(i.line_total)}
                </span>
              </div>
            ))}
          </div>
          {Number(order.discount_amount ?? 0) > 0 && (
            <div className="flex items-center justify-between border-t border-line dark:border-[#1E2333] px-5 py-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
              <span>Points Redeemed ({order.points_redeemed} pts)</span>
              <span className="font-tabular">
                -{formatRM(Number(order.discount_amount))}
              </span>
            </div>
          )}
          <div className="flex items-center justify-between border-t-2 border-dashed border-line dark:border-[#242A3D] bg-surface-soft/50 dark:bg-[#161A26] px-5 py-3.5">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">
              Total
            </span>
            <span className="font-tabular text-xl font-extrabold text-primary">
              {formatRM(order.total_amount)}
            </span>
          </div>
          <div className="space-y-1 border-t border-line dark:border-[#1E2333] px-5 py-3.5 text-xs text-muted">
            <p>
              {order.order_type === "pickup" ? "Pickup" : "Delivery"}:{" "}
              <span className="font-tabular font-semibold text-ink">
                {order.pickup_date}
              </span>{" "}
              <span className="font-tabular">{order.pickup_time}</span>
            </p>
            <p>
              Name:{" "}
              <span className="font-semibold text-ink">
                {order.customer_name}
              </span>
            </p>
            <p className="font-tabular">WhatsApp: {order.customer_phone}</p>
            {order.notes && <p>Notes: {order.notes}</p>}
          </div>
        </div>

        {/* DuitNow QR / Bank Transfer Card */}
        {hasPaymentInfo && (
          <div className="card-warm space-y-3 p-5 text-center">
            <div className="flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
              <QrCode size={16} weight="bold" />
              <span>Scan &amp; Pay ({formatRM(order.total_amount)})</span>
            </div>
            {business.qr_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={business.qr_url}
                alt="DuitNow QR Code"
                className="mx-auto h-52 w-52 rounded-2xl border-[1.5px] border-line-dark dark:border-[#283046] bg-white object-contain p-2 shadow-[2.5px_2.5px_0px_#1a1a1a] dark:shadow-none"
              />
            )}
            {business.bank_account_no && (
              <div className="card-soft flex items-center justify-between gap-2 p-3 text-left">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
                    {business.bank_name || "Bank Transfer"}
                  </p>
                  <p className="font-tabular text-sm font-extrabold text-ink">
                    {business.bank_account_no}
                  </p>
                  {business.bank_account_name && (
                    <p className="truncate text-xs text-muted">
                      {business.bank_account_name}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={copyAccount}
                  className="btn-outline min-h-[34px] shrink-0 px-3 py-1 text-xs"
                >
                  {copiedAcc ? (
                    <>
                      <Check
                        size={13}
                        weight="bold"
                        className="text-emerald-500"
                      />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy size={13} weight="bold" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            )}
            <p className="text-[11px] text-muted">
              After paying, tap below to send your order &amp; payment receipt
              to WhatsApp.
            </p>
          </div>
        )}

        <div>
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => sounds.playTap()}
            className="btn-whatsapp w-full py-3.5 text-sm"
          >
            <WhatsappLogo size={18} weight="fill" />
            Send order to seller via WhatsApp
          </a>
          <p className="mt-2.5 text-center text-xs text-muted">
            Tap to open WhatsApp with your order summary pre-filled.
          </p>
        </div>

        <div className="pt-1 text-center">
          <Link
            href={`/s/${business.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
          >
            <ArrowLeft size={14} weight="bold" />
            Back to {business.name}
          </Link>
        </div>
      </div>
    </main>
  );
}
