"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Storefront,
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeSlash,
} from "@phosphor-icons/react";
import { createClient } from "@/lib/supabase/client";
import { AuthShell } from "@/components/auth-shell";
import { sounds } from "@/utils/audio";

function SignupForm() {
  const router = useRouter();
  const params = useSearchParams();
  const nextParam = params.get("next");
  const isStoreRedirect = Boolean(nextParam?.startsWith("/s/"));

  const [role, setRole] = useState<"merchant" | "customer">(
    params.get("role") === "merchant" ? "merchant" : "customer",
  );
  const [form, setForm] = useState({
    fullName: "",
    whatsapp: "",
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const set =
    (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    sounds.playTap();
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
        emailRedirectTo: nextParam
          ? `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextParam)}`
          : `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      sounds.playWarning();
      setError(error.message);
      setLoading(false);
      return;
    }
    sounds.playCheckoutSuccess();
    if (data.session) {
      if (role === "merchant") {
        router.replace("/dashboard/onboarding");
      } else {
        router.replace(nextParam || "/account");
      }
    } else {
      setError(null);
      setLoading(false);
      alert("Check your email to confirm your account, then log in.");
      router.push(
        nextParam
          ? `/login?role=${role}&next=${encodeURIComponent(nextParam)}`
          : `/login?role=${role}`,
      );
    }
  }

  return (
    <AuthShell
      chip="New store setup"
      quote="From WhatsApp chaos to a proper order book."
      quoteSub="Register once, get your own storefront link, and let every customer order land neatly in your dashboard — and in your WhatsApp."
    >
      <div className="mb-6 flex items-center justify-between">
        <span className="badge-outline text-[11px] uppercase tracking-wider">
          Register
        </span>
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
        Create your account
      </h1>

      <div className="mt-5 grid grid-cols-2 gap-3">
        {(
          [
            ["merchant", "I'm a seller", Storefront],
            ["customer", "I'm a customer", ShoppingBag],
          ] as const
        ).map(([r, label, Icon]) => (
          <button
            key={r}
            type="button"
            onClick={() => {
              sounds.playTap();
              setRole(r);
            }}
            className={`touch-target-min flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-bold transition-[transform,box-shadow,background-color,border-color,color] cursor-pointer ${
              role === r
                ? "nav-active"
                : "border border-line dark:border-[#283046] bg-surface-soft dark:bg-[#161A26] text-muted hover:text-ink"
            }`}
          >
            <Icon size={17} weight={role === r ? "fill" : "bold"} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="label" htmlFor="fullName">
            Full name
          </label>
          <input
            id="fullName"
            required
            className="input"
            value={form.fullName}
            onChange={set("fullName")}
            placeholder="Aisyah Binti Ali"
          />
        </div>
        <div>
          <label className="label" htmlFor="whatsapp">
            WhatsApp number
          </label>
          <input
            id="whatsapp"
            required
            className="input font-tabular"
            value={form.whatsapp}
            onChange={set("whatsapp")}
            placeholder="012-345 6789"
          />
        </div>
        <div>
          <label className="label" htmlFor="email">
            Email address
          </label>
          <input
            id="email"
            type="email"
            required
            className="input"
            value={form.email}
            onChange={set("email")}
            placeholder="name@store.com"
          />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <label className="label" htmlFor="password">
              Password
            </label>
            <span className="text-[11px] font-medium text-muted">
              Min. 6 characters
            </span>
          </div>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              required
              minLength={6}
              className="input pr-11"
              value={form.password}
              onChange={set("password")}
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
            ? "Creating account..."
            : role === "merchant"
              ? "Create my store"
              : "Create account"}
          {!loading && <ArrowRight size={16} weight="bold" />}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link
          href={
            nextParam
              ? `/login?role=${role}&next=${encodeURIComponent(nextParam)}`
              : `/login?role=${role}`
          }
          className="font-bold text-primary hover:underline"
        >
          Sign in
        </Link>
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
