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
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-xs"
        onClick={onClose}
      />
      <div className="relative z-10 max-h-[85vh] w-full max-w-md overflow-y-auto rounded-t-3xl border-t-2 border-line-dark dark:border-[#242A3D] bg-surface dark:bg-[#131622] p-6 sm:rounded-3xl sm:border-[1.5px] sm:shadow-[4px_4px_0px_#18181b] dark:sm:shadow-2xl">
        <div className="flex items-center justify-between border-b border-line dark:border-[#242A3D] pb-4">
          <h2 className="font-serif-display text-xl font-bold text-ink">
            Your order
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-line dark:border-[#283046] text-muted hover:text-ink cursor-pointer"
          >
            <X size={16} weight="bold" />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {cart.map((i) => (
            <div key={i.cartKey} className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-ink">{i.name}</p>
                {i.selectedOptions && i.selectedOptions.length > 0 && (
                  <p className="mt-0.5 truncate text-[11px] text-primary">
                    {i.selectedOptions.map((o) => o.choiceName).join(" · ")}
                  </p>
                )}
                <p className="font-tabular text-xs text-muted">
                  {formatRM(i.price)} / {i.unit}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => updateQty(i.cartKey, -1)}
                  aria-label="Decrease quantity"
                  className="btn-outline h-10 w-10 min-h-[40px] min-w-[40px] p-0"
                >
                  <Minus size={14} weight="bold" />
                </button>
                <span className="font-tabular w-7 text-center text-sm font-extrabold text-ink">
                  {i.quantity}
                </span>
                <button
                  type="button"
                  onClick={() => updateQty(i.cartKey, 1)}
                  aria-label="Increase quantity"
                  className="btn-outline h-10 w-10 min-h-[40px] min-w-[40px] p-0"
                >
                  <Plus size={14} weight="bold" />
                </button>
              </div>
              <span className="font-tabular w-18 text-right text-sm font-extrabold text-ink">
                {formatRM(i.price * i.quantity)}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-5 flex items-center justify-between border-t-2 border-dashed border-line dark:border-[#242A3D] pt-4">
          <span className="text-xs font-bold uppercase tracking-wider text-muted">
            Total
          </span>
          <span className="font-tabular text-2xl font-extrabold text-primary">
            {formatRM(total)}
          </span>
        </div>

        <button
          type="button"
          onClick={goCheckout}
          className="btn-primary mt-5 w-full py-3.5 text-sm"
        >
          Proceed to Checkout
          <ArrowRight size={16} weight="bold" />
        </button>
      </div>
    </div>
  );
}
