"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Eye,
  EyeSlash,
  ArrowRight,
  ArrowLeft,
  Storefront,
  ShoppingBag,
} from "@phosphor-icons/react";
import { createClient } from "@/lib/supabase/client";
import { AuthShell } from "@/components/auth-shell";
import { sounds } from "@/utils/audio";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const nextParam = params.get("next");
  const isStoreRedirect = Boolean(nextParam?.startsWith("/s/"));

  const [roleTab, setRoleTab] = useState<"merchant" | "customer">(
    params.get("role") === "merchant"
      ? "merchant"
      : isStoreRedirect
        ? "customer"
        : "merchant",
  );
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
    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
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

    if (nextParam) {
      router.replace(nextParam);
    } else {
      router.replace(data?.role === "merchant" ? "/dashboard" : "/account");
    }
  }

  const signupHref = nextParam
    ? `/signup?role=${roleTab}&next=${encodeURIComponent(nextParam)}`
    : `/signup?role=${roleTab}`;

  return (
    <AuthShell
      chip={roleTab === "merchant" ? "Seller Portal" : "Customer Member"}
      quote={
        roleTab === "merchant"
          ? "Your store, powered wherever you are."
          : "Order faster, earn points every time."
      }
      quoteSub={
        roleTab === "merchant"
          ? "Tidy online orders, one-tap WhatsApp summaries, loyalty points and daily production lists — built for Malaysian home food sellers."
          : "Sign in once to auto-fill your details, track your orders, and earn & redeem loyalty points at every JomOrder store."
      }
    >
      <div className="mb-6 flex items-center justify-between">
        <span className="badge-editorial">Sign In</span>
        <Link
          href={nextParam || "/"}
          onClick={() => sounds.playTap()}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-muted hover:text-primary transition-colors"
        >
          <ArrowLeft size={14} weight="bold" />
          {isStoreRedirect ? "Back to Store" : "Home"}
        </Link>
      </div>

      <h1 className="font-serif-display text-3xl font-bold text-ink">
        Welcome back
      </h1>
      <p className="mt-1 text-sm text-muted">
        {roleTab === "merchant"
          ? "Sign in to manage your store & orders"
          : "Sign in to your customer member account"}
      </p>

      {/* Seller vs Customer Switcher */}
      <div className="mt-5 grid grid-cols-2 gap-3">
        {(
          [
            ["merchant", "I'm a Seller", Storefront],
            ["customer", "I'm a Customer", ShoppingBag],
          ] as const
        ).map(([r, label, Icon]) => (
          <button
            key={r}
            type="button"
            onClick={() => {
              sounds.playTap();
              setRoleTab(r);
            }}
            className={`touch-target-min flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition-all cursor-pointer ${
              roleTab === r
                ? "nav-active"
                : "border border-line dark:border-[#283046] bg-surface-soft dark:bg-[#161A26] text-muted hover:text-ink"
            }`}
          >
            <Icon size={16} weight={roleTab === r ? "fill" : "bold"} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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
          {loading
            ? "Signing in..."
            : roleTab === "merchant"
              ? "Sign In to Store"
              : "Sign In as Member"}
          {!loading && <ArrowRight size={16} weight="bold" />}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Don&apos;t have an account yet?{" "}
        <Link
          href={signupHref}
          className="font-bold text-primary hover:underline"
        >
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
