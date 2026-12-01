
"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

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
    // If email confirmation is disabled, user is signed in immediately.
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
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="card w-full max-w-md">
        <h1 className="text-2xl font-bold">Create your account</h1>
        <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-primary-soft p-1">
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
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                role === r ? "bg-primary text-white" : "text-ink hover:opacity-70"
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
            <label className="label" htmlFor="email">Email</label>
            <input id="email" type="email" required className="input" value={form.email} onChange={set("email")} placeholder="you@example.com" />
          </div>
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input id="password" type="password" required minLength={6} className="input" value={form.password} onChange={set("password")} placeholder="At least 6 characters" />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? "Creating account..." : role === "merchant" ? "Create my store" : "Create account"}
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-muted">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-primary hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </main>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<main className="flex-1" />}>
      <SignupForm />
    </Suspense>
  );
}
