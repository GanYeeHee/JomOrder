"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { AuthShell } from "@/components/auth-shell";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }
    const { data } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", (await supabase.auth.getUser()).data.user!.id)
      .single();
    const next = params.get("next");
    if (next) router.push(next);
    else router.push(data?.role === "merchant" ? "/dashboard" : "/account");
    router.refresh();
  }

  return (
    <AuthShell
      chip="Live order terminal"
      quote="Your store, powered wherever you are."
      quoteSub="Tidy online orders, one-tap WhatsApp summaries, loyalty points and daily production lists — built for Malaysian home food sellers."
    >
      <div className="mb-8 flex items-center justify-between">
        <Link href="/" className="text-xl font-extrabold tracking-tight text-ink">
          Jom<span className="text-primary">Order</span>
        </Link>
        <Link href="/" className="btn-outline px-3 py-1.5 text-xs">
          ← Home
        </Link>
      </div>

      <h1 className="font-serif-display text-3xl font-bold">Welcome back</h1>
      <p className="mt-1 text-sm text-muted">Sign in to your JomOrder account</p>

      <form onSubmit={handleSubmit} className="mt-7 space-y-4">
        <div>
          <label className="label" htmlFor="email">Email address</label>
          <input
            id="email" type="email" required className="input" value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@store.com"
          />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <label className="label" htmlFor="password">Password</label>
            <span className="cursor-pointer text-xs font-semibold text-primary">Forgot password?</span>
          </div>
          <input
            id="password" type="password" required className="input" value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </div>
        {error && <p className="text-sm font-semibold text-red-600">{error}</p>}
        <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-base">
          {loading ? "Signing in..." : "Sign In →"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Don&apos;t have an account yet?{" "}
        <Link href="/signup" className="font-bold text-primary hover:underline">
          Create an account
        </Link>
      </p>
      <p className="mt-8 flex items-center justify-center gap-1.5 text-xs font-semibold text-primary">
        🔒 Multi-Tenant RLS Secure Cloud
      </p>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="flex-1" />}>
      <LoginForm />
    </Suspense>
  );
}
