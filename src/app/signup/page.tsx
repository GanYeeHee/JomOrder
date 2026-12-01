"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { AuthShell } from "@/components/auth-shell";

function SignupForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [role, setRole] = useState<"merchant" | "customer">(
    params.get("role") === "merchant" ? "merchant" : "customer",
  );
  const [form, setForm] = useState({
    fullName: "",
    whatsapp: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: {
          role,
          full_name: form.fullName,
          whatsapp_phone: form.whatsapp,
        },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }
    if (data.session) {
      router.push(role === "merchant" ? "/dashboard/onboarding" : "/account");
      router.refresh();
    } else {
      setError(null);
      setLoading(false);
      alert("Check your email to confirm your account, then log in.");
      router.push("/login");
    }
  }

  return (
    <AuthShell
      chip="New store setup"
      quote="From WhatsApp chaos to a proper order book."
      quoteSub="Register once, get your own storefront link, and let every customer order land neatly in your dashboard — and in your WhatsApp."
    >
      <div className="mb-8 flex items-center justify-between">
        <Link href="/" className="text-xl font-extrabold tracking-tight text-ink">
          Jom<span className="text-primary">Order</span>
        </Link>
        <Link href="/" className="btn-outline px-3 py-1.5 text-xs">
          ← Home
        </Link>
      </div>

      <h1 className="font-serif-display text-3xl font-bold">Create your account</h1>

      <div className="mt-6 grid grid-cols-2 gap-3">
        {(
          [
            ["merchant", "🏪 I'm a seller"],
            ["customer", "🛒 I'm a customer"],
          ] as const
        ).map(([r, label]) => (
          <button
            key={r}
            type="button"
            onClick={() => setRole(r)}
            className={`touch-target-min rounded-2xl px-3 py-3 text-sm font-bold transition-all ${
              role === r
                ? "border-2 border-ink bg-violet-tint shadow-[2.5px_2.5px_0px_#18181b]"
                : "border-2 border-transparent bg-surface-soft text-muted hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="label" htmlFor="fullName">Full name</label>
          <input id="fullName" required className="input" value={form.fullName} onChange={set("fullName")} placeholder="Aisyah Binti Ali" />
        </div>
        <div>
          <label className="label" htmlFor="whatsapp">WhatsApp number</label>
          <input id="whatsapp" required className="input" value={form.whatsapp} onChange={set("whatsapp")} placeholder="012-345 6789" />
        </div>
        <div>
          <label className="label" htmlFor="email">Email address</label>
          <input id="email" type="email" required className="input" value={form.email} onChange={set("email")} placeholder="name@store.com" />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <label className="label" htmlFor="password">Password</label>
            <span className="text-xs text-muted">Min. 6 characters</span>
          </div>
          <input id="password" type="password" required minLength={6} className="input" value={form.password} onChange={set("password")} placeholder="••••••••" />
        </div>
        {error && <p className="text-sm font-semibold text-red-600">{error}</p>}
        <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-base">
          {loading ? "Creating account..." : role === "merchant" ? "Create my store →" : "Create account →"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-primary hover:underline">
          Sign in
        </Link>
      </p>
      <p className="mt-8 flex items-center justify-center gap-1.5 text-xs font-semibold text-primary">
        🔒 Multi-Tenant RLS Secure Cloud
      </p>
    </AuthShell>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<main className="flex-1" />}>
      <SignupForm />
    </Suspense>
  );
}
