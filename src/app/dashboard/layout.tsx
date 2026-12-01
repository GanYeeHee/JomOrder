export const instant = false;

import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SignOutButton } from "./signout";
import { NavLink } from "@/components/nav-link";
import {
  SquaresFour,
  Receipt,
  Basket,
  Users,
  CookingPot,
  Sparkle,
  GearSix,
} from "@phosphor-icons/react/dist/ssr";

export default async function DashboardLayout({
  children,
}: LayoutProps<"/dashboard">) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "merchant") redirect("/account");

  const { data: business } = await supabase
    .from("businesses")
    .select("id, name, slug, published")
    .eq("owner_id", user.id)
    .maybeSingle();

  return (
    <div className="flex min-h-screen flex-1 flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="flex flex-col border-b-2 border-ink bg-background md:w-64 md:border-b-0 md:border-r-2">
        {/* Brand */}
        <div className="px-5 pb-4 pt-5">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-ink bg-violet-tint text-lg shadow-[2px_2px_0px_#18181b]">
              🛍️
            </span>
            <span className="text-lg font-extrabold tracking-tight text-ink">
              Jom<span className="text-primary">Order</span>
              <span className="text-primary">·</span>
            </span>
          </Link>
        </div>

        {/* Store context */}
        <div className="mx-4 rounded-2xl border-2 border-ink bg-surface px-4 py-3 shadow-[2.5px_2.5px_0px_#18181b]">
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
            My Store
          </p>
          <p className="mt-0.5 truncate text-sm font-bold text-ink">
            {business?.name ?? "Set up your store"}
          </p>
        </div>

        {/* Nav */}
        <p className="mt-6 px-6 text-[11px] font-bold uppercase tracking-wider text-muted">
          Workspace
        </p>
        <nav className="mt-2 flex gap-1.5 overflow-x-auto px-4 pb-3 md:flex-col md:overflow-visible">
          <NavLink href="/dashboard" label="Dashboard" icon={<SquaresFour weight="bold" />} />
          <NavLink href="/dashboard/orders" label="Orders" icon={<Receipt weight="bold" />} />
          <NavLink href="/dashboard/products" label="Products" icon={<Basket weight="bold" />} />
          <NavLink href="/dashboard/customers" label="Customers" icon={<Users weight="bold" />} />
        </nav>

        <p className="mt-4 px-6 text-[11px] font-bold uppercase tracking-wider text-muted">
          Operations
        </p>
        <nav className="mt-2 flex gap-1.5 overflow-x-auto px-4 pb-3 md:flex-col md:overflow-visible">
          <NavLink href="/dashboard/production" label="Production" icon={<CookingPot weight="bold" />} />
          <NavLink href="/dashboard/ai-parser" label="AI Assistant" icon={<Sparkle weight="bold" />} />
          <NavLink href="/dashboard/settings" label="Settings" icon={<GearSix weight="bold" />} />
        </nav>

        {/* Bottom user card */}
        <div className="mt-auto hidden px-4 pb-5 md:block">
          {business?.published && business.slug && (
            <Link
              href={`/s/${business.slug}`}
              target="_blank"
              className="mb-2 flex items-center justify-center gap-1.5 rounded-full border-2 border-ink bg-surface px-4 py-2 text-xs font-bold text-ink shadow-[2px_2px_0px_#18181b] transition-all hover:-translate-y-px hover:shadow-[3px_3px_0px_#18181b] active:translate-y-0.5 active:shadow-[1px_1px_0px_#18181b]"
            >
              🔗 View my store
            </Link>
          )}
          <div className="flex items-center justify-between rounded-2xl border-2 border-ink bg-surface px-3.5 py-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-tint text-xs font-extrabold text-primary">
                {(profile?.full_name ?? "J")[0].toUpperCase()}
              </span>
              <div>
                <p className="max-w-24 truncate text-xs font-bold">{profile?.full_name ?? "Merchant"}</p>
                <p className="text-[10px] text-muted">Merchant</p>
              </div>
            </div>
            <SignOutButton compact />
          </div>
        </div>
      </aside>

      {/* Top bar (mobile) */}
      <div className="hidden">{children}</div>

      <main className="flex-1 bg-background px-4 py-6 md:px-8 md:py-8">{children}</main>
    </div>
  );
}
