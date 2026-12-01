"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Business, CartItem } from "@/lib/types";
import { formatRM } from "@/lib/utils";

export function CartDrawer({
  business,
  cart,
  cartKey,
  setCart,
  onClose,
}: {
  business: Business;
  cart: CartItem[];
  cartKey: string;
  setCart: (c: CartItem[]) => void;
  onClose: () => void;
}) {
  const router = useRouter();
  const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);

  const updateQty = (productId: string, delta: number) => {
    const next = cart
      .map((i) =>
        i.productId === productId ? { ...i, quantity: i.quantity + delta } : i,
      )
      .filter((i) => i.quantity > 0);
    setCart(next);
    if (next.length === 0) onClose();
  };

  function goCheckout() {
    // Persist cart so checkout page can read it
    sessionStorage.setItem(cartKey, JSON.stringify(cart));
    router.push(`/s/${business.slug}/checkout`);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative z-10 max-h-[85vh] w-full max-w-md overflow-y-auto rounded-t-3xl border-t-2 border-ink bg-surface p-5 sm:rounded-3xl sm:border-2 sm:shadow-[4px_4px_0px_#18181b]">
        <div className="flex items-center justify-between">
          <h2 className="font-serif-display text-xl font-bold">Your order</h2>
          <button onClick={onClose} className="btn-outline px-3 py-1.5 text-xs">
            Close
          </button>
        </div>
        <div className="mt-4 space-y-3">
          {cart.map((i) => (
            <div key={i.productId} className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{i.name}</p>
                <p className="font-tabular text-xs text-muted">
                  {formatRM(i.price)} / {i.unit}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => updateQty(i.productId, -1)} className="btn-outline h-11 w-11 p-0 text-lg">−</button>
                <span className="font-tabular w-6 text-center text-sm font-bold">{i.quantity}</span>
                <button onClick={() => updateQty(i.productId, 1)} className="btn-outline h-11 w-11 p-0 text-lg">+</button>
              </div>
              <span className="font-tabular w-16 text-right text-sm font-bold">
                {formatRM(i.price * i.quantity)}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-5 flex items-center justify-between border-t-2 border-dashed border-ink pt-4">
          <span className="font-bold">Total</span>
          <span className="font-tabular text-2xl font-extrabold text-primary">{formatRM(total)}</span>
        </div>
        <button onClick={goCheckout} className="btn-primary mt-4 w-full py-4 text-base">
          Checkout →
        </button>
      </div>
    </div>
  );
}
