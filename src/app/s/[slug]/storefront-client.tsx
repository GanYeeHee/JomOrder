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
  X,
  Check,
  SlidersHorizontal,
  Gift,
} from "@phosphor-icons/react";
import type {
  Business,
  Product,
  Category,
  CartItem,
  SelectedProductOption,
} from "@/lib/types";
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
  memberPoints = null,
}: {
  business: Business;
  products: Product[];
  categories: Category[];
  memberPoints?: number | null;
}) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [activeCat, setActiveCat] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  // Option Picker Modal state
  const [optionModalProduct, setOptionModalProduct] = useState<Product | null>(
    null,
  );
  const [selectedMap, setSelectedMap] = useState<Record<string, string[]>>({});

  const cartKey = `jomorder_cart_${business.slug}`;

  const addItemToCart = (
    p: Product,
    selectedOptions: SelectedProductOption[] = [],
  ) => {
    sounds.playTap();
    const optKey = selectedOptions
      .map((o) => o.choiceId)
      .sort()
      .join("|");
    const itemKey = optKey ? `${p.id}__${optKey}` : p.id;
    const modSum = selectedOptions.reduce(
      (s, o) => s + Number(o.priceModifier || 0),
      0,
    );
    const unitPrice = Number((Number(p.price) + modSum).toFixed(2));

    setCart((c) => {
      const found = c.find((i) => i.cartKey === itemKey);
      if (found)
        return c.map((i) =>
          i.cartKey === itemKey ? { ...i, quantity: i.quantity + 1 } : i,
        );
      return [
        ...c,
        {
          cartKey: itemKey,
          productId: p.id,
          name: p.name,
          basePrice: Number(p.price),
          price: unitPrice,
          unit: p.unit,
          quantity: 1,
          imageUrl: p.image_url,
          selectedOptions,
        },
      ];
    });
  };

  const handleProductAddClick = (p: Product) => {
    const groups = Array.isArray(p.option_groups) ? p.option_groups : [];
    if (groups.length === 0) {
      addItemToCart(p, []);
      return;
    }

    sounds.playTap();
    const defaults: Record<string, string[]> = {};
    for (const g of groups) {
      if (g.type === "radio") {
        const def =
          g.choices.find((c) => c.isDefault) ??
          (g.required ? g.choices[0] : undefined);
        defaults[g.id] = def ? [def.id] : [];
      } else {
        defaults[g.id] = g.choices.filter((c) => c.isDefault).map((c) => c.id);
      }
    }
    setSelectedMap(defaults);
    setOptionModalProduct(p);
  };

  const confirmOptionModal = () => {
    if (!optionModalProduct) return;
    const groups = Array.isArray(optionModalProduct.option_groups)
      ? optionModalProduct.option_groups
      : [];
    const chosen: SelectedProductOption[] = [];
    for (const g of groups) {
      const ids = selectedMap[g.id] ?? [];
      for (const id of ids) {
        const ch = g.choices.find((c) => c.id === id);
        if (ch) {
          chosen.push({
            groupId: g.id,
            groupName: g.name,
            choiceId: ch.id,
            choiceName: ch.name,
            priceModifier: Number(ch.priceModifier || 0),
          });
        }
      }
    }
    addItemToCart(optionModalProduct, chosen);
    setOptionModalProduct(null);
  };

  const updateItemQty = (itemCartKey: string, delta: number) => {
    sounds.playTap();
    setCart((c) =>
      c
        .map((i) =>
          i.cartKey === itemCartKey ? { ...i, quantity: i.quantity + delta } : i,
        )
        .filter((i) => i.quantity > 0),
    );
  };

  const qtyByProduct = useMemo(() => {
    const map = new Map<string, number>();
    for (const i of cart) {
      map.set(i.productId, (map.get(i.productId) ?? 0) + i.quantity);
    }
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

  const modalPrice = useMemo(() => {
    if (!optionModalProduct) return 0;
    const groups = Array.isArray(optionModalProduct.option_groups)
      ? optionModalProduct.option_groups
      : [];
    let extra = 0;
    for (const g of groups) {
      for (const id of selectedMap[g.id] ?? []) {
        const ch = g.choices.find((c) => c.id === id);
        if (ch) extra += Number(ch.priceModifier || 0);
      }
    }
    return Number(optionModalProduct.price) + extra;
  }, [optionModalProduct, selectedMap]);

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
            {memberPoints !== null ? (
              <Link
                href="/account"
                className="font-tabular inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-violet-tint px-3 py-1.5 text-xs font-bold text-primary hover:border-primary transition-colors"
              >
                <Gift size={14} weight="bold" />
                {memberPoints} pts
              </Link>
            ) : (
              <Link
                href={`/login?next=/s/${business.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-line dark:border-[#283046] bg-surface-soft dark:bg-[#161A26] px-3 py-1.5 text-xs font-bold text-ink hover:border-primary transition-colors"
              >
                <Gift size={14} weight="bold" className="text-primary" />
                <span className="hidden sm:inline">Member Sign In</span>
                <span className="sm:hidden">Sign In</span>
              </Link>
            )}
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

      {/* Editorial Storefront Hero Card (with optional Cover Banner & Logo) */}
      <section className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8">
        <div className="card-warm overflow-hidden p-0">
          {business.cover_url && (
            <div className="relative h-40 w-full border-b border-line-dark dark:border-[#242A3D] sm:h-52">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={business.cover_url}
                alt={`${business.name} banner`}
                className="h-full w-full object-cover"
              />
            </div>
          )}

          <div className="p-6 sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                {business.logo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={business.logo_url}
                    alt={`${business.name} logo`}
                    className={`h-16 w-16 shrink-0 rounded-2xl border-[1.5px] border-line-dark dark:border-[#283046] bg-surface object-cover shadow-[2.5px_2.5px_0px_#1a1a1a] dark:shadow-none sm:h-20 sm:w-20 ${
                      business.cover_url ? "-mt-12 relative z-10" : ""
                    }`}
                  />
                ) : (
                  <div
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-[1.5px] border-line-dark dark:border-[#283046] bg-violet-tint font-serif-display text-xl font-extrabold text-primary shadow-[2.5px_2.5px_0px_#1a1a1a] dark:shadow-none sm:h-16 sm:w-16 sm:text-2xl ${
                      business.cover_url ? "-mt-12 relative z-10" : ""
                    }`}
                  >
                    {storeInitials}
                  </div>
                )}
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
          const hasOptions =
            Array.isArray(p.option_groups) && p.option_groups.length > 0;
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
                <div className="flex items-start justify-between gap-1">
                  <h3 className="text-sm font-bold leading-snug text-ink">
                    {p.name}
                  </h3>
                  {hasOptions && (
                    <span className="badge-soft shrink-0 text-[10px]">
                      <SlidersHorizontal size={10} weight="bold" />
                      Options
                    </span>
                  )}
                </div>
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

                  {!hasOptions && inCartQty > 0 ? (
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
                      onClick={() => handleProductAddClick(p)}
                      className="btn-primary min-h-[36px] min-w-[36px] px-3.5 py-1.5 text-xs"
                    >
                      <Plus size={13} weight="bold" />
                      {hasOptions && inCartQty > 0
                        ? `Add (${inCartQty})`
                        : hasOptions
                          ? "Select"
                          : "Add"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Product Option Picker Modal (POS-style 甜度/冰量/加料) */}
      {optionModalProduct && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setOptionModalProduct(null)}
          />
          <div className="neo-card relative z-10 flex max-h-[88vh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl p-0 sm:rounded-2xl">
            <div className="flex items-center justify-between border-b border-line dark:border-[#242A3D] px-6 py-4">
              <div>
                <h2 className="font-serif-display text-lg font-bold text-ink">
                  {optionModalProduct.name}
                </h2>
                <p className="font-tabular text-xs font-semibold text-primary">
                  Base {formatRM(optionModalProduct.price)} /{" "}
                  {optionModalProduct.unit}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOptionModalProduct(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-line dark:border-[#283046] text-muted hover:text-ink cursor-pointer"
              >
                <X size={16} weight="bold" />
              </button>
            </div>

            <div className="space-y-4 overflow-y-auto p-6">
              {(optionModalProduct.option_groups ?? []).map((g) => {
                const chosenIds = selectedMap[g.id] ?? [];
                return (
                  <div key={g.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold uppercase tracking-wider text-ink">
                        {g.name}
                      </p>
                      <span className="badge-soft text-[10px]">
                        {g.type === "radio" ? "Pick 1" : "Multi-select"}
                        {g.required ? " · Required" : ""}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {g.choices.map((ch) => {
                        const active = chosenIds.includes(ch.id);
                        return (
                          <button
                            key={ch.id}
                            type="button"
                            onClick={() => {
                              sounds.playTap();
                              setSelectedMap((prev) => {
                                const cur = prev[g.id] ?? [];
                                if (g.type === "radio") {
                                  return { ...prev, [g.id]: [ch.id] };
                                }
                                return {
                                  ...prev,
                                  [g.id]: cur.includes(ch.id)
                                    ? cur.filter((x) => x !== ch.id)
                                    : [...cur, ch.id],
                                };
                              });
                            }}
                            className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-bold transition-all cursor-pointer ${
                              active
                                ? "nav-active"
                                : "card-soft hover:border-primary/50"
                            }`}
                          >
                            <span className="truncate">{ch.name}</span>
                            {Number(ch.priceModifier) > 0 && (
                              <span className="font-tabular shrink-0 text-[11px] text-primary">
                                +{formatRM(ch.priceModifier)}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-line dark:border-[#242A3D] bg-surface-soft/50 dark:bg-[#161A26] px-6 py-4">
              <button
                type="button"
                onClick={confirmOptionModal}
                className="btn-primary w-full justify-between px-5 py-3 text-sm"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Check size={15} weight="bold" />
                  Add to Order
                </span>
                <span className="font-tabular">{formatRM(modalPrice)}</span>
              </button>
            </div>
          </div>
        </div>
      )}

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
