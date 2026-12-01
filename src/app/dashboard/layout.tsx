export const instant = false;

import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SignOutButton } from "./signout";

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

  const nav = [
    { href: "/dashboard", label: "Overview", icon: "📊" },
    { href: "/dashboard/orders", label: "Orders", icon: "🧾" },
    { href: "/dashboard/products", label: "Products", icon: "🥧" },
    { href: "/dashboard/customers", label: "Customers", icon: "👥" },
    { href: "/dashboard/production", label: "Production", icon: "🍳" },
    { href: "/dashboard/ai-parser", label: "AI Assistant", icon: "✨" },
    { href: "/dashboard/settings", label: "Settings", icon: "⚙️" },
  ];

  return (
    <div className="flex min-h-screen flex-1 flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="flex flex-col border-b-2 border-ink bg-surface md:w-64 md:border-b-0 md:border-r-2">
        <div className="px-5 py-4">
          <Link href="/" className="text-lg font-extrabold tracking-tight text-ink">
            Jom<span className="text-primary">Order</span>
          </Link>
          <p className="font-tabular mt-1 truncate text-sm text-muted">
            {business?.name ?? "Set up your store"}
          </p>
        </div>
        <nav className="flex gap-2 overflow-x-auto px-3 pb-3 md:flex-col md:overflow-visible">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="flex shrink-0 items-center gap-2 rounded-[14px] border-2 border-transparent px-3 py-2 text-sm font-semibold text-ink hover:border-ink hover:bg-violet-tint"
            >
              <span>{n.icon}</span> {n.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto hidden px-3 py-4 md:block">
          {business?.published && business.slug && (
            <Link
              href={`/s/${business.slug}`}
              target="_blank"
              className="btn-outline w-full text-xs"
            >
              🔗 View my store
            </Link>
          )}
          <SignOutButton />
        </div>
      </aside>

      <main className="flex-1 bg-background px-4 py-6 md:px-8">{children}</main>
    </div>
  );
}
