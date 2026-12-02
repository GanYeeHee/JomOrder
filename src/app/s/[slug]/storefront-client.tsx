"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Basket,
  Plus,
  Minus,
  ShoppingBag,
  MagnifyingGlass,
  WhatsappLogo,
  X,
  Gift,
  SlidersHorizontal,
  ArrowLeft,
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
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");

  // Dark Espresso Product Sheet state
  const [sheetProduct, setSheetProduct] = useState<Product | null>(null);
  const [sheetQty, setSheetQty] = useState(1);
  const [selectedMap, setSelectedMap] = useState<Record<string, string[]>>({});

  const cartKey = `jomorder_cart_${business.slug}`;

  const addItemToCart = (
    p: Product,
    quantity: number,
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
          i.cartKey === itemKey
            ? { ...i, quantity: i.quantity + quantity }
            : i,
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
          quantity,
          imageUrl: p.image_url,
          selectedOptions,
        },
      ];
    });
  };

  const openProductSheet = (p: Product) => {
    sounds.playTap();
    const groups = Array.isArray(p.option_groups) ? p.option_groups : [];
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
    setSheetQty(1);
    setSheetProduct(p);
  };

  const confirmSheet = () => {
    if (!sheetProduct) return;
    const groups = Array.isArray(sheetProduct.option_groups)
      ? sheetProduct.option_groups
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
    addItemToCart(sheetProduct, sheetQty, chosen);
    setSheetProduct(null);
  };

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

  const sheetUnitTotal = useMemo(() => {
    if (!sheetProduct) return 0;
    const groups = Array.isArray(sheetProduct.option_groups)
      ? sheetProduct.option_groups
      : [];
    let extra = 0;
    for (const g of groups) {
      for (const id of selectedMap[g.id] ?? []) {
        const ch = g.choices.find((c) => c.id === id);
        if (ch) extra += Number(ch.priceModifier || 0);
      }
    }
    return Number(sheetProduct.price) + extra;
  }, [sheetProduct, selectedMap]);

  return (
    <main className="flex-1 pb-28">
      {/* Minimalist Floating Top Bar (Reference Style) */}
      <header className="sticky top-0 z-30 bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          {/* Left: Member Pill */}
          <div className="flex items-center gap-2">
            {memberPoints !== null ? (
              <Link
                href="/account"
                className="font-tabular inline-flex h-10 items-center gap-1.5 rounded-2xl border border-line bg-surface px-3.5 text-xs font-semibold text-ink shadow-xs hover:border-primary transition-colors"
              >
                <Gift size={15} weight="bold" className="text-primary" />
                <span>{memberPoints} pts</span>
              </Link>
            ) : (
              <Link
                href={`/login?next=/s/${business.slug}`}
                className="inline-flex h-10 items-center gap-1.5 rounded-2xl border border-line bg-surface px-3.5 text-xs font-semibold text-ink shadow-xs hover:border-primary transition-colors"
              >
                <Gift size={15} weight="bold" className="text-primary" />
                <span className="hidden sm:inline">Member Sign In</span>
                <span className="sm:hidden">Sign In</span>
              </Link>
            )}
          </div>

          {/* Center: Store Name */}
          <span className="truncate px-2 text-sm font-semibold tracking-tight text-ink">
            {business.name}
          </span>

          {/* Right: Sound, Theme & Cart Squircle */}
          <div className="flex items-center gap-2">
            <SoundToggleButton className="rounded-2xl h-10 w-10 bg-surface border-line" />
            <ThemeToggleButton className="rounded-2xl h-10 w-10 bg-surface border-line" />
            <button
              type="button"
              onClick={() => {
                sounds.playTap();
                if (count > 0) setCartOpen(true);
              }}
              aria-label="Open bag"
              className="relative flex h-10 w-10 items-center justify-center rounded-2xl border border-line bg-surface text-ink shadow-xs hover:border-primary transition-colors cursor-pointer"
            >
              <ShoppingBag size={18} weight="bold" />
              {count > 0 && (
                <span className="font-tabular absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white shadow-xs">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Editorial Bistro Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pt-3 sm:px-6 sm:pt-6">
        {business.cover_url && (
          <div className="mb-6 overflow-hidden rounded-3xl border border-line shadow-xs">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={business.cover_url}
              alt={`${business.name} banner`}
              className="h-40 w-full object-cover sm:h-56"
            />
          </div>
        )}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-start gap-4">
            {business.logo_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={business.logo_url}
                alt={business.name}
                className="h-16 w-16 shrink-0 rounded-2xl border border-line bg-surface object-cover shadow-xs sm:h-20 sm:w-20"
              />
            )}
            <div>
              <h1 className="font-serif-display text-4xl font-medium leading-[1.06] tracking-tight text-ink sm:text-5xl lg:text-6xl">
                Order fresh &amp; savor{" "}
                <span className="italic text-primary">your favorites</span>
              </h1>
              {business.description && (
                <p className="mt-2.5 max-w-xl text-sm text-muted">
                  {business.description}
                </p>
              )}
            </div>
          </div>

          <a
            href={buildWhatsAppLink(
              business.whatsapp_phone,
              `Hi ${business.name}, I'd like to ask about your menu!`,
            )}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => sounds.playTap()}
            className="btn-outline shrink-0 self-start rounded-2xl px-4 py-2 text-xs sm:self-end"
          >
            <WhatsappLogo size={15} weight="fill" className="text-whatsapp" />
            Chat Seller
          </a>
        </div>
      </section>

      {/* Horizontal Category Pills & Search Toggle (Reference Style) */}
      <section className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => {
              sounds.playTap();
              setSearchOpen((v) => !v);
            }}
            aria-label="Search menu"
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border transition-colors cursor-pointer ${
              searchOpen || search
                ? "border-primary bg-violet-tint text-primary"
                : "border-line bg-surface text-ink hover:border-primary/50"
            }`}
          >
            <MagnifyingGlass size={18} weight="bold" />
          </button>

          <button
            type="button"
            onClick={() => {
              sounds.playTap();
              setActiveCat(null);
            }}
            className={`h-11 shrink-0 rounded-2xl px-5 text-sm font-semibold transition-all cursor-pointer ${
              activeCat === null
                ? "bg-[#FB923C] text-white shadow-[0_4px_14px_rgba(249,115,22,0.28)]"
                : "border border-line bg-surface text-ink hover:border-primary/40"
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
              className={`h-11 shrink-0 rounded-2xl px-5 text-sm font-semibold transition-all cursor-pointer ${
                activeCat === c.id
                  ? "bg-[#FB923C] text-white shadow-[0_4px_14px_rgba(249,115,22,0.28)]"
                  : "border border-line bg-surface text-ink hover:border-primary/40"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        {searchOpen && (
          <div className="mt-3">
            <input
              type="search"
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search dishes, drinks, kuih..."
              className="input bg-surface"
            />
          </div>
        )}
      </section>

      {/* Appetizing Vertical Product Grid (Reference Style) */}
      <section className="mx-auto grid max-w-6xl grid-cols-2 gap-3.5 px-4 pt-6 sm:grid-cols-3 sm:gap-5 sm:px-6 lg:grid-cols-4">
        {visible.length === 0 && (
          <div className="neo-card col-span-full border-dashed p-12 text-center text-sm text-muted">
            {products.length === 0
              ? "Menu coming soon."
              : "No items match your search."}
          </div>
        )}
        {visible.map((p) => {
          const hasOptions =
            Array.isArray(p.option_groups) && p.option_groups.length > 0;
          return (
            <div
              key={p.id}
              onClick={() => openProductSheet(p)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") openProductSheet(p);
              }}
              className="neo-card neo-card-interactive flex flex-col overflow-hidden p-2.5 sm:p-3"
            >
              {/* Dark Studio Food Frame */}
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#1E1D1B]">
                {p.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={p.image_url}
                    alt={p.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-orange-300/80">
                    <Basket size={34} weight="duotone" />
                  </div>
                )}
                {hasOptions && (
                  <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/65 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                    <SlidersHorizontal size={10} weight="bold" />
                    Options
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col px-1.5 pb-1 pt-3">
                <h3 className="line-clamp-1 text-sm font-bold text-ink sm:text-base">
                  {p.name}
                </h3>
                {p.description ? (
                  <p className="mt-0.5 line-clamp-1 text-xs text-muted">
                    {p.description}
                  </p>
                ) : (
                  <p className="mt-0.5 text-xs text-muted">per {p.unit}</p>
                )}

                <div className="mt-3 flex items-center justify-between">
                  <span className="font-tabular text-sm font-bold text-ink sm:text-base">
                    {formatRM(p.price)}
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FB923C] text-white shadow-xs">
                    <Plus size={14} weight="bold" />
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Signature Dark Espresso Product Sheet (Reference Left Phone!) */}
      {sheetProduct && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
          <div
            className="absolute inset-0 bg-black/55 backdrop-blur-xs"
            onClick={() => setSheetProduct(null)}
          />
          <div className="relative z-10 flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-[#1E1D1B] text-[#F8F5F0] shadow-2xl sm:rounded-3xl">
            {/* Top Product Photo */}
            <div className="relative h-52 w-full shrink-0 bg-[#141312]">
              {sheetProduct.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={sheetProduct.image_url}
                  alt={sheetProduct.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-orange-300/60">
                  <Basket size={48} weight="duotone" />
                </div>
              )}
              <button
                type="button"
                onClick={() => setSheetProduct(null)}
                aria-label="Close"
                className="absolute left-4 top-4 flex h-9 w-9 items-center justify-center rounded-xl bg-white/90 text-[#1E1D1B] shadow-md hover:bg-white cursor-pointer"
              >
                <ArrowLeft size={16} weight="bold" />
              </button>
              <button
                type="button"
                onClick={() => setSheetProduct(null)}
                aria-label="Dismiss"
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-xl bg-white/90 text-[#1E1D1B] shadow-md hover:bg-white cursor-pointer"
              >
                <X size={16} weight="bold" />
              </button>
            </div>

            {/* Dark Espresso Sheet Body */}
            <div className="-mt-5 relative z-10 flex flex-1 flex-col overflow-y-auto rounded-t-3xl bg-[#1E1D1B] px-6 pb-6 pt-5">
              <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20" />

              <h2 className="font-serif-display text-3xl font-medium tracking-tight text-white">
                {sheetProduct.name}
              </h2>

              <div className="mt-3 flex items-center justify-between">
                <span className="font-tabular text-xl font-bold text-white">
                  {formatRM(sheetUnitTotal)}
                  <span className="text-xs font-normal text-stone-400">
                    {" "}
                    / {sheetProduct.unit}
                  </span>
                </span>

                {/* Quantity Stepper */}
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playTap();
                      setSheetQty((q) => Math.max(1, q - 1));
                    }}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#1E1D1B] cursor-pointer"
                  >
                    <Minus size={14} weight="bold" />
                  </button>
                  <span className="font-tabular w-5 text-center text-sm font-bold text-white">
                    {sheetQty}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playTap();
                      setSheetQty((q) => q + 1);
                    }}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FB923C] text-white cursor-pointer"
                  >
                    <Plus size={14} weight="bold" />
                  </button>
                </div>
              </div>

              {sheetProduct.description && (
                <p className="mt-3 text-xs leading-relaxed text-stone-400">
                  {sheetProduct.description}
                </p>
              )}

              {/* Option Groups (Thin Divider Rows + Orange Radio Dots) */}
              {(sheetProduct.option_groups ?? []).length > 0 && (
                <div className="mt-5 space-y-5">
                  {(sheetProduct.option_groups ?? []).map((g) => {
                    const chosenIds = selectedMap[g.id] ?? [];
                    return (
                      <div key={g.id}>
                        <div className="mb-2 flex items-center justify-between">
                          <span className="text-xs font-bold tracking-wide text-stone-200">
                            {g.name}
                          </span>
                          <span className="text-[11px] text-stone-400">
                            {g.type === "radio" ? "Pick 1" : "Optional"}
                          </span>
                        </div>
                        <div className="divide-y divide-white/10 border-t border-white/10">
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
                                className="flex w-full items-center justify-between py-3 text-left text-xs transition-colors hover:text-white cursor-pointer"
                              >
                                <span
                                  className={
                                    active
                                      ? "font-semibold text-white"
                                      : "text-stone-300"
                                  }
                                >
                                  {ch.name}
                                </span>
                                <span className="flex items-center gap-3">
                                  {Number(ch.priceModifier) > 0 && (
                                    <span className="font-tabular font-semibold text-stone-200">
                                      +{formatRM(ch.priceModifier)}
                                    </span>
                                  )}
                                  <span
                                    className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                                      active
                                        ? "border-[#FB923C] bg-[#FB923C]"
                                        : "border-stone-500"
                                    }`}
                                  >
                                    {active && (
                                      <span className="h-1.5 w-1.5 rounded-full bg-white" />
                                    )}
                                  </span>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <button
                type="button"
                onClick={confirmSheet}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#FB923C] py-3.5 text-sm font-semibold text-white shadow-[0_6px_20px_rgba(249,115,22,0.35)] hover:bg-[#F97316] transition-colors cursor-pointer"
              >
                <span>Add to cart</span>
                <span className="font-tabular">
                  · {formatRM(sheetUnitTotal * sheetQty)}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Bottom Cart Bar */}
      {count > 0 && !cartOpen && !sheetProduct && (
        <div className="fixed inset-x-0 bottom-0 z-40 bg-gradient-to-t from-background via-background/95 to-transparent p-4 pb-safe">
          <button
            type="button"
            onClick={() => {
              sounds.playTap();
              setCartOpen(true);
            }}
            className="mx-auto flex w-full max-w-6xl items-center justify-between rounded-2xl bg-[#1E1D1B] px-6 py-4 text-sm font-semibold text-white shadow-xl hover:bg-[#292724] transition-colors cursor-pointer"
          >
            <span className="font-tabular inline-flex items-center gap-2.5">
              <span className="flex h-6 min-w-[24px] items-center justify-center rounded-full bg-[#FB923C] px-1.5 text-xs font-bold text-white">
                {count}
              </span>
              <span>View your order</span>
            </span>
            <span className="font-tabular text-base font-bold text-[#FB923C]">
              {formatRM(total)}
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
