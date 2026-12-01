"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeSlash, ArrowRight, ArrowLeft } from "@phosphor-icons/react";
import { createClient } from "@/lib/supabase/client";
import { AuthShell } from "@/components/auth-shell";
import { sounds } from "@/utils/audio";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    sounds.playTap();
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const { data: authData, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !authData.user) {
      sounds.playWarning();
      setError(error?.message ?? "Sign in failed");
      setLoading(false);
      return;
    }
    sounds.playCheckoutSuccess();
    const { data } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", authData.user.id)
      .single();
    const next = params.get("next");
    if (next) router.replace(next);
    else router.replace(data?.role === "merchant" ? "/dashboard" : "/account");
  }

  return (
    <AuthShell
      chip="Live order terminal"
      quote="Your store, powered wherever you are."
      quoteSub="Tidy online orders, one-tap WhatsApp summaries, loyalty points and daily production lists — built for Malaysian home food sellers."
    >
      <div className="mb-6 flex items-center justify-between">
        <span className="badge-outline text-[11px] uppercase tracking-wider">
          Sign In
        </span>
        <Link
          href="/"
          onClick={() => sounds.playTap()}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-muted hover:text-primary transition-colors"
        >
          <ArrowLeft size={14} weight="bold" />
          Home
        </Link>
      </div>

      <h1 className="font-serif-display text-3xl font-bold text-ink">
        Welcome back
      </h1>
      <p className="mt-1 text-sm text-muted">
        Sign in to your JomOrder workspace
      </p>

      <form onSubmit={handleSubmit} className="mt-7 space-y-4">
        <div>
          <label className="label" htmlFor="email">
            Email address
          </label>
          <input
            id="email"
            type="email"
            required
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@store.com"
          />
        </div>
        <div>
          <label className="label" htmlFor="password">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              required
              className="input pr-11"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink cursor-pointer"
            >
              {showPassword ? <EyeSlash size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>
        {error && (
          <div className="rounded-xl border border-red-300 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-xs font-semibold text-red-600 dark:text-red-400">
            {error}
          </div>
        )}
        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full py-3.5 text-sm"
        >
          {loading ? "Signing in..." : "Sign In"}
          {!loading && <ArrowRight size={16} weight="bold" />}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Don&apos;t have an account yet?{" "}
        <Link href="/signup" className="font-bold text-primary hover:underline">
          Create an account
        </Link>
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
