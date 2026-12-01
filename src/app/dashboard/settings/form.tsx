"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Business } from "@/lib/types";

export function SettingsForm({ business }: { business: Business }) {
  const router = useRouter();
  const supabase = createClient();
  const [form, setForm] = useState({
    name: business.name,
    description: business.description ?? "",
    whatsapp: business.whatsapp_phone,
    published: business.published,
  });
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const storeUrl = `${origin}/s/${business.slug}`;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setSaved(false);
    await supabase
      .from("businesses")
      .update({
        name: form.name,
        description: form.description || null,
        whatsapp_phone: form.whatsapp,
        published: form.published,
      })
      .eq("id", business.id);
    setLoading(false);
    setSaved(true);
    router.refresh();
  }

  async function copyLink() {
    await navigator.clipboard.writeText(storeUrl);
    alert("Store link copied!");
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold">Store settings</h1>

      {/* Share link */}
      <div className="card mt-5">
        <p className="text-sm font-medium">Your store link</p>
        <div className="mt-2 flex gap-2">
          <input readOnly value={storeUrl} className="input flex-1 text-xs" />
          <button onClick={copyLink} className="btn-outline shrink-0">
            Copy
          </button>
        </div>
        <p className="mt-2 text-xs text-muted">
          Share this in your WhatsApp status, groups, or Instagram bio.
        </p>
      </div>

      <form onSubmit={save} className="card mt-4 space-y-4">
        <div>
          <label className="label">Business name</label>
          <input required className="input" value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
        </div>
        <div>
          <label className="label">Description</label>
          <textarea className="input min-h-20" value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
        </div>
        <div>
          <label className="label">WhatsApp number (receives order notifications)</label>
          <input required className="input" value={form.whatsapp}
            onChange={(e) => setForm((f) => ({ ...f, whatsapp: e.target.value }))} />
        </div>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={form.published}
            onChange={(e) => setForm((f) => ({ ...f, published: e.target.checked }))} />
          Store is published (visible to customers)
        </label>
        {saved && <p className="text-sm text-green-700">Saved ✓</p>}
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? "Saving..." : "Save settings"}
        </button>
      </form>
    </div>
  );
}
