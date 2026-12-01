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
    <main className="relative grid min-h-screen flex-1 bg-background dark:bg-[#0E1118] lg:grid-cols-12">
      {/* Left atmospheric hero panel (TAPAU POS / GanSpace style) */}
      <section className="relative hidden flex-col justify-between overflow-hidden bg-[#0E1118] p-10 text-white lg:col-span-7 lg:flex xl:p-14">
        {/* Subtle luminous violet & emerald ambient gradients */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 20% 25%, rgba(112, 71, 235, 0.38), transparent 52%), radial-gradient(circle at 80% 75%, rgba(139, 92, 246, 0.22), transparent 50%)",
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.18) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        {/* Top brand mark */}
        <div className="relative z-10 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-violet-300 backdrop-blur-md">
              <Storefront size={20} weight="bold" />
            </span>
            <span className="text-xl font-extrabold tracking-tight text-white">
              Jom<span className="text-[#A78BFA]">Order</span>
            </span>
          </Link>
          <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white/80 backdrop-blur-md">
            Home-Food Cloud
          </span>
        </div>

        {/* Bottom-left editorial quote (TAPAU POS LoginView style) */}
        <div className="relative z-10 max-w-lg">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/50 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-emerald-300 backdrop-blur-md">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            <span>{chip}</span>
          </div>
          <h2 className="font-serif-display text-4xl font-bold leading-tight tracking-tight text-white xl:text-[42px]">
            &ldquo;{quote}&rdquo;
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
            {quoteSub}
          </p>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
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
