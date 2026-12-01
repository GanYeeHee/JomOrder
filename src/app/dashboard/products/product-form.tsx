"use client";

import { useState } from "react";
import { Basket, PencilSimple, Trash } from "@phosphor-icons/react";
import type { Product, Category } from "@/lib/types";
import { formatRM } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { sounds } from "@/utils/audio";

const supabase = createClient();

export function ProductForm({
  product,
  businessId,
  categories,
  onDone,
}: {
  product?: Product | null;
  businessId: string;
  categories: Category[];
  onDone: () => void;
}) {
  const [form, setForm] = useState({
    name: product?.name ?? "",
    description: product?.description ?? "",
    price: product?.price?.toString() ?? "",
    unit: product?.unit ?? "pcs",
    category_id: product?.category_id ?? "",
    is_available: product?.is_available ?? true,
  });
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function uploadImage(productId: string): Promise<string | null> {
    if (!file) return null;
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const ext = file.name.split(".").pop();
    const path = `${user!.id}/${productId}.${ext}`;
    const { error } = await supabase.storage
      .from("jomorder")
      .upload(path, file, { upsert: true });
    if (error) throw error;
    const { data } = supabase.storage.from("jomorder").getPublicUrl(path);
    return data.publicUrl;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    sounds.playTap();
    setLoading(true);
    setError(null);
    try {
      const values = {
        business_id: businessId,
        name: form.name,
        description: form.description || null,
        price: parseFloat(form.price),
        unit: form.unit,
        category_id: form.category_id || null,
        is_available: form.is_available,
      };
      if (product) {
        const { error } = await supabase
          .from("products")
          .update(values)
          .eq("id", product.id)
          .select()
          .single();
        if (error) throw error;
        if (file) {
          const url = await uploadImage(product.id);
          if (url)
            await supabase
              .from("products")
              .update({ image_url: url })
              .eq("id", product.id);
        }
      } else {
        const { data, error } = await supabase
          .from("products")
          .insert(values)
          .select()
          .single();
        if (error) throw error;
        if (file) {
          const url = await uploadImage(data.id);
          if (url)
            await supabase
              .from("products")
              .update({ image_url: url })
              .eq("id", data.id);
        }
      }
      sounds.playCheckoutSuccess();
      onDone();
    } catch (err: unknown) {
      sounds.playWarning();
      setError(err instanceof Error ? err.message : "Something went wrong");
      setLoading(false);
    }
  }

  const set =
    (k: keyof typeof form) =>
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="label">Name</label>
        <input
          required
          className="input"
          value={form.name}
          onChange={set("name")}
          placeholder="Kuih Seri Muka"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Price (RM)</label>
          <input
            required
            type="number"
            step="0.05"
            min="0"
            className="input font-tabular"
            value={form.price}
            onChange={set("price")}
            placeholder="2.00"
          />
        </div>
        <div>
          <label className="label">Unit</label>
          <input
            className="input"
            value={form.unit}
            onChange={set("unit")}
            placeholder="pcs"
          />
        </div>
      </div>
      <div>
        <label className="label">Category</label>
        <select
          className="input"
          value={form.category_id}
          onChange={set("category_id")}
        >
          <option value="">— None —</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="label">Description</label>
        <textarea
          className="input min-h-16"
          value={form.description}
          onChange={set("description")}
          placeholder="Traditional pandan kuih"
        />
      </div>
      <div>
        <label className="label">Photo</label>
        <input
          type="file"
          accept="image/*"
          className="input"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
      </div>
      <label className="flex items-center gap-2.5 text-sm font-semibold text-ink cursor-pointer">
        <input
          type="checkbox"
          className="h-4 w-4 accent-primary"
          checked={form.is_available}
          onChange={(e) =>
            setForm((f) => ({ ...f, is_available: e.target.checked }))
          }
        />
        Available for ordering
      </label>
      {error && (
        <p className="text-sm font-semibold text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      <div className="flex gap-2.5 pt-1">
        <button type="submit" disabled={loading} className="btn-primary flex-1">
          {loading ? "Saving..." : product ? "Save changes" : "Add product"}
        </button>
        <button type="button" onClick={onDone} className="btn-outline">
          Cancel
        </button>
      </div>
    </form>
  );
}

export function ProductCard({
  product,
  onEdit,
  onChanged,
}: {
  product: Product;
  onEdit: () => void;
  onChanged?: () => void;
}) {
  const toggle = async () => {
    sounds.playTap();
    await supabase
      .from("products")
      .update({ is_available: !product.is_available })
      .eq("id", product.id);
    onChanged?.();
  };
  const remove = async () => {
    sounds.playTap();
    if (!confirm(`Delete "${product.name}"?`)) return;
    await supabase.from("products").delete().eq("id", product.id);
    onChanged?.();
  };
  return (
    <div className="neo-card flex items-center gap-4 p-4">
      {product.image_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={product.image_url}
          alt={product.name}
          className="h-16 w-16 shrink-0 rounded-2xl border border-line-dark dark:border-[#283046] object-cover"
        />
      ) : (
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-line-dark/20 dark:border-[#283046] bg-violet-tint text-primary">
          <Basket size={24} weight="bold" />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="truncate font-bold text-ink">{product.name}</h3>
          <span
            className={`badge border text-[10px] uppercase tracking-wider ${
              product.is_available
                ? "border-emerald-300 bg-emerald-100 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                : "border-red-300 bg-red-100 text-red-700 dark:border-red-800 dark:bg-red-950/60 dark:text-red-300"
            }`}
          >
            {product.is_available ? "Available" : "Sold out"}
          </span>
        </div>
        <p className="font-tabular mt-1 text-sm font-bold text-muted">
          {formatRM(product.price)}{" "}
          <span className="font-sans font-normal">/ {product.unit}</span>
        </p>
      </div>
      <div className="flex shrink-0 flex-col gap-1.5 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={toggle}
          className="btn-outline px-3 py-1.5 text-xs"
        >
          {product.is_available ? "Mark sold out" : "Mark available"}
        </button>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={onEdit}
            aria-label="Edit product"
            className="btn-outline px-3 py-1.5 text-xs"
          >
            <PencilSimple size={14} weight="bold" />
            Edit
          </button>
          <button
            type="button"
            onClick={remove}
            aria-label="Delete product"
            className="btn-outline px-3 py-1.5 text-xs text-red-600 dark:text-red-400"
          >
            <Trash size={14} weight="bold" />
          </button>
        </div>
      </div>
    </div>
  );
}
