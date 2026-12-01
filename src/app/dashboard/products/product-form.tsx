"use client";

import { useState } from "react";
import type { Product, Category } from "@/lib/types";
import { formatRM } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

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
        const { data, error } = await supabase
          .from("products")
          .update(values)
          .eq("id", product.id)
          .select()
          .single();
        if (error) throw error;
        if (file) {
          const url = await uploadImage(product.id);
          if (url)
            await supabase.from("products").update({ image_url: url }).eq("id", product.id);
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
            await supabase.from("products").update({ image_url: url }).eq("id", data.id);
        }
      }
      onDone();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setLoading(false);
    }
  }

  const set =
    (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="label">Name</label>
        <input required className="input" value={form.name} onChange={set("name")} placeholder="Kuih Seri Muka" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Price (RM)</label>
          <input required type="number" step="0.05" min="0" className="input" value={form.price} onChange={set("price")} placeholder="2.00" />
        </div>
        <div>
          <label className="label">Unit</label>
          <input className="input" value={form.unit} onChange={set("unit")} placeholder="pcs" />
        </div>
      </div>
      <div>
        <label className="label">Category</label>
        <select className="input" value={form.category_id} onChange={set("category_id")}>
          <option value="">— None —</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="label">Description</label>
        <textarea className="input min-h-16" value={form.description} onChange={set("description")} placeholder="Traditional pandan kuih" />
      </div>
      <div>
        <label className="label">Photo</label>
        <input type="file" accept="image/*" className="input" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={form.is_available}
          onChange={(e) => setForm((f) => ({ ...f, is_available: e.target.checked }))}
        />
        Available for ordering
      </label>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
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
    await supabase
      .from("products")
      .update({ is_available: !product.is_available })
      .eq("id", product.id);
    onChanged?.();
  };
  const remove = async () => {
    if (!confirm(`Delete "${product.name}"?`)) return;
    await supabase.from("products").delete().eq("id", product.id);
    onChanged?.();
  };
  return (
    <div className="card flex items-center gap-4">
      {product.image_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={product.image_url} alt={product.name} className="h-16 w-16 shrink-0 rounded-xl object-cover" />
      ) : (
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-2xl">🍽️</div>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="truncate font-semibold">{product.name}</h3>
          <span className={`badge ${product.is_available ? "bg-primary-soft text-primary" : "bg-red-100 text-red-700"}`}>
            {product.is_available ? "Available" : "Sold out"}
          </span>
        </div>
        <p className="text-sm text-muted">
          {formatRM(product.price)} / {product.unit}
        </p>
      </div>
      <div className="flex shrink-0 flex-col gap-1.5">
        <button onClick={toggle} className="btn-outline px-3 py-1.5 text-xs">
          {product.is_available ? "Mark sold out" : "Mark available"}
        </button>
        <div className="flex gap-1.5">
          <button onClick={onEdit} className="btn-outline flex-1 px-2 py-1.5 text-xs">Edit</button>
          <button onClick={remove} className="btn-outline px-2 py-1.5 text-xs text-red-600">Del</button>
        </div>
      </div>
    </div>
  );
}
