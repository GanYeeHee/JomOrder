import Link from "next/link";
import {
  Storefront,
  WhatsappLogo,
  CookingPot,
  Gift,
  ArrowRight,
  Sparkle,
} from "@phosphor-icons/react/dist/ssr";
import { ThemeToggleButton, SoundToggleButton } from "@/components/theme-sound-controls";

const features = [
  {
    title: "Your Own Storefront",
    desc: "Get a shareable store link with your profile, menu and prices. Customers order in seconds — no app needed.",
    icon: Storefront,
    tone: "bg-violet-tint text-primary border-primary/20 dark:bg-[#251E3E] dark:text-[#C4B5FD]",
  },
  {
    title: "WhatsApp-Ready Orders",
    desc: "Every order lands in your dashboard AND in your WhatsApp — customers send you a tidy order summary with one tap.",
    icon: WhatsappLogo,
    tone: "bg-emerald-50 text-emerald-600 border-emerald-500/20 dark:bg-emerald-950/60 dark:text-emerald-400",
  },
  {
    title: "Daily Production Summary",
    desc: "Know exactly how many of each item to make today. No more scrolling through chats.",
    icon: CookingPot,
    tone: "bg-amber-50 text-amber-600 border-amber-500/20 dark:bg-amber-950/60 dark:text-amber-400",
  },
  {
    title: "Customer Loyalty Points",
    desc: "Registered customers earn points with every purchase — a simple way to keep them coming back.",
    icon: Gift,
    tone: "bg-sky-50 text-sky-600 border-sky-500/20 dark:bg-sky-950/60 dark:text-sky-400",
  },
];

export default function Home() {
  return (
    <main className="flex-1">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-line dark:border-[#202538] bg-surface/90 dark:bg-[#0E1118]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border-[1.5px] border-line-dark dark:border-[#283046] bg-violet-tint text-primary shadow-[2px_2px_0px_#18181b] dark:shadow-none">
              <Storefront size={18} weight="bold" />
            </span>
            <span className="text-lg font-extrabold tracking-tight text-ink">
              Jom<span className="text-primary">Order</span>
            </span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-2.5">
            <SoundToggleButton />
            <ThemeToggleButton />
            <Link href="/login" className="btn-outline px-4 py-2 text-xs sm:text-sm">
              Log in
            </Link>
            <Link href="/signup" className="btn-primary px-4 py-2 text-xs sm:text-sm">
              Get started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-6 pb-16 pt-12 text-center md:pt-20">
        <div className="badge-outline mx-auto mb-5 inline-flex px-4 py-1.5 text-xs uppercase tracking-wider">
          <Sparkle size={14} weight="fill" className="text-primary" />
          <span>For Malaysian Home-Based Food Sellers</span>
        </div>
        <h1 className="font-serif-display mx-auto max-w-3xl text-5xl font-bold leading-tight tracking-tight text-ink md:text-7xl">
          Your home food business,{" "}
          <span className="text-primary">organised.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-base text-muted sm:text-lg">
          Stop chasing orders across WhatsApp chats. JomOrder gives you your own
          online store, tidy orders, and a daily production list — in minutes.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
          <Link
            href="/signup?role=merchant"
            className="btn-primary px-7 py-3.5 text-base"
          >
            Open your store — free
            <ArrowRight size={18} weight="bold" />
          </Link>
          <Link
            href="/signup?role=customer"
            className="btn-outline px-7 py-3.5 text-base"
          >
            I&apos;m here to order
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto grid max-w-6xl gap-4 px-6 pb-20 md:grid-cols-2">
        {features.map((f) => {
          const Icon = f.icon;
          return (
            <div key={f.title} className="neo-card neo-card-interactive p-6">
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${f.tone}`}
              >
                <Icon size={24} weight="bold" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-ink">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                {f.desc}
              </p>
            </div>
          );
        })}
      </section>

      {/* How it works */}
      <section className="border-y border-line-dark dark:border-[#202538] bg-violet-tint/70 dark:bg-[#131622] py-16">
        <div className="mx-auto max-w-6xl px-6">
          <p className="text-center text-[11px] font-bold uppercase tracking-widest text-primary">
            Workflow
          </p>
          <h2 className="font-serif-display mt-2 text-center text-3xl font-bold text-ink sm:text-4xl">
            How it works
          </h2>
          <div className="mt-12 grid gap-6 md:grid-cols-4">
            {[
              [
                "01",
                "Register & create your store",
                "Add your business name, WhatsApp number and branding.",
              ],
              [
                "02",
                "Add your products",
                "Kuih, cakes, catering — with photos and prices.",
              ],
              [
                "03",
                "Share your store link",
                "Post it in WhatsApp. Customers browse and order directly.",
              ],
              [
                "04",
                "Manage orders & production",
                "Confirm orders, track payments, see today's production list.",
              ],
            ].map(([n, t, d]) => (
              <div key={n} className="neo-card p-5 text-left">
                <span className="font-tabular inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line-dark dark:border-violet-500/40 bg-primary text-xs font-extrabold text-white">
                  {n}
                </span>
                <h3 className="mt-4 text-sm font-bold text-ink">{t}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="py-8 text-center text-xs font-medium text-muted">
        JomOrder — Built for Malaysian home-based food businesses
      </footer>
    </main>
  );
}
