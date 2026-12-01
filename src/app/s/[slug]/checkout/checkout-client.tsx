"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Business } from "@/lib/types";
import { formatRM } from "@/lib/utils";

type CartItem = {
  productId: string;
  name: string;
  price: number;
  unit: string;
  quantity: number;
};

export function CheckoutClient({
  business,
  prefills,
}: {
  business: Business;
  prefills: { fullName: string; whatsapp: string };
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
    pickupDate: "",
    pickupTime: "",
    notes: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch(`/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug: business.slug,
        items: cart.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        customerName: form.name,
        customerPhone: form.phone,
        orderType: form.orderType,
        pickupDate: form.pickupDate || null,
        pickupTime: form.pickupTime || null,
        notes: form.notes || null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Failed to place order");
      setLoading(false);
      return;
    }
    sessionStorage.removeItem(cartKey);
    router.push(`/s/${business.slug}/order/${data.orderId}`);
  }

  const set =
    (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  if (cart.length === 0) {
    return (
      <main className="flex flex-1 items-center justify-center px-6">
        <div className="card max-w-sm text-center">
          <p className="text-3xl">🛒</p>
          <p className="mt-2 text-sm text-muted">Your cart is empty.</p>
          <button onClick={() => router.push(`/s/${business.slug}`)} className="btn-primary mt-4">
            Back to menu
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 px-4 py-8">
      <div className="mx-auto max-w-lg">
        <h1 className="text-2xl font-bold">Checkout</h1>
        <p className="mt-1 text-sm text-muted">{business.name}</p>

        {/* Order summary */}
        <div className="card mt-5">
          {cart.map((i) => (
            <div key={i.productId} className="flex justify-between py-1 text-sm">
              <span>
                {i.name} × {i.quantity}
              </span>
              <span className="font-medium">{formatRM(i.price * i.quantity)}</span>
            </div>
          ))}
          <div className="mt-2 flex justify-between border-t border-line pt-2 font-bold">
            <span>Total</span>
            <span className="text-primary">{formatRM(total)}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="card mt-4 space-y-4">
          <div>
            <label className="label">Your name</label>
            <input required className="input" value={form.name} onChange={set("name")} placeholder="Siti" />
          </div>
          <div>
            <label className="label">WhatsApp number *</label>
            <input required type="tel" className="input" value={form.phone} onChange={set("phone")} placeholder="012-345 6789" />
            <p className="mt-1 text-xs text-muted">
              So the seller can reach you about your order.
            </p>
          </div>
          <div>
            <label className="label">Order type</label>
            <select className="input" value={form.orderType} onChange={set("orderType")}>
              <option value="pickup">Pickup</option>
              <option value="delivery">Delivery</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Date</label>
              <input required type="date" className="input" value={form.pickupDate} onChange={set("pickupDate")} />
            </div>
            <div>
              <label className="label">Time</label>
              <input required type="time" className="input" value={form.pickupTime} onChange={set("pickupTime")} />
            </div>
          </div>
          <div>
            <label className="label">Notes (optional)</label>
            <textarea className="input min-h-16" value={form.notes} onChange={set("notes")} placeholder="Less sweet, extra pandan..." />
          </div>
          <p className="text-xs text-muted">
            Payment is arranged directly with the seller (cash / transfer). After
            placing the order, you&apos;ll be able to send the summary to the
            seller&apos;s WhatsApp with one tap.
          </p>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button type="submit" disabled={loading} className="btn-primary w-full py-3">
            {loading ? "Placing order..." : "Place order"}
          </button>
        </form>
      </div>
    </main>
  );
}
