"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "@phosphor-icons/react";
import { createClient } from "@/lib/supabase/client";
import { slugify } from "@/lib/utils";
import { sounds } from "@/utils/audio";

export function OnboardingForm() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    slug: "",
    whatsapp: "",
    description: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const set =
    (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({
        ...f,
        [k]: e.target.value,
        ...(k === "name" && !f.slug ? { slug: slugify(e.target.value) } : {}),
      }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    sounds.playTap();
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    let slug = form.slug;
    const { data: clash } = await supabase
      .from("businesses")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();
    if (clash) slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;

    const { error } = await supabase.from("businesses").insert({
      owner_id: user.id,
      name: form.name,
      slug,
      whatsapp_phone: form.whatsapp,
      description: form.description || null,
    });
    if (error) {
      sounds.playWarning();
      setError(error.message);
      setLoading(false);
      return;
    }
    sounds.playCheckoutSuccess();
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="neo-card mt-6 space-y-4 p-6">
      <div>
        <label className="label" htmlFor="name">
          Business name
        </label>
        <input
          id="name"
          required
          className="input"
          value={form.name}
          onChange={set("name")}
          placeholder="Aisyah's Kuih"
        />
      </div>
      <div>
        <label className="label" htmlFor="slug">
          Store link
        </label>
        <div className="flex items-center gap-1.5 rounded-xl border-[1.5px] border-line dark:border-[#283046] bg-surface-soft dark:bg-[#10131D] px-3.5 py-2.5">
          <span className="font-tabular shrink-0 text-xs font-bold text-muted">
            /s/
          </span>
          <input
            id="slug"
            required
            className="font-tabular w-full bg-transparent text-sm text-ink outline-none"
            value={form.slug}
            onChange={set("slug")}
            placeholder="aisyahs-kuih"
          />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="wa">
          WhatsApp number (order notifications)
        </label>
        <input
          id="wa"
          required
          className="input font-tabular"
          value={form.whatsapp}
          onChange={set("whatsapp")}
          placeholder="012-345 6789"
        />
      </div>
      <div>
        <label className="label" htmlFor="desc">
          Description (optional)
        </label>
        <textarea
          id="desc"
          className="input min-h-20"
          value={form.description}
          onChange={set("description")}
          placeholder="Homemade traditional kuih, fresh daily."
        />
      </div>
      {error && (
        <p className="text-sm font-semibold text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading ? "Creating..." : "Create store"}
        {!loading && <ArrowRight size={16} weight="bold" />}
      </button>
    </form>
  );
}
