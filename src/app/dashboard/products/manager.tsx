"use client";

import { useCallback, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Product, Category } from "@/lib/types";
import { ProductForm, ProductCard } from "./product-form";

export function ProductsManager({
  businessId,
  initialProducts,
  initialCategories,
}: {
  businessId: string;
  initialProducts: Product[];
  initialCategories: Category[];
}) {
  const [products, setProducts] = useState(initialProducts);
  const [categories, setCategories] = useState(initialCategories);
  const [editing, setEditing] = useState<{ product: Product | null } | null>(null);
  const [newCategory, setNewCategory] = useState("");

  const supabase = createClient();

  const refresh = useCallback(async () => {
    const [p, c] = await Promise.all([
      supabase.from("products").select("*").eq("business_id", businessId).order("created_at"),
      supabase.from("categories").select("*").eq("business_id", businessId).order("sort_order"),
    ]);
    setProducts(p.data ?? []);
    setCategories(c.data ?? []);
  }, [businessId, supabase]);

  async function addCategory() {
    if (!newCategory.trim()) return;
    await supabase.from("categories").insert({
      business_id: businessId,
      name: newCategory.trim(),
      sort_order: categories.length,
    });
    setNewCategory("");
    refresh();
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Products</h1>
        {!editing && (
          <button className="btn-primary" onClick={() => setEditing({ product: null })}>
            + Add product
          </button>
        )}
      </div>

      {/* Categories */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {categories.map((c) => (
          <span key={c.id} className="badge bg-primary-soft text-primary">
            {c.name}
          </span>
        ))}
        <div className="flex items-center gap-1">
          <input
            className="input w-40 py-1.5 text-xs"
            placeholder="New category"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCategory())}
          />
          <button onClick={addCategory} className="btn-outline px-2.5 py-1.5 text-xs">
            Add
          </button>
        </div>
      </div>

      {editing && (
        <div className="card mt-4">
          <h2 className="mb-4 font-semibold">
            {editing.product ? "Edit product" : "New product"}
          </h2>
          <ProductForm
            businessId={businessId}
            product={editing.product}
            categories={categories}
            onDone={() => {
              setEditing(null);
              refresh();
            }}
          />
        </div>
      )}

      <div className="mt-6 space-y-3">
        {products.length === 0 && !editing && (
          <div className="card text-center text-sm text-muted">
            No products yet. Add your first product to open your menu 🎉
          </div>
        )}
        {products.map((p) => (
          <div key={p.id}>
            <ProductCard product={p} onEdit={() => setEditing({ product: p })} onChanged={refresh} />
            {editing?.product?.id === p.id && (
              <div className="card mt-2">
                <ProductForm
            businessId={businessId}
                  product={editing.product}
                  categories={categories}
                  onDone={() => {
                    setEditing(null);
                    refresh();
                  }}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
