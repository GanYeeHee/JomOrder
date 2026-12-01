"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GearSix, Copy, Check } from "@phosphor-icons/react";
import { createClient } from "@/lib/supabase/client";
import type { Business } from "@/lib/types";
import { PageHeader } from "@/components/page-header";
import { sounds } from "@/utils/audio";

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
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const storeUrl = `${origin}/s/${business.slug}`;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    sounds.playTap();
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
    sounds.playCheckoutSuccess();
    router.refresh();
  }

  async function copyLink() {
    sounds.playTap();
    await navigator.clipboard.writeText(storeUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        chip="Configuration"
        title="Store Settings"
        subtitle="Manage your storefront link, WhatsApp number, and visibility"
        icon={<GearSix size={18} weight="bold" />}
      />

      {/* Share link */}
      <div className="card-soft p-6">
        <p className="label">Your store link</p>
        <div className="mt-1 flex gap-2">
          <input
            readOnly
            value={storeUrl}
            className="input font-tabular flex-1 text-xs"
          />
          <button
            type="button"
            onClick={copyLink}
            className="btn-outline shrink-0 text-xs"
          >
            {copied ? (
              <>
                <Check size={14} weight="bold" className="text-emerald-500" />
                Copied
              </>
            ) : (
              <>
                <Copy size={14} weight="bold" />
                Copy
              </>
            )}
          </button>
        </div>
        <p className="mt-2 text-xs text-muted">
          Share this in your WhatsApp status, groups, or Instagram bio.
        </p>
      </div>

      <form onSubmit={save} className="neo-card space-y-4 p-6">
        <div>
          <label className="label">Business name</label>
          <input
            required
            className="input"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
        </div>
        <div>
          <label className="label">Description</label>
          <textarea
            className="input min-h-20"
            value={form.description}
            onChange={(e) =>
              setForm((f) => ({ ...f, description: e.target.value }))
            }
          />
        </div>
        <div>
          <label className="label">
            WhatsApp number (receives order notifications)
          </label>
          <input
            required
            className="input font-tabular"
            value={form.whatsapp}
            onChange={(e) =>
              setForm((f) => ({ ...f, whatsapp: e.target.value }))
            }
          />
        </div>
        <label className="flex items-center gap-2.5 text-sm font-semibold text-ink cursor-pointer">
          <input
            type="checkbox"
            className="h-4 w-4 accent-primary"
            checked={form.published}
            onChange={(e) =>
              setForm((f) => ({ ...f, published: e.target.checked }))
            }
          />
          Store is published (visible to customers)
        </label>
        {saved && (
          <p className="flex items-center gap-1.5 text-sm font-bold text-emerald-600 dark:text-emerald-400">
            <Check size={15} weight="bold" />
            Settings saved
          </p>
        )}
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? "Saving..." : "Save settings"}
        </button>
      </form>
    </div>
  );
}
