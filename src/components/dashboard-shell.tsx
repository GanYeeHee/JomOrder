"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  SquaresFour,
  Receipt,
  Basket,
  Users,
  CookingPot,
  Sparkle,
  GearSix,
  List,
  X,
  ArrowSquareOut,
  SignOut,
  CaretLeft,
  CaretRight,
  Storefront,
} from "@phosphor-icons/react";
import { createClient } from "@/lib/supabase/client";
import type { Business, Category, Product } from "@/lib/types";
import { sounds } from "@/utils/audio";
import { ThemeToggleButton, SoundToggleButton } from "./theme-sound-controls";
import {
  OverviewView,
  CustomersView,
  ProductionView,
  type OrderWithItems,
  type CustomerRow,
  type MemberRow,
} from "./dashboard-views";
import { OrdersList } from "@/app/dashboard/orders/list";
import { OrderDetail } from "@/app/dashboard/orders/[orderId]/detail";
import { ProductsManager } from "@/app/dashboard/products/manager";
import { AIParserClient } from "@/app/dashboard/ai-parser/client";
import { SettingsForm } from "@/app/dashboard/settings/form";

export interface DashboardInitialData {
  orders: OrderWithItems[];
  products: Product[];
  categories: Category[];
  customers: CustomerRow[];
  members: MemberRow[];
}

interface DashboardShellProps {
  business: Business | null;
  profile: {
    full_name: string | null;
  } | null;
  initialData: DashboardInitialData | null;
  children: React.ReactNode;
}

type NavItem = {
  href: string;
  label: string;
  icon: typeof SquaresFour;
  exact?: boolean;
};

const WORKSPACE_NAV: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: SquaresFour, exact: true },
  { href: "/dashboard/orders", label: "Orders", icon: Receipt },
  { href: "/dashboard/products", label: "Products", icon: Basket },
  { href: "/dashboard/customers", label: "Customers", icon: Users },
];

const OPERATIONS_NAV: NavItem[] = [
  { href: "/dashboard/production", label: "Production", icon: CookingPot },
  { href: "/dashboard/ai-parser", label: "AI Parser", icon: Sparkle },
  { href: "/dashboard/settings", label: "Settings", icon: GearSix },
];

const MOBILE_TABS: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: SquaresFour, exact: true },
  { href: "/dashboard/orders", label: "Orders", icon: Receipt },
  { href: "/dashboard/products", label: "Products", icon: Basket },
  { href: "/dashboard/production", label: "Prep", icon: CookingPot },
];

const TAB_ROUTES = new Set([
  "/dashboard",
  "/dashboard/orders",
  "/dashboard/products",
  "/dashboard/customers",
  "/dashboard/production",
  "/dashboard/ai-parser",
  "/dashboard/settings",
]);

