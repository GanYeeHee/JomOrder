"use client";

import { useEffect, useState } from "react";
import {
  Basket,
  PencilSimple,
  Trash,
  UploadSimple,
  Eye,
  EyeSlash,
  SlidersHorizontal,
  Plus,
  X,
} from "@phosphor-icons/react";
import type {
  Product,
  Category,
  ProductOptionGroup,
  ProductOptionChoice,
} from "@/lib/types";
import { formatRM } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { sounds } from "@/utils/audio";

const supabase = createClient();

const OPTION_PRESETS: Record<string, Omit<ProductOptionGroup, "id">> = {
  sugar: {
    name: "甜度 (Sugar Level)",
    type: "radio",
    required: true,
    choices: [
      { id: "opt_sug_100", name: "正常糖 (100%)", priceModifier: 0, isDefault: true },
      { id: "opt_sug_70", name: "少糖 (70%)", priceModifier: 0 },
      { id: "opt_sug_50", name: "半糖 (50%)", priceModifier: 0 },
      { id: "opt_sug_30", name: "微糖 (30%)", priceModifier: 0 },
      { id: "opt_sug_0", name: "无糖 (0%)", priceModifier: 0 },
    ],
  },
  ice: {
    name: "冰量 (Ice Level)",
    type: "radio",
    required: true,
    choices: [
      { id: "opt_ice_norm", name: "正常冰 (Regular)", priceModifier: 0, isDefault: true },
      { id: "opt_ice_less", name: "少冰 (Less Ice)", priceModifier: 0 },
      { id: "opt_ice_none", name: "去冰 (No Ice)", priceModifier: 0 },
      { id: "opt_ice_warm", name: "温热 (Warm)", priceModifier: 0 },
    ],
  },
  toppings: {
    name: "加料 (Toppings / Add-ons)",
    type: "checkbox",
    required: false,
    choices: [
      { id: "opt_top_boba", name: "黑糖珍珠 (Boba Pearls)", priceModifier: 1.0 },
      { id: "opt_top_coco", name: "椰果 (Coconut Jelly)", priceModifier: 1.0 },
      { id: "opt_top_grass", name: "嫩仙草 (Grass Jelly)", priceModifier: 1.0 },
      { id: "opt_top_foam", name: "芝士奶盖 (Cheese Foam)", priceModifier: 2.0 },
    ],
  },
  size: {
    name: "规格 / 份量 (Size)",
    type: "radio",
    required: true,
    choices: [
      { id: "opt_sz_m", name: "标准 Regular", priceModifier: 0, isDefault: true },
      { id: "opt_sz_l", name: "大份 Large", priceModifier: 2.0 },
    ],
  },
};

