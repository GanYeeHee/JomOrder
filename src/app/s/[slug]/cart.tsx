"use client";

import { useRouter } from "next/navigation";
import { Minus, Plus, X, ArrowRight } from "@phosphor-icons/react";
import type { Business, CartItem } from "@/lib/types";
import { formatRM } from "@/lib/utils";
import { sounds } from "@/utils/audio";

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

  const updateQty = (itemCartKey: string, delta: number) => {
    sounds.playTap();
    const next = cart
      .map((i) =>
        i.cartKey === itemCartKey ? { ...i, quantity: i.quantity + delta } : i,
      )
      .filter((i) => i.quantity > 0);
    setCart(next);
    if (next.length === 0) onClose();
  };

  function goCheckout() {
    sounds.playTap();
    sessionStorage.setItem(cartKey, JSON.stringify(cart));
    router.push(`/s/${business.slug}/checkout`);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div
        className="absolute inset-0 bg-black/55 backdrop-blur-xs"
        onClick={onClose}
      />
      <div className="relative z-10 max-h-[85vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-[#1E1D1B] p-6 text-[#F8F5F0] shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <h2 className="font-serif-display text-2xl font-medium text-white">
            Your order
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-stone-300 hover:bg-white/20 hover:text-white cursor-pointer"
          >
            <X size={16} weight="bold" />
          </button>
        </div>

        <div className="mt-4 divide-y divide-white/10">
          {cart.map((i) => (
            <div key={i.cartKey} className="flex items-center gap-3 py-3.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white">
                  {i.name}
                </p>
                {i.selectedOptions && i.selectedOptions.length > 0 && (
                  <p className="mt-0.5 truncate text-[11px] text-[#FB923C]">
                    {i.selectedOptions.map((o) => o.choiceName).join(" · ")}
                  </p>
                )}
                <p className="font-tabular mt-0.5 text-xs text-stone-400">
                  {formatRM(i.price)} / {i.unit}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => updateQty(i.cartKey, -1)}
                  aria-label="Decrease quantity"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#1E1D1B] cursor-pointer"
                >
                  <Minus size={13} weight="bold" />
                </button>
                <span className="font-tabular w-5 text-center text-sm font-bold text-white">
                  {i.quantity}
                </span>
                <button
                  type="button"
                  onClick={() => updateQty(i.cartKey, 1)}
                  aria-label="Increase quantity"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FB923C] text-white cursor-pointer"
                >
                  <Plus size={13} weight="bold" />
                </button>
              </div>
              <span className="font-tabular w-18 text-right text-sm font-bold text-white">
                {formatRM(i.price * i.quantity)}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-white/15 pt-4">
          <span className="text-xs font-bold uppercase tracking-wider text-stone-400">
            Total
          </span>
          <span className="font-tabular text-2xl font-bold text-[#FB923C]">
            {formatRM(total)}
          </span>
        </div>

        <button
          type="button"
          onClick={goCheckout}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#FB923C] py-3.5 text-sm font-semibold text-white shadow-[0_6px_20px_rgba(249,115,22,0.35)] hover:bg-[#F97316] transition-colors cursor-pointer"
        >
          Proceed to Checkout
          <ArrowRight size={16} weight="bold" />
        </button>
      </div>
    </div>
  );
}
