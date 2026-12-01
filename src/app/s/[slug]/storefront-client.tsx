"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Business, Product, Category, CartItem } from "@/lib/types";
import { formatRM } from "@/lib/utils";
import { CartDrawer } from "./cart";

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
    <main className="flex-1 pb-24">
      {/* Store header */}
      <header className="border-b-2 border-ink bg-violet-tint">
        <div className="mx-auto max-w-3xl px-6 py-10 text-center">
          <p className="badge-outline mx-auto inline-flex px-3 py-1 text-xs font-bold uppercase tracking-wide">
            Powered by JomOrder
          </p>
          <h1 className="font-serif-display mt-3 text-4xl font-bold">{business.name}</h1>
          {business.description && (
            <p className="mx-auto mt-2 max-w-md text-sm text-muted">
              {business.description}
            </p>
          )}
        </div>
      </header>

      {/* Category filter */}
      {categories.length > 0 && (
        <div className="mx-auto flex max-w-3xl gap-3 overflow-x-auto px-4 py-4">
          <button
            onClick={() => setActiveCat(null)}
            className={`badge touch-target-min px-4 ${
              activeCat === null
                ? "border-2 border-ink bg-primary text-white shadow-[2.5px_2.5px_0px_#18181b]"
                : "border-2 border-ink bg-surface text-ink"
            }`}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setActiveCat(c.id)}
              className={`badge touch-target-min shrink-0 px-4 ${
                activeCat === c.id
                  ? "border-2 border-ink bg-primary text-white shadow-[2.5px_2.5px_0px_#18181b]"
                  : "border-2 border-ink bg-surface text-ink"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}

      {/* Product grid */}
      <div className="mx-auto grid max-w-3xl gap-4 px-4 sm:grid-cols-2">
        {visible.length === 0 && (
          <p className="py-12 text-center text-sm text-muted">
            Menu coming soon 🍽️
          </p>
        )}
        {visible.map((p) => (
          <div key={p.id} className="neo-card neo-card-interactive flex gap-4 p-4">
            {p.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.image_url} alt={p.name} className="h-20 w-20 shrink-0 rounded-2xl border-2 border-ink object-cover" />
            ) : (
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-2 border-ink bg-violet-tint text-3xl">
                🍽️
              </div>
            )}
            <div className="flex min-w-0 flex-1 flex-col">
              <h3 className="font-bold leading-tight">{p.name}</h3>
              {p.description && (
                <p className="mt-0.5 line-clamp-2 text-xs text-muted">{p.description}</p>
              )}
              <div className="mt-auto flex items-center justify-between pt-2">
                <span className="font-tabular text-lg font-bold text-primary">
                  {formatRM(p.price)}
                  <span className="text-xs font-normal text-muted"> /{p.unit}</span>
                </span>
                <button onClick={() => addToCart(p)} className="btn-primary touch-target-min px-4 py-2 text-xs">
                  + Add
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Floating cart bar */}
      {count > 0 && !cartOpen && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-ink bg-surface p-3">
          <button
            onClick={() => setCartOpen(true)}
            className="btn-primary mx-auto flex w-full max-w-3xl touch-target-min justify-between px-6 py-3.5"
          >
            <span className="font-tabular">🛒 {count} item{count > 1 ? "s" : ""}</span>
            <span className="font-tabular">View cart · {formatRM(total)}</span>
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

      <footer className="py-8 text-center text-xs text-muted">
        <Link href="/" className="hover:underline">JomOrder</Link> — order management for home food businesses
      </footer>
    </main>
  );
}
