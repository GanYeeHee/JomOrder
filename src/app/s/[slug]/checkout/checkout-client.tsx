"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingCart,
  ArrowLeft,
  ArrowRight,
  Gift,
  CheckCircle,
} from "@phosphor-icons/react";
import type { Business, CartItem } from "@/lib/types";
import { formatRM } from "@/lib/utils";
import { PageHeader } from "@/components/page-header";
import { sounds } from "@/utils/audio";

const CUSTOMER_STORAGE_KEY = "jomorder_customer_info";

export function CheckoutClient({
  business,
  prefills,
  isLoggedIn = false,
  pointsBalance = 0,
}: {
  business: Business;
  prefills: { fullName: string; whatsapp: string };
  isLoggedIn?: boolean;
  pointsBalance?: number;
}) {
  const router = useRouter();
  const cartKey = `jomorder_cart_${business.slug}`;
  const [cart] = useState<CartItem[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      return JSON.parse(sessionStorage.getItem(cartKey) ?? "[]");
    } catch {
      return [];
    }
  });
  const [form, setForm] = useState({
    name: prefills.fullName,
    phone: prefills.whatsapp,
    orderType: "pickup" as "pickup" | "delivery",
    address: "",
    pickupDate: "",
    pickupTime: "",
    notes: "",
  });
  const [useRedeem, setUseRedeem] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Auto-remember customer info for returning guests
  useEffect(() => {
    try {
      const raw = localStorage.getItem(CUSTOMER_STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as {
        name?: string;
        phone?: string;
        orderType?: "pickup" | "delivery";
        address?: string;
      };
      setForm((prev) => ({
        ...prev,
        name: prev.name || saved.name || "",
        phone: prev.phone || saved.phone || "",
        orderType: saved.orderType || prev.orderType,
        address: prev.address || saved.address || "",
      }));
    } catch {
      // ignore
    }
  }, []);

  const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const redeemRate = Number(business.redeem_points_per_rm ?? 20);
  const minRedeem = Number(business.min_redeem_points ?? 20);
  const maxPointsForSubtotal =
    redeemRate > 0 ? Math.floor(subtotal * redeemRate) : 0;
  const redeemablePoints = Math.min(pointsBalance, maxPointsForSubtotal);
  const canRedeem =
    isLoggedIn &&
    redeemRate > 0 &&
    redeemablePoints >= minRedeem &&
    redeemablePoints > 0;
  const discount =
    useRedeem && canRedeem
      ? Number((redeemablePoints / redeemRate).toFixed(2))
      : 0;
  const total = Math.max(0, Number((subtotal - discount).toFixed(2)));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    sounds.playTap();
    setLoading(true);
    setError(null);

    try {
      localStorage.setItem(
        CUSTOMER_STORAGE_KEY,
        JSON.stringify({
          name: form.name,
          phone: form.phone,
          orderType: form.orderType,
          address: form.address,
        }),
      );
    } catch {
      // ignore
    }

    const combinedNotes =
      form.orderType === "delivery"
        ? `Address: ${form.address.trim()}${form.notes.trim() ? ` | Notes: ${form.notes.trim()}` : ""}`
        : form.notes.trim() || null;

    const res = await fetch(`/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug: business.slug,
        items: cart.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
          selectedOptionIds:
            i.selectedOptions?.map((o) => o.choiceId) ?? [],
        })),
        customerName: form.name,
        customerPhone: form.phone,
        orderType: form.orderType,
        pickupDate: form.pickupDate || null,
        pickupTime: form.pickupTime || null,
        notes: combinedNotes,
        redeemPoints: useRedeem && canRedeem ? redeemablePoints : 0,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      sounds.playWarning();
      setError(data.error ?? "Failed to place order");
      setLoading(false);
      return;
    }
    sounds.playCheckoutSuccess();
    sessionStorage.removeItem(cartKey);
    router.push(`/s/${business.slug}/order/${data.orderId}`);
  }

  const set =
    (k: keyof typeof form) =>
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  if (cart.length === 0) {
    return (
      <main className="flex flex-1 items-center justify-center px-6">
        <div className="neo-card max-w-sm p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-tint text-primary">
            <ShoppingCart size={24} weight="bold" />
          </span>
          <p className="mt-3 text-sm font-semibold text-muted">
            Your cart is empty.
          </p>
          <button
            type="button"
            onClick={() => router.push(`/s/${business.slug}`)}
            className="btn-primary mt-5"
          >
            Back to menu
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 px-4 py-8">
      <div className="mx-auto max-w-xl space-y-5">
        <PageHeader
          chip="Checkout"
          title="Complete Your Order"
          subtitle={business.name}
          icon={<ShoppingCart size={18} weight="bold" />}
          actions={
            <button
              type="button"
              onClick={() => router.push(`/s/${business.slug}`)}
              className="btn-outline text-xs"
            >
              <ArrowLeft size={14} weight="bold" />
              Menu
            </button>
          }
        />

        {/* Order summary receipt */}
        <div className="neo-card overflow-hidden p-0">
          <div className="border-b-2 border-dashed border-line dark:border-[#242A3D] px-6 py-3.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
              Order Summary
            </span>
          </div>
          <div className="divide-y divide-line dark:divide-[#1E2333] px-6">
            {cart.map((i) => (
              <div
                key={i.cartKey ?? i.productId}
                className="flex items-center justify-between py-3 text-sm"
              >
                <div className="min-w-0 pr-3">
                  <span className="font-medium text-ink">
                    {i.name}{" "}
                    <span className="font-tabular text-muted">
                      × {i.quantity}
                    </span>
                  </span>
                  {i.selectedOptions && i.selectedOptions.length > 0 && (
                    <p className="text-[11px] text-primary">
                      {i.selectedOptions.map((o) => o.choiceName).join(" · ")}
                    </p>
                  )}
                </div>
                <span className="font-tabular font-bold text-ink">
                  {formatRM(i.price * i.quantity)}
                </span>
              </div>
            ))}
          </div>

          {discount > 0 && (
            <div className="flex items-center justify-between border-t border-line dark:border-[#1E2333] px-6 py-2.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
              <span>Points Redeemed ({redeemablePoints} pts)</span>
              <span className="font-tabular">-{formatRM(discount)}</span>
            </div>
          )}

          <div className="flex items-center justify-between border-t-2 border-dashed border-line dark:border-[#242A3D] bg-surface-soft/50 dark:bg-[#161A26] px-6 py-4">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">
              Total
            </span>
            <span className="font-tabular text-xl font-extrabold text-primary">
              {formatRM(total)}
            </span>
          </div>
        </div>

        {/* Loyalty Points / 1-Tap Redeem */}
        {redeemRate > 0 &&
          (isLoggedIn ? (
            <div className="card-warm flex items-center justify-between gap-3 p-4">
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-tint text-primary">
                  <Gift size={18} weight="bold" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-ink">
                    Member Points:{" "}
                    <span className="font-tabular text-primary">
                      {pointsBalance} pts
                    </span>
                  </p>
                  <p className="text-[11px] text-muted">
                    {canRedeem
                      ? `Redeem ${redeemablePoints} pts for ${formatRM(redeemablePoints / redeemRate)} off`
                      : `Min ${minRedeem} pts required to redeem (${redeemRate} pts = RM1)`}
                  </p>
                </div>
              </div>
              {canRedeem && (
                <button
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    setUseRedeem((v) => !v);
                  }}
                  className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
                    useRedeem
                      ? "bg-emerald-600 text-white"
                      : "btn-outline min-h-[36px]"
                  }`}
                >
                  {useRedeem ? (
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle size={14} weight="bold" />
                      Applied
                    </span>
                  ) : (
                    "Redeem"
                  )}
                </button>
              )}
            </div>
          ) : (
            <div className="card-soft flex items-center justify-between gap-3 p-4">
              <p className="text-xs text-muted">
                <strong className="text-ink">Member Perk:</strong> Sign in to
                earn &amp; redeem loyalty points on this order.
              </p>
              <Link
                href={`/login?next=/s/${business.slug}/checkout`}
                className="btn-outline min-h-[34px] shrink-0 px-3 py-1 text-xs"
              >
                Sign in
              </Link>
            </div>
          ))}

        <form onSubmit={handleSubmit} className="neo-card space-y-4 p-6">
          <div>
            <label className="label">Your name</label>
            <input
              required
              className="input"
              value={form.name}
              onChange={set("name")}
              placeholder="Siti"
            />
          </div>
          <div>
            <label className="label">WhatsApp number *</label>
            <input
              required
              type="tel"
              className="input font-tabular"
              value={form.phone}
              onChange={set("phone")}
              placeholder="012-345 6789"
            />
            <p className="mt-1 text-xs text-muted">
              Saved on this device so you don&apos;t have to re-type next time.
            </p>
          </div>
          <div>
            <label className="label">Order type</label>
            <select
              className="input"
              value={form.orderType}
              onChange={set("orderType")}
            >
              <option value="pickup">Pickup</option>
              <option value="delivery">Delivery</option>
            </select>
          </div>
          {form.orderType === "delivery" && (
            <div>
              <label className="label">Delivery address *</label>
              <textarea
                required
                className="input min-h-20"
                value={form.address}
                onChange={set("address")}
                placeholder="No. 12, Jalan Harmoni 3, Taman Harmoni, 43000 Kajang, Selangor"
              />
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Date</label>
              <input
                required
                type="date"
                className="input font-tabular"
                value={form.pickupDate}
                onChange={set("pickupDate")}
              />
            </div>
            <div>
              <label className="label">Time</label>
              <input
                required
                type="time"
                className="input font-tabular"
                value={form.pickupTime}
                onChange={set("pickupTime")}
              />
            </div>
          </div>
          <div>
            <label className="label">Notes (optional)</label>
            <textarea
              className="input min-h-16"
              value={form.notes}
              onChange={set("notes")}
              placeholder="Less sweet, extra pandan..."
            />
          </div>
          <p className="text-xs text-muted">
            Payment is arranged directly with the seller (cash / transfer).
            After placing the order, you can send the summary to the
            seller&apos;s WhatsApp with one tap.
          </p>
          {error && (
            <p className="text-sm font-semibold text-red-600 dark:text-red-400">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-3.5 text-sm"
          >
            {loading ? "Placing order..." : `Place order · ${formatRM(total)}`}
            {!loading && <ArrowRight size={16} weight="bold" />}
          </button>
        </form>
      </div>
    </main>
  );
}
