import Link from "next/link";

const features = [
  {
    title: "Your Own Storefront",
    desc: "Get a shareable store link with your profile, menu and prices. Customers order in seconds — no app needed.",
    icon: "🏪",
  },
  {
    title: "WhatsApp-Ready Orders",
    desc: "Every order lands in your dashboard AND in your WhatsApp — customers send you a tidy order summary with one tap.",
    icon: "💬",
  },
  {
    title: "Daily Production Summary",
    desc: "Know exactly how many of each item to make today. No more scrolling through chats.",
    icon: "📊",
  },
  {
    title: "Customer Loyalty Points",
    desc: "Registered customers earn points with every purchase — a simple way to keep them coming back.",
    icon: "🎁",
  },
];

export default function Home() {
  return (
    <main className="flex-1">
      {/* Nav */}
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link href="/" className="text-xl font-extrabold tracking-tight text-ink">
          Jom<span className="text-primary">Order</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/login" className="btn-outline">
            Log in
          </Link>
          <Link href="/signup" className="btn-primary">
            Get started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-6 pb-16 pt-10 text-center md:pt-20">
        <p className="badge-outline mx-auto mb-5 inline-flex px-4 py-1.5 text-sm">
          For Malaysian home-based food sellers 🇲🇾
        </p>
        <h1 className="font-serif-display mx-auto max-w-3xl text-5xl font-bold leading-tight md:text-7xl">
          Your home food business,{" "}
          <span className="text-primary">organised.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-muted">
          Stop chasing orders across WhatsApp chats. JomOrder gives you your own
          online store, tidy orders, and a daily production list — in minutes.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <Link href="/signup?role=merchant" className="btn-primary touch-target-min px-8 text-base">
            Open your store — free
          </Link>
          <Link href="/signup?role=customer" className="btn-outline px-8 text-base">
            I&apos;m here to order
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto grid max-w-6xl gap-5 px-6 pb-20 md:grid-cols-2">
        {features.map((f) => (
          <div key={f.title} className="neo-card neo-card-interactive p-6">
            <div className="badge-outline flex h-14 w-14 items-center justify-center rounded-2xl text-3xl">
              {f.icon}
            </div>
            <h3 className="mt-4 text-lg font-bold">{f.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{f.desc}</p>
          </div>
        ))}
      </section>

      {/* How it works */}
      <section className="border-y-2 border-ink bg-violet-tint py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="font-serif-display text-center text-4xl font-bold">
            How it works
          </h2>
          <div className="mt-12 grid gap-8 md:grid-cols-4">
            {[
              ["1", "Register & create your store", "Add your business name, WhatsApp number and branding."],
              ["2", "Add your products", "Kuih, cakes, catering — with photos and prices."],
              ["3", "Share your store link", "Post it in WhatsApp. Customers browse and order directly."],
              ["4", "Manage orders & production", "Confirm orders, track payments, see today's production list."],
            ].map(([n, t, d]) => (
              <div key={n} className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border-2 border-ink bg-primary text-lg font-extrabold text-white shadow-[2.5px_2.5px_0px_#18181b]">
                  {n}
                </div>
                <h3 className="mt-4 font-bold">{t}</h3>
                <p className="mt-1.5 text-sm text-muted">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="py-8 text-center text-sm text-muted">
        JomOrder — Built with ❤️ for home-based food businesses
      </footer>
    </main>
  );
}
