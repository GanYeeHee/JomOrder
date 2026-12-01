"use client";

import { useCallback, useState } from "react";
import { Basket, Plus, Tag } from "@phosphor-icons/react";
import { createClient } from "@/lib/supabase/client";
import type { Product, Category } from "@/lib/types";
import { ProductForm, ProductCard } from "./product-form";
import { PageHeader } from "@/components/page-header";
import { sounds } from "@/utils/audio";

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
  const [editing, setEditing] = useState<{ product: Product | null } | null>(
    null,
  );
  const [newCategory, setNewCategory] = useState("");

  const supabase = createClient();

  const refresh = useCallback(async () => {
    const [p, c] = await Promise.all([
      supabase
        .from("products")
        .select("*")
        .eq("business_id", businessId)
        .order("created_at"),
      supabase
        .from("categories")
        .select("*")
        .eq("business_id", businessId)
        .order("sort_order"),
    ]);
    setProducts(p.data ?? []);
    setCategories(c.data ?? []);
  }, [businessId, supabase]);

  async function addCategory() {
    if (!newCategory.trim()) return;
    sounds.playTap();
    await supabase.from("categories").insert({
      business_id: businessId,
      name: newCategory.trim(),
      sort_order: categories.length,
    });
    setNewCategory("");
    sounds.playCheckoutSuccess();
    refresh();
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        chip="Menu & Catalog"
        title="Products"
        subtitle={`${products.length} items · ${categories.length} categories`}
        icon={<Basket size={18} weight="bold" />}
        actions={
          !editing && (
            <button
              type="button"
              className="btn-primary text-xs"
              onClick={() => {
                sounds.playTap();
                setEditing({ product: null });
              }}
            >
              <Plus size={15} weight="bold" />
              Add product
            </button>
          )
        }
      />

      {/* Categories bar */}
      <div className="card-soft flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-muted mr-1">
            <Tag size={13} weight="bold" />
            Categories
          </span>
          {categories.length === 0 && (
            <span className="text-xs text-muted">None yet</span>
          )}
          {categories.map((c) => (
            <span
              key={c.id}
              className="badge border border-primary/25 bg-violet-tint px-3 py-1 text-xs text-primary"
            >
              {c.name}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <input
            className="input w-44 py-2 text-xs"
            placeholder="New category..."
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            onKeyDown={(e) =>
              e.key === "Enter" && (e.preventDefault(), addCategory())
            }
          />
          <button
            type="button"
            onClick={addCategory}
            className="btn-outline px-3.5 py-2 text-xs"
          >
            Add
          </button>
        </div>
      </div>

      {editing && !editing.product && (
        <div className="neo-card p-6">
          <h2 className="font-serif-display mb-4 text-xl font-bold text-ink">
            New product
          </h2>
          <ProductForm
            businessId={businessId}
            product={null}
            categories={categories}
            onDone={() => {
              setEditing(null);
              refresh();
            }}
          />
        </div>
      )}

      <div className="space-y-3">
        {products.length === 0 && !editing && (
          <div className="neo-card border-dashed p-10 text-center text-sm text-muted">
            No products yet. Add your first product to open your menu.
          </div>
        )}
        {products.map((p) => (
          <div key={p.id}>
            <ProductCard
              product={p}
              onEdit={() => {
                sounds.playTap();
                setEditing({ product: p });
              }}
              onChanged={refresh}
            />
            {editing?.product?.id === p.id && (
              <div className="neo-card mt-2 p-6">
                <h2 className="font-serif-display mb-4 text-lg font-bold text-ink">
                  Edit {p.name}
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
          </div>
        ))}
      </div>
    </div>
  );
}
