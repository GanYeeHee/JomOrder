"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Basket,
  Plus,
  Minus,
  ShoppingCart,
  Storefront,
  MagnifyingGlass,
  WhatsappLogo,
  Clock,
  Bag,
} from "@phosphor-icons/react";
import type { Business, Product, Category, CartItem } from "@/lib/types";
import { formatRM, buildWhatsAppLink } from "@/lib/utils";
import { CartDrawer } from "./cart";
import {
  ThemeToggleButton,
  SoundToggleButton,
} from "@/components/theme-sound-controls";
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
  const [search, setSearch] = useState("");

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
  };

  const updateItemQty = (productId: string, delta: number) => {
    sounds.playTap();
    setCart((c) =>
      c
        .map((i) =>
          i.productId === productId ? { ...i, quantity: i.quantity + delta } : i,
        )
        .filter((i) => i.quantity > 0),
    );
  };

  const qtyByProduct = useMemo(() => {
    const map = new Map<string, number>();
    for (const i of cart) map.set(i.productId, i.quantity);
    return map;
  }, [cart]);

  const total = useMemo(
    () => cart.reduce((s, i) => s + i.price * i.quantity, 0),
    [cart],
  );
  const count = useMemo(() => cart.reduce((s, i) => s + i.quantity, 0), [cart]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (activeCat && p.category_id !== activeCat) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !(p.description ?? "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [products, activeCat, search]);

  const storeInitials = business.name
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <main className="flex-1 pb-28">
      {/* Sticky Top Utility Bar */}
      <header className="sticky top-0 z-30 border-b border-line dark:border-[#202538] bg-surface dark:bg-[#0E1118]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2.5 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-extrabold tracking-tight text-ink"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-line-dark/20 dark:border-[#283046] bg-violet-tint text-primary">
              <Storefront size={14} weight="bold" />
            </span>
            <span>
              Jom<span className="text-primary">Order</span>
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <SoundToggleButton />
            <ThemeToggleButton />
            {count > 0 && (
              <button
                type="button"
                onClick={() => {
                  sounds.playTap();
                  setCartOpen(true);
                }}
                className="btn-primary min-h-[36px] px-3.5 py-1.5 text-xs"
              >
                <ShoppingCart size={14} weight="bold" />
                <span className="font-tabular">{count}</span>
                <span className="hidden sm:inline font-tabular">
                  · {formatRM(total)}
                </span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Editorial Storefront Hero Card */}
      <section className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8">
        <div className="card-warm overflow-hidden p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-[1.5px] border-line-dark dark:border-[#283046] bg-violet-tint font-serif-display text-xl font-extrabold text-primary shadow-[2.5px_2.5px_0px_#1a1a1a] dark:shadow-none sm:h-16 sm:w-16 sm:text-2xl">
                {storeInitials}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="badge-editorial">Open for Orders</span>
                  <span className="badge-soft">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Home Kitchen
                  </span>
                </div>
                <h1 className="font-serif-display mt-2.5 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                  {business.name}
                </h1>
                {business.description && (
                  <p className="mt-1.5 max-w-xl text-sm text-muted">
                    {business.description}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 sm:shrink-0">
              <a
                href={buildWhatsAppLink(
                  business.whatsapp_phone,
                  `Hi ${business.name}, I'd like to ask about your menu!`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => sounds.playTap()}
                className="btn-outline min-h-[40px] px-4 py-2 text-xs"
              >
                <WhatsappLogo
                  size={15}
                  weight="fill"
                  className="text-whatsapp"
                />
                Chat Seller
              </a>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-dashed border-line dark:border-[#242A3D] pt-4 text-xs font-semibold text-muted">
            <span className="inline-flex items-center gap-1.5">
              <Bag size={14} weight="bold" className="text-primary" />
              Pickup &amp; Delivery
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock size={14} weight="bold" className="text-primary" />
              Pre-order Ready
            </span>
            <span className="font-tabular inline-flex items-center gap-1.5">
              <Basket size={14} weight="bold" className="text-primary" />
              {products.length} Menu Items
            </span>
          </div>
        </div>
      </section>

      {/* Menu Search & Category Filter Bar */}
      <section className="mx-auto max-w-6xl px-4 pt-5 sm:px-6">
        <div className="card-soft flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-xs">
            <MagnifyingGlass
              size={15}
              weight="bold"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search menu..."
              className="input py-2 pl-9 text-xs"
            />
          </div>

          {categories.length > 0 ? (
            <div className="flex gap-2 overflow-x-auto pb-0.5 sm:pb-0">
              <button
                type="button"
                onClick={() => {
                  sounds.playTap();
                  setActiveCat(null);
                }}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                  activeCat === null
                    ? "border-[1.5px] border-line-dark dark:border-violet-400 bg-primary text-white shadow-[1.5px_1.5px_0px_#1a1a1a] dark:shadow-none"
                    : "border border-line dark:border-[#283046] bg-surface dark:bg-[#161A26] text-muted hover:text-ink"
                }`}
              >
                All ({products.length})
              </button>
              {categories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    setActiveCat(c.id);
                  }}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                    activeCat === c.id
                      ? "border-[1.5px] border-line-dark dark:border-violet-400 bg-primary text-white shadow-[1.5px_1.5px_0px_#1a1a1a] dark:shadow-none"
                      : "border border-line dark:border-[#283046] bg-surface dark:bg-[#161A26] text-muted hover:text-ink"
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          ) : (
            <span className="font-tabular text-xs font-bold text-muted">
              Showing {visible.length} of {products.length} items
            </span>
          )}
        </div>
      </section>

      {/* Product Grid */}
      <section className="mx-auto grid max-w-6xl gap-4 px-4 pt-5 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
        {visible.length === 0 && (
          <div className="neo-card col-span-full border-dashed p-12 text-center text-sm text-muted">
            {products.length === 0
              ? "Menu coming soon."
              : "No items match your search."}
          </div>
        )}
        {visible.map((p) => {
          const inCartQty = qtyByProduct.get(p.id) ?? 0;
          return (
            <div
              key={p.id}
              className="neo-card neo-card-interactive flex gap-4 p-4"
            >
              {p.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={p.image_url}
                  alt={p.name}
                  className="h-24 w-24 shrink-0 rounded-xl border border-line-dark dark:border-[#283046] object-cover"
                />
              ) : (
                <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl border border-line-dark/15 dark:border-[#283046] bg-violet-tint text-primary">
                  <Basket size={28} weight="bold" />
                </div>
              )}

              <div className="flex min-w-0 flex-1 flex-col">
                <h3 className="text-sm font-bold leading-snug text-ink">
                  {p.name}
                </h3>
                {p.description && (
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                    {p.description}
                  </p>
                )}

                <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                  <div>
                    <span className="font-tabular text-base font-extrabold text-primary">
                      {formatRM(p.price)}
                    </span>
                    <span className="text-[11px] font-medium text-muted">
                      {" "}
                      /{p.unit}
                    </span>
                  </div>

                  {inCartQty > 0 ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateItemQty(p.id, -1)}
                        aria-label="Decrease quantity"
                        className="btn-outline h-8 w-8 min-h-[32px] min-w-[32px] p-0"
                      >
                        <Minus size={12} weight="bold" />
                      </button>
                      <span className="font-tabular w-5 text-center text-xs font-extrabold text-ink">
                        {inCartQty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateItemQty(p.id, 1)}
                        aria-label="Increase quantity"
                        className="btn-primary h-8 w-8 min-h-[32px] min-w-[32px] p-0"
                      >
                        <Plus size={12} weight="bold" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => addToCart(p)}
                      className="btn-primary min-h-[36px] min-w-[36px] px-3.5 py-1.5 text-xs"
                    >
                      <Plus size={13} weight="bold" />
                      Add
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Floating Cart Bar */}
      {count > 0 && !cartOpen && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line-dark dark:border-[#202538] bg-surface dark:bg-[#0E1118] p-3 pb-safe shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
          <button
            type="button"
            onClick={() => {
              sounds.playTap();
              setCartOpen(true);
            }}
            className="btn-primary mx-auto flex w-full max-w-6xl justify-between px-6 py-3.5"
          >
            <span className="font-tabular inline-flex items-center gap-2">
              <ShoppingCart size={18} weight="bold" />
              {count} item{count > 1 ? "s" : ""} in cart
            </span>
            <span className="font-tabular">
              Review Order · {formatRM(total)}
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