export function ProductForm({
  product,
  businessId,
  categories,
  onDone,
  onCancel,
}: {
  product?: Product | null;
  businessId: string;
  categories: Category[];
  onDone: () => void;
  onCancel?: () => void;
}) {
  const [form, setForm] = useState({
    name: product?.name ?? "",
    description: product?.description ?? "",
    price: product?.price?.toString() ?? "",
    unit: product?.unit ?? "pcs",
    category_id: product?.category_id ?? "",
    is_available: product?.is_available ?? true,
  });
  const [optionGroups, setOptionGroups] = useState<ProductOptionGroup[]>(
    Array.isArray(product?.option_groups) ? product.option_groups : [],
  );
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    product?.image_url ?? null,
  );
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  const addPreset = (key: keyof typeof OPTION_PRESETS) => {
    sounds.playTap();
    const tpl = OPTION_PRESETS[key];
    setOptionGroups((prev) => [
      ...prev,
      {
        id: `grp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: tpl.name,
        type: tpl.type,
        required: tpl.required,
        choices: tpl.choices.map((c) => ({
          ...c,
          id: `${c.id}_${Date.now().toString(36).slice(-3)}`,
        })),
      },
    ]);
  };

  const addCustomGroup = () => {
    sounds.playTap();
    setOptionGroups((prev) => [
      ...prev,
      {
        id: `grp_${Date.now()}`,
        name: "Custom Option",
        type: "radio",
        required: false,
        choices: [
          { id: `ch_${Date.now()}_1`, name: "Option 1", priceModifier: 0 },
        ],
      },
    ]);
  };

  const updateGroup = (
    groupId: string,
    patch: Partial<ProductOptionGroup>,
  ) => {
    setOptionGroups((prev) =>
      prev.map((g) => (g.id === groupId ? { ...g, ...patch } : g)),
    );
  };

  const removeGroup = (groupId: string) => {
    sounds.playTap();
    setOptionGroups((prev) => prev.filter((g) => g.id !== groupId));
  };

  const addChoice = (groupId: string) => {
    sounds.playTap();
    setOptionGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? {
              ...g,
              choices: [
                ...g.choices,
                {
                  id: `ch_${Date.now()}_${g.choices.length + 1}`,
                  name: "",
                  priceModifier: 0,
                },
              ],
            }
          : g,
      ),
    );
  };

  const updateChoice = (
    groupId: string,
    choiceId: string,
    patch: Partial<ProductOptionChoice>,
  ) => {
    setOptionGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? {
              ...g,
              choices: g.choices.map((c) =>
                c.id === choiceId ? { ...c, ...patch } : c,
              ),
            }
          : g,
      ),
    );
  };

  const removeChoice = (groupId: string, choiceId: string) => {
    sounds.playTap();
    setOptionGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? { ...g, choices: g.choices.filter((c) => c.id !== choiceId) }
          : g,
      ),
    );
  };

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
      const cleanedGroups = optionGroups
        .filter((g) => g.name.trim() && g.choices.some((c) => c.name.trim()))
        .map((g) => ({
          ...g,
          name: g.name.trim(),
          choices: g.choices
            .filter((c) => c.name.trim())
            .map((c) => ({
              ...c,
              name: c.name.trim(),
              priceModifier: Number(c.priceModifier) || 0,
            })),
        }));

      const values = {
        business_id: businessId,
        name: form.name.trim(),
        description: form.description.trim() || null,
        price: parseFloat(form.price),
        unit: form.unit.trim() || "pcs",
        category_id: form.category_id || null,
        is_available: form.is_available,
        option_groups: cleanedGroups,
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
      <div className="flex items-center gap-4">
        {previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewUrl}
            alt="Preview"
            className="h-16 w-16 shrink-0 rounded-xl border border-line-dark dark:border-[#283046] object-cover"
          />
        ) : (
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-dashed border-line-dark/40 dark:border-[#283046] bg-violet-tint text-primary">
            <Basket size={24} weight="bold" />
          </div>
        )}
        <label className="btn-outline min-h-[38px] px-3.5 py-2 text-xs">
          <UploadSimple size={14} weight="bold" />
          {previewUrl ? "Change photo" : "Upload photo"}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </label>
      </div>

      <div>
        <label className="label">Product name</label>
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
            placeholder="pcs / box / pack"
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
          <option value="">— Uncategorized —</option>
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

      {/* POS-Style Product Option Groups (甜度 / 冰量 / 加料 / Size) */}
      <div className="card-soft space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink">
            <SlidersHorizontal size={14} weight="bold" className="text-primary" />
            Option Groups (甜度/冰量/加料)
          </span>
          <button
            type="button"
            onClick={addCustomGroup}
            className="btn-outline min-h-[30px] px-2.5 py-1 text-[11px]"
          >
            <Plus size={12} weight="bold" />
            Custom Group
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ["sugar", "+ 甜度 Sugar"],
              ["ice", "+ 冰量 Ice"],
              ["toppings", "+ 加料 Toppings"],
              ["size", "+ 规格 Size"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => addPreset(key)}
              className="rounded-full border border-primary/25 bg-violet-tint px-2.5 py-1 text-[11px] font-bold text-primary hover:border-primary cursor-pointer"
            >
              {label}
            </button>
          ))}
        </div>

        {optionGroups.map((g) => (
          <div
            key={g.id}
            className="rounded-xl border border-line dark:border-[#283046] bg-surface dark:bg-[#131622] p-3 space-y-2.5"
          >
            <div className="flex items-center gap-2">
              <input
                className="input flex-1 py-1.5 text-xs font-bold"
                value={g.name}
                onChange={(e) => updateGroup(g.id, { name: e.target.value })}
                placeholder="Group name (e.g. Sugar Level)"
              />
              <select
                className="input w-28 py-1.5 text-xs"
                value={g.type}
                onChange={(e) =>
                  updateGroup(g.id, {
                    type: e.target.value as "radio" | "checkbox",
                  })
                }
              >
                <option value="radio">Single</option>
                <option value="checkbox">Multi</option>
              </select>
              <label className="flex items-center gap-1 text-[11px] font-semibold text-muted cursor-pointer">
                <input
                  type="checkbox"
                  className="accent-primary"
                  checked={g.required}
                  onChange={(e) =>
                    updateGroup(g.id, { required: e.target.checked })
                  }
                />
                Req
              </label>
              <button
                type="button"
                onClick={() => removeGroup(g.id)}
                className="text-muted hover:text-red-500 cursor-pointer"
              >
                <Trash size={14} weight="bold" />
              </button>
            </div>

            <div className="space-y-1.5">
              {g.choices.map((c) => (
                <div key={c.id} className="flex items-center gap-2">
                  <input
                    className="input flex-1 py-1.5 text-xs"
                    value={c.name}
                    onChange={(e) =>
                      updateChoice(g.id, c.id, { name: e.target.value })
                    }
                    placeholder="Choice name"
                  />
                  <div className="flex items-center gap-1">
                    <span className="font-tabular text-[11px] text-muted">
                      +RM
                    </span>
                    <input
                      type="number"
                      step="0.5"
                      className="input font-tabular w-20 py-1.5 text-xs"
                      value={c.priceModifier}
                      onChange={(e) =>
                        updateChoice(g.id, c.id, {
                          priceModifier: parseFloat(e.target.value) || 0,
                        })
                      }
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeChoice(g.id, c.id)}
                    className="text-muted hover:text-red-500 cursor-pointer"
                  >
                    <X size={13} weight="bold" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => addChoice(g.id)}
                className="text-[11px] font-bold text-primary hover:underline cursor-pointer"
              >
                + Add choice
              </button>
            </div>
          </div>
        ))}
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
        Available for ordering in storefront
      </label>

      {error && (
        <p className="text-xs font-semibold text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      <div className="flex items-center justify-end gap-2.5 pt-2">
        <button
          type="button"
          onClick={onCancel ?? onDone}
          className="btn-outline min-h-[40px] px-4 py-2 text-xs"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="btn-primary min-h-[40px] px-5 py-2 text-xs"
        >
          {loading ? "Saving..." : product ? "Save changes" : "Add product"}
        </button>
      </div>
    </form>
  );
}

export function ProductCard({
  product,
  categoryName,
  onEdit,
  onChanged,
}: {
  product: Product;
  categoryName?: string;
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

  const optCount = Array.isArray(product.option_groups)
    ? product.option_groups.length
    : 0;

  return (
    <div className="neo-card flex flex-col justify-between gap-3 p-4">
      <div className="flex items-start gap-3.5">
        {product.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image_url}
            alt={product.name}
            className="h-16 w-16 shrink-0 rounded-xl border border-line-dark dark:border-[#283046] object-cover"
          />
        ) : (
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-line-dark/15 dark:border-[#283046] bg-violet-tint text-primary">
            <Basket size={24} weight="bold" />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <h3 className="truncate text-sm font-bold text-ink">
              {product.name}
            </h3>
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
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            {categoryName && (
              <span className="badge-soft text-[10px]">{categoryName}</span>
            )}
            {optCount > 0 && (
              <span className="badge border border-primary/20 bg-violet-tint text-[10px] text-primary">
                <SlidersHorizontal size={10} weight="bold" />
                {optCount} option{optCount > 1 ? "s" : ""}
              </span>
            )}
          </div>
          {product.description && (
            <p className="mt-1 line-clamp-1 text-xs text-muted">
              {product.description}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-dashed border-line dark:border-[#242A3D] pt-3">
        <div>
          <span className="font-tabular text-base font-extrabold text-primary">
            {formatRM(product.price)}
          </span>
          <span className="text-xs text-muted"> / {product.unit}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggle}
            title={product.is_available ? "Mark sold out" : "Mark available"}
            className="btn-outline min-h-[34px] min-w-[34px] px-3 py-1 text-xs"
          >
            {product.is_available ? (
              <>
                <EyeSlash size={13} weight="bold" />
                Sold out
              </>
            ) : (
              <>
                <Eye size={13} weight="bold" />
                Restock
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onEdit}
            aria-label="Edit product"
            className="btn-outline min-h-[34px] min-w-[34px] px-2.5 py-1 text-xs"
          >
            <PencilSimple size={13} weight="bold" />
          </button>
          <button
            type="button"
            onClick={remove}
            aria-label="Delete product"
            className="btn-outline min-h-[34px] min-w-[34px] px-2.5 py-1 text-xs text-red-600 dark:text-red-400"
          >
            <Trash size={13} weight="bold" />
          </button>
        </div>
      </div>
    </div>
  );
}
