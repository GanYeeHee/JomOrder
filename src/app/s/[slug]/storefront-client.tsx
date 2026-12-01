"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Basket, Plus, ShoppingCart, Storefront } from "@phosphor-icons/react";
import type { Business, Product, Category, CartItem } from "@/lib/types";
import { formatRM } from "@/lib/utils";
import { CartDrawer } from "./cart";
import { ThemeToggleButton, SoundToggleButton } from "@/components/theme-sound-controls";
import { sounds } from "@/utils/audio";

export function StorefrontClient({
  business,
  products,
  categories,
}: {
  business: Business;
  products: Product[];
  categories: Category[];
}) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [activeCat, setActiveCat] = useState<string | null>(null);

  const cartKey = `jomorder_cart_${business.slug}`;

  const addToCart = (p: Product) => {
    sounds.playTap();
    setCart((c) => {
      const found = c.find((i) => i.productId === p.id);
      if (found)
        return c.map((i) =>
          i.productId === p.id ? { ...i, quantity: i.quantity + 1 } : i,
        );
      return [
        ...c,
        {
          productId: p.id,
          name: p.name,
          price: p.price,
          unit: p.unit,
          quantity: 1,
          imageUrl: p.image_url,
        },
      ];
    });
    setCartOpen(true);
  };

  const total = useMemo(
    () => cart.reduce((s, i) => s + i.price * i.quantity, 0),
    [cart],
  );
  const count = useMemo(() => cart.reduce((s, i) => s + i.quantity, 0), [cart]);

  const visible = activeCat
    ? products.filter((p) => p.category_id === activeCat)
    : products;

  return (
    <main className="flex-1 pb-28">
      {/* Store Header */}
      <header className="border-b border-line-dark dark:border-[#202538] bg-violet-tint/80 dark:bg-[#0E1118]">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 pt-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-muted hover:text-primary"
          >
            <Storefront size={14} weight="bold" />
            JomOrder
          </Link>
          <div className="flex items-center gap-2">
            <SoundToggleButton />
            <ThemeToggleButton />
          </div>
        </div>
        <div className="mx-auto max-w-4xl px-6 pb-10 pt-5 text-center">
          <span className="badge-outline mx-auto inline-flex px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
            Powered by JomOrder
          </span>
          <h1 className="font-serif-display mt-3 text-4xl font-bold text-ink sm:text-5xl">
            {business.name}
          </h1>
          {business.description && (
            <p className="mx-auto mt-2 max-w-md text-sm text-muted">
              {business.description}
            </p>
          )}
        </div>
      </header>

      {/* Category filter */}
      {categories.length > 0 && (
        <div className="mx-auto flex max-w-4xl gap-2.5 overflow-x-auto px-4 py-5">
          <button
            type="button"
            onClick={() => {
              sounds.playTap();
              setActiveCat(null);
            }}
            className={`touch-target-min shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-[transform,box-shadow,background-color,border-color,color] cursor-pointer ${
              activeCat === null
                ? "border-[1.5px] border-line-dark dark:border-violet-400 bg-primary text-white shadow-[2px_2px_0px_#18181b] dark:shadow-none"
                : "border border-line dark:border-[#283046] bg-surface dark:bg-[#131622] text-muted hover:text-ink"
            }`}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                sounds.playTap();
                setActiveCat(c.id);
              }}
              className={`touch-target-min shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-[transform,box-shadow,background-color,border-color,color] cursor-pointer ${
                activeCat === c.id
                  ? "border-[1.5px] border-line-dark dark:border-violet-400 bg-primary text-white shadow-[2px_2px_0px_#18181b] dark:shadow-none"
                  : "border border-line dark:border-[#283046] bg-surface dark:bg-[#131622] text-muted hover:text-ink"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}

      {/* Product grid */}
      <div
        className={`mx-auto grid max-w-6xl gap-5 px-4 sm:grid-cols-2 lg:grid-cols-3 ${
          categories.length === 0 ? "pt-6" : ""
        }`}
      >
        {visible.length === 0 && (
          <div className="neo-card col-span-full border-dashed p-12 text-center text-sm text-muted">
            Menu coming soon.
          </div>
        )}
        {visible.map((p) => (
          <div key={p.id} className="neo-card neo-card-interactive flex gap-4 p-4">
            {p.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={p.image_url}
                alt={p.name}
                className="h-22 w-22 shrink-0 rounded-2xl border border-line-dark dark:border-[#283046] object-cover"
              />
            ) : (
              <div className="flex h-22 w-22 shrink-0 items-center justify-center rounded-2xl border border-line-dark/20 dark:border-[#283046] bg-violet-tint text-primary">
                <Basket size={28} weight="bold" />
              </div>
            )}
            <div className="flex min-w-0 flex-1 flex-col">
              <h3 className="font-bold leading-tight text-ink">{p.name}</h3>
              {p.description && (
                <p className="mt-1 line-clamp-2 text-xs text-muted">
                  {p.description}
                </p>
              )}
              <div className="mt-auto flex items-center justify-between pt-3">
                <span className="font-tabular text-base font-extrabold text-primary">
                  {formatRM(p.price)}
                  <span className="font-sans text-xs font-normal text-muted">
                    {" "}
                    /{p.unit}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => addToCart(p)}
                  className="btn-primary px-4 py-2 text-xs"
                >
                  <Plus size={14} weight="bold" />
                  Add
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Floating cart bar */}
      {count > 0 && !cartOpen && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line-dark dark:border-[#202538] bg-surface/95 dark:bg-[#0E1118]/95 p-3 backdrop-blur-md pb-safe">
          <button
            type="button"
            onClick={() => {
              sounds.playTap();
              setCartOpen(true);
            }}
            className="btn-primary mx-auto flex w-full max-w-4xl justify-between px-6 py-3.5"
          >
            <span className="font-tabular inline-flex items-center gap-2">
              <ShoppingCart size={18} weight="bold" />
              {count} item{count > 1 ? "s" : ""}
            </span>
            <span className="font-tabular">
              View cart · {formatRM(total)}
            </span>
          </button>
        </div>
      )}

      {cartOpen && (
        <CartDrawer
          business={business}
          cart={cart}
          cartKey={cartKey}
          setCart={setCart}
          onClose={() => setCartOpen(false)}
        />
      )}

      <footer className="py-10 text-center text-xs text-muted">
        <Link href="/" className="font-semibold hover:underline">
          JomOrder
        </Link>{" "}
        — order management for home food businesses
      </footer>
    </main>
  );
}
