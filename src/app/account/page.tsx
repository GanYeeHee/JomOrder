import Link from "next/link";
import { redirect } from "next/navigation";
import { Gift, Receipt, User, ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { createClient } from "@/lib/supabase/server";
import { formatRM } from "@/lib/utils";
import { CustomerSignOut } from "./signout";
import { PageHeader } from "@/components/page-header";
import { ThemeToggleButton, SoundToggleButton } from "@/components/theme-sound-controls";

export const instant = false; // auth shell: blocking render is correct here

export default async function AccountPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name, whatsapp_phone")
    .eq("id", user.id)
    .single();

  if (profile?.role === "merchant") redirect("/dashboard");

  const { data: orders } = await supabase
    .from("orders")
    .select("*, store:businesses(name, slug)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  const { data: memberships } = await supabase
    .from("customer_members")
    .select("points_balance, business:businesses(name, slug)")
    .eq("user_id", user.id);

  return (
    <main className="flex-1 px-4 py-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <PageHeader
          chip="Customer Account"
          title={profile?.full_name ?? "My Account"}
          subtitle={profile?.whatsapp_phone ?? ""}
          icon={<User size={18} weight="bold" />}
          actions={
            <div className="flex items-center gap-2">
              <SoundToggleButton />
              <ThemeToggleButton />
              <CustomerSignOut />
            </div>
          }
        />

        {/* Loyalty points */}
        <section>
          <div className="mb-3 flex items-center gap-2">
            <Gift size={16} weight="bold" className="text-primary" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted">
              Loyalty Points
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {memberships?.length === 0 && (
              <div className="neo-card col-span-full border-dashed p-6 text-center text-sm text-muted">
                Order from any store to start earning points.
              </div>
            )}
            {memberships?.map((m) => {
              const biz = m.business as unknown as
                | { name: string; slug: string }
                | undefined;
              return (
                <Link
                  key={biz?.slug}
                  href={`/s/${biz?.slug}`}
                  className="neo-card neo-card-interactive p-5"
                >
                  <p className="text-xs font-bold uppercase tracking-wider text-muted">
                    {biz?.name}
                  </p>
                  <p className="font-tabular mt-2 text-3xl font-extrabold text-primary">
                    {m.points_balance}{" "}
                    <span className="font-sans text-sm font-semibold text-muted">
                      pts
                    </span>
                  </p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Order history */}
        <section className="neo-card overflow-hidden p-0">
          <div className="flex items-center justify-between border-b-2 border-dashed border-line dark:border-[#242A3D] px-6 py-4">
            <div className="flex items-center gap-2">
              <Receipt size={18} weight="bold" className="text-primary" />
              <h2 className="font-serif-display text-xl font-bold text-ink">
                Order History
              </h2>
            </div>
            <span className="font-tabular text-xs font-bold text-muted">
              {orders?.length ?? 0} orders
            </span>
          </div>
          <div className="divide-y divide-line dark:divide-[#1E2333]">
            {orders?.length === 0 && (
              <p className="p-8 text-center text-sm text-muted">
                No orders yet.
              </p>
            )}
            {orders?.map((o) => (
              <Link
                key={o.id}
                href={`/s/${o.store!.slug}/order/${o.id}`}
                className="flex items-center justify-between gap-4 px-6 py-4 transition-colors hover:bg-violet-tint/50 dark:hover:bg-[#1C2030]"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-ink">
                    {o.store!.name} ·{" "}
                    <span className="font-tabular">{o.order_number}</span>
                  </p>
                  <p className="font-tabular mt-0.5 text-xs capitalize text-muted">
                    {o.pickup_date ?? o.created_at.slice(0, 10)} · {o.status}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="font-tabular text-sm font-extrabold text-ink">
                    {formatRM(o.total_amount)}
                  </span>
                  <ArrowRight size={14} weight="bold" className="text-muted" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
