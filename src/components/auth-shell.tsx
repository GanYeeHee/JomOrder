import Link from "next/link";
import { Storefront } from "@phosphor-icons/react/dist/ssr";
import { ThemeToggleButton, SoundToggleButton } from "./theme-sound-controls";

export function AuthShell({
  chip,
  quote,
  quoteSub,
  children,
}: {
  chip: string;
  quote: string;
  quoteSub: string;
  children: React.ReactNode;
}) {
  return (
    <main className="relative grid min-h-screen flex-1 bg-background dark:bg-[#141312] lg:grid-cols-12">
      {/* Left Espresso Bistro hero panel */}
      <section className="relative hidden flex-col justify-between overflow-hidden bg-[#1E1D1B] p-10 text-white lg:col-span-7 lg:flex xl:p-14">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 20% 25%, rgba(109, 90, 230, 0.28), transparent 52%), radial-gradient(circle at 80% 75%, rgba(157, 139, 248, 0.16), transparent 50%)",
          }}
        />

        {/* Top brand mark */}
        <div className="relative z-10 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-[#9D8BF8]">
              <Storefront size={20} weight="bold" />
            </span>
            <span className="text-xl font-bold tracking-tight text-white">
              Jom<span className="text-[#9D8BF8]">Order</span>
            </span>
          </Link>
          <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white/80">
            Home-Food Cloud
          </span>
        </div>

        {/* Bottom-left editorial quote */}
        <div className="relative z-10 max-w-lg">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-violet-200">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#9D8BF8]" />
            <span>{chip}</span>
          </div>
          <h2 className="font-serif-display text-4xl font-medium leading-tight tracking-tight text-white xl:text-5xl">
            &ldquo;{quote}&rdquo;
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-stone-300">
            {quoteSub}
          </p>
        </div>

        <p className="relative z-10 text-xs text-stone-400">
          JomOrder — Built for Malaysian home-based food sellers &amp; pre-order kitchens
        </p>
      </section>

      {/* Right cardless form canvas */}
      <section className="flex flex-col justify-between px-6 py-8 sm:px-12 lg:col-span-5 lg:px-12 xl:px-16">
        <div className="flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2 lg:hidden">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border-[1.5px] border-line-dark bg-violet-tint text-primary">
              <Storefront size={18} weight="bold" />
            </span>
            <span className="text-lg font-extrabold tracking-tight text-ink">
              Jom<span className="text-primary">Order</span>
            </span>
          </Link>
          <div className="ml-auto flex items-center gap-2">
            <SoundToggleButton />
            <ThemeToggleButton />
          </div>
        </div>

        <div className="mx-auto my-auto w-full max-w-md py-8">{children}</div>

        <p className="text-center text-xs text-muted lg:text-left">
          Multi-Tenant RLS Secure Cloud · Powered by JomOrder
        </p>
      </section>
    </main>
  );
}