export function DashboardShell({
  business,
  profile,
  initialData,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [clientRoute, setClientRoute] = useState<string>(pathname);
  const [orders, setOrders] = useState<OrderWithItems[]>(
    initialData?.orders ?? [],
  );

  useEffect(() => {
    if (initialData?.orders) setOrders(initialData.orders);
  }, [initialData]);

  // Real-time orders sync (Supabase Realtime + focus refresh)
  useEffect(() => {
    if (!business?.id) return;
    const supabase = createClient();

    const fetchLatestOrders = async () => {
      const { data } = await supabase
        .from("orders")
        .select("*, order_items(*)")
        .eq("business_id", business.id)
        .order("created_at", { ascending: false })
        .limit(100);
      if (data) setOrders(data);
    };

    const channel = supabase
      .channel(`orders-live-${business.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "orders",
          filter: `business_id=eq.${business.id}`,
        },
        () => {
          fetchLatestOrders();
        },
      )
      .subscribe();

    const onFocus = () => {
      fetchLatestOrders();
    };
    window.addEventListener("focus", onFocus);

    return () => {
      window.removeEventListener("focus", onFocus);
      supabase.removeChannel(channel);
    };
  }, [business?.id]);

  useEffect(() => {
    setClientRoute(pathname);
  }, [pathname]);

  useEffect(() => {
    const onPopState = () => {
      setClientRoute(window.location.pathname);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("jomorder_sidebar_collapsed");
      if (saved === "true") setCollapsed(true);
    } catch {
      // ignore
    }
  }, []);

  const toggleCollapsed = () => {
    sounds.playTap();
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("jomorder_sidebar_collapsed", String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const isClientTabRoute = (route: string) =>
    TAB_ROUTES.has(route) || route.startsWith("/dashboard/orders/");

  const navigateTab = (href: string) => {
    sounds.playTap();
    setMobileMenuOpen(false);
    if (
      business &&
      initialData &&
      isClientTabRoute(clientRoute) &&
      isClientTabRoute(href)
    ) {
      setClientRoute(href);
      if (window.location.pathname !== href) {
        window.history.pushState(null, "", href);
      }
    } else {
      setClientRoute(href);
      router.push(href);
    }
  };

  const isActive = (href: string, exact?: boolean) =>
    exact ? clientRoute === href : clientRoute.startsWith(href);

  const handleSignOut = async () => {
    sounds.playTap();
    await createClient().auth.signOut();
    router.push("/login");
    router.refresh();
  };

  const initials = (business?.name ?? profile?.full_name ?? "JO")
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const renderClientTab = () => {
    if (!business || !initialData || !isClientTabRoute(clientRoute)) {
      return children;
    }

    if (clientRoute.startsWith("/dashboard/orders/")) {
      const orderId = clientRoute.replace("/dashboard/orders/", "");
      const found = orders.find((o) => o.id === orderId);
      if (found) {
        return (
          <OrderDetail
            order={{ ...found, order_items: found.order_items ?? [] }}
            onBack={() => navigateTab("/dashboard/orders")}
            onUpdated={(id, field, value) => {
              setOrders((prev) =>
                prev.map((o) => (o.id === id ? { ...o, [field]: value } : o)),
              );
            }}
          />
        );
      }
      return children;
    }

    switch (clientRoute) {
      case "/dashboard":
        return (
          <OverviewView
            business={business}
            orders={orders}
            productCount={initialData.products.length}
            onNavigate={navigateTab}
          />
        );
      case "/dashboard/orders":
        return (
          <OrdersList
            orders={orders}
            onSelectOrder={(orderId) =>
              navigateTab(`/dashboard/orders/${orderId}`)
            }
          />
        );
      case "/dashboard/products":
        return (
          <ProductsManager
            businessId={business.id}
            initialProducts={initialData.products}
            initialCategories={initialData.categories}
            initialOptionTemplates={
              Array.isArray(business.option_templates)
                ? business.option_templates
                : []
            }
          />
        );
      case "/dashboard/customers":
        return (
          <CustomersView
            customers={initialData.customers}
            members={initialData.members}
          />
        );
      case "/dashboard/production":
        return <ProductionView orders={orders} />;
      case "/dashboard/ai-parser":
        return <AIParserClient products={initialData.products} />;
      case "/dashboard/settings":
        return <SettingsForm business={business} />;
      default:
        return children;
    }
  };

  return (
    <div className="flex min-h-screen flex-1 flex-col bg-background">
      {/* Top Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line dark:border-[#202538] bg-surface dark:bg-[#0E1118] px-3 py-2.5 sm:px-6 select-none">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => {
              sounds.playTap();
              setMobileMenuOpen(true);
            }}
            aria-label="Open navigation"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line-dark dark:border-[#283046] bg-surface dark:bg-[#161A26] text-ink shadow-[1.5px_1.5px_0px_#18181b] dark:shadow-none active:scale-95 md:hidden cursor-pointer"
          >
            <List size={18} weight="bold" />
          </button>

          <button
            type="button"
            onClick={() => navigateTab("/dashboard")}
            className="flex items-center gap-2.5 shrink-0 cursor-pointer"
          >
            {business?.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={business.logo_url}
                alt={business.name}
                className="h-9 w-9 rounded-xl border-[1.5px] border-line-dark dark:border-[#283046] object-cover shadow-[1.5px_1.5px_0px_#18181b] dark:shadow-none"
              />
            ) : (
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border-[1.5px] border-line-dark dark:border-[#283046] bg-violet-tint text-xs font-extrabold text-primary shadow-[1.5px_1.5px_0px_#18181b] dark:shadow-none">
                {initials}
              </span>
            )}
            <span className="text-base font-extrabold tracking-tight text-ink sm:text-lg">
              Jom<span className="text-primary">Order</span>
            </span>
          </button>

          {business && (
            <div className="hidden items-center gap-2 rounded-full border border-line dark:border-[#283046] bg-surface-soft dark:bg-[#161A26] px-3 py-1 sm:flex">
              <span
                className={`h-2 w-2 rounded-full ${
                  business.published ? "bg-emerald-500" : "bg-amber-500"
                }`}
              />
              <span className="max-w-44 truncate text-xs font-bold text-ink">
                {business.name}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted">
                {business.published ? "Live" : "Draft"}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {business?.published && business.slug && (
            <Link
              href={`/s/${business.slug}`}
              target="_blank"
              onClick={() => sounds.playTap()}
              className="hidden items-center gap-1.5 rounded-xl border border-line-dark/20 dark:border-[#283046] bg-violet-tint px-3 py-1.5 text-xs font-bold text-primary hover:border-primary transition-all sm:inline-flex"
            >
              <Storefront size={14} weight="bold" />
              <span>Storefront</span>
              <ArrowSquareOut size={12} weight="bold" />
            </Link>
          )}
          <SoundToggleButton />
          <ThemeToggleButton />
          <button
            type="button"
            onClick={handleSignOut}
            title="Log out"
            className="hidden h-9 items-center gap-1.5 rounded-xl border border-line-dark/20 dark:border-[#283046] bg-surface-soft dark:bg-[#161A26] px-3 text-xs font-bold text-muted hover:border-red-400 hover:text-red-500 transition-all md:inline-flex cursor-pointer"
          >
            <SignOut size={15} weight="bold" />
            <span className="hidden lg:inline">Log out</span>
          </button>
        </div>
      </header>

      <div className="flex flex-1 min-h-0">
        {/* Collapsible Desktop Sidebar */}
        <aside
          className={`hidden md:flex flex-col border-r border-line dark:border-[#202538] bg-surface dark:bg-[#0E1118] transition-all duration-150 shrink-0 ${
            collapsed ? "w-[72px] px-2.5" : "w-56 px-3.5"
          } py-4`}
        >
          <div className="flex items-center justify-between px-1.5 pb-3">
            {!collapsed && (
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted">
                Workspace
              </span>
            )}
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="ml-auto flex h-7 w-7 items-center justify-center rounded-lg border border-line dark:border-[#283046] text-muted hover:border-primary hover:text-primary transition-colors cursor-pointer"
            >
              {collapsed ? (
                <CaretRight size={14} weight="bold" />
              ) : (
                <CaretLeft size={14} weight="bold" />
              )}
            </button>
          </div>

          <nav className="flex flex-col gap-1">
            {WORKSPACE_NAV.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href, item.exact);
              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => navigateTab(item.href)}
                  title={collapsed ? item.label : undefined}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-left cursor-pointer ${
                    collapsed ? "justify-center px-0" : ""
                  } ${
                    active
                      ? "nav-active"
                      : "border border-transparent text-muted hover:bg-surface-soft dark:hover:bg-[#161A26] hover:text-ink"
                  }`}
                >
                  <Icon
                    size={18}
                    weight={active ? "fill" : "bold"}
                    className="shrink-0"
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </button>
              );
            })}
          </nav>

          <div className="my-4 border-t border-line dark:border-[#202538]" />

          {!collapsed && (
            <span className="px-1.5 pb-2 text-[10px] font-bold uppercase tracking-widest text-muted">
              Operations
            </span>
          )}

          <nav className="flex flex-col gap-1">
            {OPERATIONS_NAV.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => navigateTab(item.href)}
                  title={collapsed ? item.label : undefined}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-left cursor-pointer ${
                    collapsed ? "justify-center px-0" : ""
                  } ${
                    active
                      ? "nav-active"
                      : "border border-transparent text-muted hover:bg-surface-soft dark:hover:bg-[#161A26] hover:text-ink"
                  }`}
                >
                  <Icon
                    size={18}
                    weight={active ? "fill" : "bold"}
                    className="shrink-0"
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </button>
              );
            })}
          </nav>

          {!collapsed && (
            <div className="mt-auto pt-4">
              <div className="rounded-2xl border border-line dark:border-[#242A3D] bg-surface-soft/70 dark:bg-[#141724] p-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-tint text-xs font-extrabold text-primary">
                    {(profile?.full_name ?? "M")[0].toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-ink">
                      {profile?.full_name ?? "Merchant"}
                    </p>
                    <p className="text-[10px] font-medium text-muted">
                      Owner Account
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </aside>

        {/* Main Workspace Content (0ms instant switch for all 7 tabs!) */}
        <main className="flex-1 min-w-0 px-4 py-5 pb-24 md:px-8 md:py-6 md:pb-10">
          {renderClientTab()}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 flex h-14 items-center justify-around border-t border-line dark:border-[#202538] bg-surface dark:bg-[#0E1118] pb-safe shadow-[0_-2px_10px_rgba(0,0,0,0.06)] select-none"
      >
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = isActive(tab.href, tab.exact);
          return (
            <button
              key={tab.href}
              type="button"
              onClick={() => navigateTab(tab.href)}
              className={`relative flex flex-1 flex-col items-center justify-center h-full py-1 cursor-pointer ${
                active ? "text-primary font-extrabold" : "text-muted font-medium"
              }`}
            >
              <Icon size={20} weight={active ? "fill" : "bold"} />
              <span className="mt-0.5 text-[10px] leading-tight">
                {tab.label}
              </span>
              {active && (
                <span className="absolute top-0 h-0.5 w-8 rounded-full bg-primary" />
              )}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => {
            sounds.playTap();
            setMobileMenuOpen(true);
          }}
          className="flex flex-1 flex-col items-center justify-center h-full py-1 text-muted font-medium cursor-pointer"
        >
          <List size={20} weight="bold" />
          <span className="mt-0.5 text-[10px] leading-tight">More</span>
        </button>
      </nav>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex w-72 max-w-[82vw] flex-col border-r border-line dark:border-[#202538] bg-surface dark:bg-[#0E1118] p-5 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-line dark:border-[#202538]">
              <div>
                <p className="text-base font-extrabold text-ink">
                  Jom<span className="text-primary">Order</span>
                </p>
                <p className="text-xs text-muted truncate max-w-44">
                  {business?.name ?? "My Store"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-line dark:border-[#283046] text-muted"
              >
                <X size={16} weight="bold" />
              </button>
            </div>

            <div className="mt-4 flex flex-col gap-1 overflow-y-auto">
              {[...WORKSPACE_NAV, ...OPERATIONS_NAV].map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href, item.exact);
                return (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => navigateTab(item.href)}
                    className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold text-left cursor-pointer ${
                      active ? "nav-active" : "text-muted hover:text-ink"
                    }`}
                  >
                    <Icon size={18} weight={active ? "fill" : "bold"} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-auto space-y-2 pt-4 border-t border-line dark:border-[#202538]">
              {business?.published && business.slug && (
                <Link
                  href={`/s/${business.slug}`}
                  target="_blank"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-outline w-full text-xs"
                >
                  <Storefront size={15} weight="bold" />
                  View Storefront
                </Link>
              )}
              <button
                type="button"
                onClick={handleSignOut}
                className="flex w-full min-h-[44px] items-center justify-center gap-2 rounded-full border border-red-300 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-4 py-2 text-xs font-bold text-red-600 dark:text-red-400"
              >
                <SignOut size={15} weight="bold" />
                Log out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
