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
        <Link href="/" className="text-xl font-bold tracking-tight text-primary">
          Jom<span className="text-accent">Order</span>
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
        <p className="mb-3 inline-block rounded-full bg-primary-soft px-4 py-1 text-sm font-medium text-primary">
          For Malaysian home-based food sellers 🇲🇾
        </p>
        <h1 className="mx-auto max-w-3xl text-4xl font-bold leading-tight tracking-tight md:text-6xl">
          Your home food business,{" "}
          <span className="text-primary">organised.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-lg text-muted">
          Stop chasing orders across WhatsApp chats. JomOrder gives you your own
          online store, tidy orders, and a daily production list — in minutes.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/signup?role=merchant" className="btn-primary px-6 py-3 text-base">
            Open your store — free
          </Link>
          <Link href="/signup?role=customer" className="btn-outline px-6 py-3 text-base">
            I&apos;m here to order
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto grid max-w-6xl gap-4 px-6 pb-20 md:grid-cols-2">
        {features.map((f) => (
          <div key={f.title} className="card">
            <div className="text-3xl">{f.icon}</div>
            <h3 className="mt-3 text-lg font-semibold">{f.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{f.desc}</p>
          </div>
        ))}
      </section>

      {/* How it works */}
      <section className="bg-primary-soft/60 py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-center text-3xl font-bold">How it works</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-4">
            {[
              ["1", "Register & create your store", "Add your business name, WhatsApp number and branding."],
              ["2", "Add your products", "Kuih, cakes, catering — with photos and prices."],
              ["3", "Share your store link", "Post it in WhatsApp. Customers browse and order directly."],
              ["4", "Manage orders & production", "Confirm orders, track payments, see today's production list."],
            ].map(([n, t, d]) => (
              <div key={n} className="text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-primary text-lg font-bold text-white">
                  {n}
                </div>
                <h3 className="mt-3 font-semibold">{t}</h3>
                <p className="mt-1 text-sm text-muted">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-line py-8 text-center text-sm text-muted">
        JomOrder — Built with ❤️ for home-based food businesses
      </footer>
    </main>
  );
}
