"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  GearSix,
  Copy,
  Check,
  UploadSimple,
  Image as ImageIcon,
  Trash,
  Storefront,
  Gift,
  QrCode,
} from "@phosphor-icons/react";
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
    points_rate: String(business.points_rate ?? 1),
    redeem_points_per_rm: String(business.redeem_points_per_rm ?? 20),
    min_redeem_points: String(business.min_redeem_points ?? 20),
    bank_name: business.bank_name ?? "",
    bank_account_no: business.bank_account_no ?? "",
    bank_account_name: business.bank_account_name ?? "",
  });

  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [qrFile, setQrFile] = useState<File | null>(null);
  const [logoUrl, setLogoUrl] = useState<string | null>(business.logo_url);
  const [coverUrl, setCoverUrl] = useState<string | null>(business.cover_url);
  const [qrUrl, setQrUrl] = useState<string | null>(business.qr_url ?? null);
  const [logoPreview, setLogoPreview] = useState<string | null>(
    business.logo_url,
  );
  const [coverPreview, setCoverPreview] = useState<string | null>(
    business.cover_url,
  );
  const [qrPreview, setQrPreview] = useState<string | null>(
    business.qr_url ?? null,
  );

  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const storeUrl = `${origin}/s/${business.slug}`;

  useEffect(() => {
    if (!logoFile) return;
    const url = URL.createObjectURL(logoFile);
    setLogoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [logoFile]);

  useEffect(() => {
    if (!coverFile) return;
    const url = URL.createObjectURL(coverFile);
    setCoverPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [coverFile]);

  useEffect(() => {
    if (!qrFile) return;
    const url = URL.createObjectURL(qrFile);
    setQrPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [qrFile]);

  async function uploadAsset(
    file: File,
    kind: "logo" | "cover" | "qr",
  ): Promise<string> {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const ext = file.name.split(".").pop() || "png";
    const path = `${user!.id}/store-${kind}.${ext}`;
    const { error: upErr } = await supabase.storage
      .from("jomorder")
      .upload(path, file, { upsert: true });
    if (upErr) throw upErr;
    const { data } = supabase.storage.from("jomorder").getPublicUrl(path);
    return `${data.publicUrl}?t=${Date.now()}`;
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    sounds.playTap();
    setLoading(true);
    setSaved(false);
    setError(null);

    try {
      let nextLogo = logoUrl;
      let nextCover = coverUrl;
      let nextQr = qrUrl;

      if (logoFile) {
        nextLogo = await uploadAsset(logoFile, "logo");
        setLogoUrl(nextLogo);
        setLogoFile(null);
      }
      if (coverFile) {
        nextCover = await uploadAsset(coverFile, "cover");
        setCoverUrl(nextCover);
        setCoverFile(null);
      }
      if (qrFile) {
        nextQr = await uploadAsset(qrFile, "qr");
        setQrUrl(nextQr);
        setQrFile(null);
      }

      const { error: dbErr } = await supabase
        .from("businesses")
        .update({
          name: form.name.trim(),
          description: form.description.trim() || null,
          whatsapp_phone: form.whatsapp.trim(),
          published: form.published,
          points_rate: Math.max(0, Number(form.points_rate) || 0),
          redeem_points_per_rm: Math.max(
            0,
            Math.floor(Number(form.redeem_points_per_rm) || 0),
          ),
          min_redeem_points: Math.max(
            0,
            Math.floor(Number(form.min_redeem_points) || 0),
          ),
          logo_url: nextLogo,
          cover_url: nextCover,
          qr_url: nextQr,
          bank_name: form.bank_name.trim() || null,
          bank_account_no: form.bank_account_no.trim() || null,
          bank_account_name: form.bank_account_name.trim() || null,
        })
        .eq("id", business.id);

      if (dbErr) throw dbErr;

      setLoading(false);
      setSaved(true);
      sounds.playCheckoutSuccess();
      router.refresh();
    } catch (err: unknown) {
      sounds.playWarning();
      setError(err instanceof Error ? err.message : "Failed to save settings");
      setLoading(false);
    }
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
        title="Store Settings & Branding"
        subtitle="Upload your store logo & banner, and manage your storefront link"
        icon={<GearSix size={18} weight="bold" />}
      />

      {/* Share link */}
      <div className="card-soft p-5 sm:p-6">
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

      <form onSubmit={save} className="grid gap-6 lg:grid-cols-12">
        {/* Left: Store Branding (Logo + Banner) */}
        <div className="neo-card space-y-5 p-6 lg:col-span-5">
          <div>
            <h2 className="font-serif-display text-lg font-bold text-ink">
              Storefront Branding
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              Make your store memorable with a logo and cover banner.
            </p>
          </div>

          {/* Cover Banner Upload */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="label mb-0">Cover Banner (布条)</label>
              {coverPreview && (
                <button
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    setCoverFile(null);
                    setCoverUrl(null);
                    setCoverPreview(null);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-red-600 hover:underline cursor-pointer"
                >
                  <Trash size={12} weight="bold" />
                  Remove
                </button>
              )}
            </div>
            <label className="card-soft relative flex h-36 w-full cursor-pointer flex-col items-center justify-center overflow-hidden border-dashed hover:border-primary transition-colors">
              {coverPreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={coverPreview}
                  alt="Store cover banner"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center text-center px-4">
                  <ImageIcon
                    size={26}
                    weight="bold"
                    className="text-primary"
                  />
                  <span className="mt-1.5 text-xs font-bold text-ink">
                    Upload Cover Banner
                  </span>
                  <span className="mt-0.5 text-[11px] text-muted">
                    Recommended 1200 × 400px (JPG / PNG)
                  </span>
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    sounds.playTap();
                    setCoverFile(f);
                  }
                }}
              />
            </label>
          </div>

          {/* Logo Upload */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="label mb-0">Store Logo</label>
              {logoPreview && (
                <button
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    setLogoFile(null);
                    setLogoUrl(null);
                    setLogoPreview(null);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-red-600 hover:underline cursor-pointer"
                >
                  <Trash size={12} weight="bold" />
                  Remove
                </button>
              )}
            </div>
            <div className="flex items-center gap-4">
              {logoPreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoPreview}
                  alt="Store logo"
                  className="h-20 w-20 shrink-0 rounded-2xl border-[1.5px] border-line-dark dark:border-[#283046] object-cover shadow-[2px_2px_0px_#1a1a1a] dark:shadow-none"
                />
              ) : (
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-dashed border-line-dark/40 dark:border-[#283046] bg-violet-tint text-primary">
                  <Storefront size={28} weight="bold" />
                </div>
              )}
              <label className="btn-outline min-h-[40px] px-4 py-2 text-xs">
                <UploadSimple size={14} weight="bold" />
                {logoPreview ? "Change Logo" : "Upload Logo"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      sounds.playTap();
                      setLogoFile(f);
                    }
                  }}
                />
              </label>
            </div>
          </div>

          {/* DuitNow QR Upload */}
          <div className="border-t border-dashed border-line dark:border-[#242A3D] pt-5">
            <div className="mb-1.5 flex items-center justify-between">
              <label className="label mb-0">DuitNow QR Code</label>
              {qrPreview && (
                <button
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    setQrFile(null);
                    setQrUrl(null);
                    setQrPreview(null);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-red-600 hover:underline cursor-pointer"
                >
                  <Trash size={12} weight="bold" />
                  Remove
                </button>
              )}
            </div>
            <div className="flex items-center gap-4">
              {qrPreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={qrPreview}
                  alt="DuitNow QR"
                  className="h-20 w-20 shrink-0 rounded-2xl border-[1.5px] border-line-dark dark:border-[#283046] bg-white object-contain p-1 shadow-[2px_2px_0px_#1a1a1a] dark:shadow-none"
                />
              ) : (
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-dashed border-line-dark/40 dark:border-[#283046] bg-violet-tint text-primary">
                  <QrCode size={28} weight="bold" />
                </div>
              )}
              <label className="btn-outline min-h-[40px] px-4 py-2 text-xs">
                <UploadSimple size={14} weight="bold" />
                {qrPreview ? "Change QR" : "Upload DuitNow QR"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      sounds.playTap();
                      setQrFile(f);
                    }
                  }}
                />
              </label>
            </div>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              <input
                className="input py-2 text-xs"
                value={form.bank_name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, bank_name: e.target.value }))
                }
                placeholder="Bank (e.g. Maybank / CIMB)"
              />
              <input
                className="input font-tabular py-2 text-xs"
                value={form.bank_account_no}
                onChange={(e) =>
                  setForm((f) => ({ ...f, bank_account_no: e.target.value }))
                }
                placeholder="Account Number"
              />
              <input
                className="input py-2 text-xs sm:col-span-2"
                value={form.bank_account_name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, bank_account_name: e.target.value }))
                }
                placeholder="Account Holder Name"
              />
            </div>
          </div>
        </div>

        {/* Right: Store Details */}
        <div className="neo-card space-y-4 p-6 lg:col-span-7">
          <div>
            <h2 className="font-serif-display text-lg font-bold text-ink">
              Store Details
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              Shown on your storefront header and WhatsApp order summaries.
            </p>
          </div>

          <div>
            <label className="label">Business name</label>
            <input
              required
              className="input"
              value={form.name}
              onChange={(e) =>
                setForm((f) => ({ ...f, name: e.target.value }))
              }
            />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea
              className="input min-h-24"
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
              placeholder="Homemade traditional kuih, fresh daily."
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
          <label className="flex items-center gap-2.5 pt-1 text-sm font-semibold text-ink cursor-pointer">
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

          {/* Loyalty & Redeem Settings */}
          <div className="card-soft space-y-3 p-4">
            <div className="flex items-center gap-2">
              <Gift size={16} weight="bold" className="text-primary" />
              <span className="text-xs font-bold uppercase tracking-wider text-ink">
                Loyalty &amp; Redeem Rules
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="label">Earn (pts / RM1)</label>
                <input
                  type="number"
                  min={0}
                  step="0.5"
                  className="input font-tabular py-2 text-xs"
                  value={form.points_rate}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, points_rate: e.target.value }))
                  }
                />
              </div>
              <div>
                <label className="label">Redeem (pts = RM1)</label>
                <input
                  type="number"
                  min={0}
                  className="input font-tabular py-2 text-xs"
                  value={form.redeem_points_per_rm}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      redeem_points_per_rm: e.target.value,
                    }))
                  }
                />
              </div>
              <div>
                <label className="label">Min pts to redeem</label>
                <input
                  type="number"
                  min={0}
                  className="input font-tabular py-2 text-xs"
                  value={form.min_redeem_points}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      min_redeem_points: e.target.value,
                    }))
                  }
                />
              </div>
            </div>
            <p className="text-[11px] text-muted">
              {Number(form.redeem_points_per_rm) > 0
                ? `Customers earn ${form.points_rate || 0} pt per RM1 · ${form.redeem_points_per_rm} pts = RM1.00 off (min ${form.min_redeem_points || 0} pts). Set Redeem to 0 to disable.`
                : "Redemption is disabled. Customers still earn points."}
            </p>
          </div>

          {error && (
            <p className="text-xs font-semibold text-red-600 dark:text-red-400">
              {error}
            </p>
          )}
          {saved && (
            <p className="flex items-center gap-1.5 text-sm font-bold text-emerald-600 dark:text-emerald-400">
              <Check size={15} weight="bold" />
              Settings &amp; branding saved
            </p>
          )}

          <div className="pt-2">
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? "Saving..." : "Save settings"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
