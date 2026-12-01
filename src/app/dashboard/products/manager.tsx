"use client";

import { useCallback, useMemo, useState } from "react";
import {
  Basket,
  Plus,
  Tag,
  MagnifyingGlass,
  Sparkle,
  PencilSimple,
  Trash,
  X,
  Check,
  FileXls,
  SlidersHorizontal,
} from "@phosphor-icons/react";
import { createClient } from "@/lib/supabase/client";
import type { Product, Category, ProductOptionGroup } from "@/lib/types";
import { ProductForm, ProductCard } from "./product-form";
import { MenuTemplateModal } from "./menu-template-modal";
import { ExcelBulkImportModal } from "./excel-import-modal";
import { CustomOptionsTab } from "./custom-options-tab";
import { PageHeader } from "@/components/page-header";
import { sounds } from "@/utils/audio";

type SubTab = "products" | "categories" | "options";
type StockFilter = "all" | "available" | "soldout";

export function ProductsManager({
  businessId,
  initialProducts,
  initialCategories,
  initialOptionTemplates = [],
}: {
  businessId: string;
  initialProducts: Product[];
  initialCategories: Category[];
  initialOptionTemplates?: ProductOptionGroup[];
}) {
  const [products, setProducts] = useState(initialProducts);
  const [categories, setCategories] = useState(initialCategories);
  const [optionTemplates, setOptionTemplates] = useState<ProductOptionGroup[]>(
    initialOptionTemplates,
  );
  const [subTab, setSubTab] = useState<SubTab>("products");
  const [customOptionModalOpen, setCustomOptionModalOpen] = useState(false);

  // Filters
  const [search, setSearch] = useState("");
  const [selectedCat, setSelectedCat] = useState<string>("all");
  const [stockFilter, setStockFilter] = useState<StockFilter>("all");

  // Modals
  const [productModal, setProductModal] = useState<{
    open: boolean;
    product: Product | null;
  }>({ open: false, product: null });
  const [isTemplateOpen, setIsTemplateOpen] = useState(false);
  const [isExcelOpen, setIsExcelOpen] = useState(false);

  // Category Modal
  const [catModal, setCatModal] = useState<{
    open: boolean;
    category: Category | null;
  }>({ open: false, category: null });
  const [catName, setCatName] = useState("");
  const [catSort, setCatSort] = useState("1");
  const [catProductIds, setCatProductIds] = useState<string[]>([]);
  const [catSaving, setCatSaving] = useState(false);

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

  const catMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories],
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (selectedCat === "uncategorized" && p.category_id !== null)
        return false;
      if (
        selectedCat !== "all" &&
        selectedCat !== "uncategorized" &&
        p.category_id !== selectedCat
      )
        return false;
      if (stockFilter === "available" && !p.is_available) return false;
      if (stockFilter === "soldout" && p.is_available) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !(p.description ?? "").toLowerCase().includes(q)
      )
        return false;
      return true;
    });
  }, [products, selectedCat, stockFilter, search]);

  const openCategoryModal = (cat: Category | null) => {
    sounds.playTap();
    setCatModal({ open: true, category: cat });
    setCatName(cat?.name ?? "");
    setCatSort(String(cat?.sort_order ?? categories.length + 1));
    setCatProductIds(
      cat ? products.filter((p) => p.category_id === cat.id).map((p) => p.id) : [],
    );
  };

  async function saveCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!catName.trim()) return;
    sounds.playTap();
    setCatSaving(true);
    let targetCatId = catModal.category?.id;

    if (targetCatId) {
      await supabase
        .from("categories")
        .update({
          name: catName.trim(),
          sort_order: Number(catSort) || 0,
        })
        .eq("id", targetCatId);
    } else {
      const { data } = await supabase
        .from("categories")
        .insert({
          business_id: businessId,
          name: catName.trim(),
          sort_order: Number(catSort) || categories.length,
        })
        .select("id")
        .single();
      targetCatId = data?.id;
    }

    if (targetCatId) {
      const prevAssigned = products
        .filter((p) => p.category_id === targetCatId)
        .map((p) => p.id);
      const toUnlink = prevAssigned.filter((id) => !catProductIds.includes(id));
      const toLink = catProductIds.filter((id) => !prevAssigned.includes(id));

      await Promise.all([
        toUnlink.length > 0
          ? supabase
              .from("products")
              .update({ category_id: null })
              .in("id", toUnlink)
          : Promise.resolve(),
        toLink.length > 0
          ? supabase
              .from("products")
              .update({ category_id: targetCatId })
              .in("id", toLink)
          : Promise.resolve(),
      ]);
    }

    setCatSaving(false);
    setCatModal({ open: false, category: null });
    sounds.playCheckoutSuccess();
    refresh();
  }

  async function deleteCategory(cat: Category) {
    sounds.playTap();
    if (!confirm(`Delete category "${cat.name}"? Products will stay uncategorized.`))
      return;
    await supabase.from("categories").delete().eq("id", cat.id);
    refresh();
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <PageHeader
        chip="Menu & Catalog"
        title="Products & Categories"
        subtitle={`${products.length} items · ${categories.length} categories`}
        icon={<Basket size={18} weight="bold" />}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                sounds.playTap();
                setIsExcelOpen(true);
              }}
              className="btn-outline min-h-[40px] px-4 py-2 text-xs"
            >
              <FileXls size={14} weight="bold" className="text-emerald-600 dark:text-emerald-400" />
              Import Excel
            </button>
            <button
              type="button"
              onClick={() => {
                sounds.playTap();
                setIsTemplateOpen(true);
              }}
              className="btn-outline min-h-[40px] px-4 py-2 text-xs"
            >
              <Sparkle size={14} weight="bold" className="text-primary" />
              Quick Templates
            </button>
            {subTab === "products" ? (
              <button
                type="button"
                className="btn-primary min-h-[40px] px-4 py-2 text-xs"
                onClick={() => {
                  sounds.playTap();
                  setProductModal({ open: true, product: null });
                }}
              >
                <Plus size={14} weight="bold" />
                Add product
              </button>
            ) : subTab === "categories" ? (
              <button
                type="button"
                className="btn-primary min-h-[40px] px-4 py-2 text-xs"
                onClick={() => openCategoryModal(null)}
              >
                <Plus size={14} weight="bold" />
                Add category
              </button>
            ) : (
              <button
                type="button"
                className="btn-primary min-h-[40px] px-4 py-2 text-xs"
                onClick={() => {
                  sounds.playTap();
                  setCustomOptionModalOpen(true);
                }}
              >
                <Plus size={14} weight="bold" />
                Add custom option
              </button>
            )}
          </div>
        }
      />

      {/* Sub-tabs (TAPAU POS style: Products / Categories / Custom Options) */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ["products", `Products (${products.length})`, Basket],
            ["categories", `Categories (${categories.length})`, Tag],
            [
              "options",
              `Custom Options (${optionTemplates.length})`,
              SlidersHorizontal,
            ],
          ] as const
        ).map(([key, label, Icon]) => {
          const active = subTab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                sounds.playTap();
                setSubTab(key);
              }}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                active
                  ? "nav-active"
                  : "border border-line dark:border-[#283046] bg-surface dark:bg-[#131622] text-muted hover:text-ink"
              }`}
            >
              <Icon size={15} weight={active ? "fill" : "bold"} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {subTab === "products" ? (
        <>
          {/* Filter Toolbar (.card-soft) */}
          <div className="card-soft space-y-3 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1 sm:max-w-xs">
                <MagnifyingGlass
                  size={15}
                  weight="bold"
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                />
                <input
                  type="search"
                  className="input py-2 pl-9 text-xs"
                  placeholder="Search products..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="flex items-center gap-1.5">
                {(
                  [
                    ["all", "All"],
                    ["available", "Available"],
                    ["soldout", "Sold out"],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      sounds.playTap();
                      setStockFilter(val);
                    }}
                    className={`rounded-full px-3 py-1.5 text-xs font-bold cursor-pointer ${
                      stockFilter === val
                        ? "bg-primary text-white"
                        : "bg-surface-soft dark:bg-[#1C2030] text-muted hover:text-ink"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {categories.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 border-t border-line dark:border-[#202538] pt-3">
                <button
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    setSelectedCat("all");
                  }}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold cursor-pointer ${
                    selectedCat === "all"
                      ? "border border-line-dark bg-violet-tint text-primary dark:border-violet-400"
                      : "border border-line dark:border-[#283046] text-muted hover:text-ink"
                  }`}
                >
                  All categories
                </button>
                {categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      sounds.playTap();
                      setSelectedCat(c.id);
                    }}
                    className={`rounded-full px-3 py-1 text-[11px] font-bold cursor-pointer ${
                      selectedCat === c.id
                        ? "border border-line-dark bg-violet-tint text-primary dark:border-violet-400"
                        : "border border-line dark:border-[#283046] text-muted hover:text-ink"
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    setSelectedCat("uncategorized");
                  }}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold cursor-pointer ${
                    selectedCat === "uncategorized"
                      ? "border border-line-dark bg-violet-tint text-primary dark:border-violet-400"
                      : "border border-line dark:border-[#283046] text-muted hover:text-ink"
                  }`}
                >
                  Uncategorized
                </button>
              </div>
            )}
          </div>

          {/* Product Grid */}
          <div className="grid gap-4 md:grid-cols-2">
            {filteredProducts.length === 0 && (
              <div className="neo-card col-span-full border-dashed p-12 text-center">
                <p className="text-sm font-semibold text-muted">
                  {products.length === 0
                    ? "No products yet. Add a product or import a Quick Template."
                    : "No products match the current filter."}
                </p>
              </div>
            )}
            {filteredProducts.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                categoryName={
                  p.category_id ? catMap.get(p.category_id) : undefined
                }
                onEdit={() => {
                  sounds.playTap();
                  setProductModal({ open: true, product: p });
                }}
                onChanged={refresh}
              />
            ))}
          </div>
        </>
      ) : subTab === "categories" ? (
        /* Categories Sub-tab */
        <div className="neo-card overflow-hidden p-0">
          <div className="flex items-center justify-between border-b border-dashed border-line dark:border-[#242A3D] px-6 py-3.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
              Menu Categories
            </span>
            <span className="font-tabular text-xs font-bold text-muted">
              {categories.length} total
            </span>
          </div>
          <div className="divide-y divide-line dark:divide-[#1E2333]">
            {categories.length === 0 && (
              <p className="p-10 text-center text-sm text-muted">
                No categories yet. Click &ldquo;Add category&rdquo; to organise
                your menu.
              </p>
            )}
            {categories.map((c) => {
              const itemCount = products.filter(
                (p) => p.category_id === c.id,
              ).length;
              return (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-4 px-6 py-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-tabular badge-soft text-[10px]">
                        #{c.sort_order}
                      </span>
                      <p className="text-sm font-bold text-ink">{c.name}</p>
                    </div>
                    <p className="font-tabular mt-0.5 text-xs text-muted">
                      {itemCount} product{itemCount === 1 ? "" : "s"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openCategoryModal(c)}
                      className="btn-outline min-h-[34px] px-3 py-1 text-xs"
                    >
                      <PencilSimple size={13} weight="bold" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCategory(c)}
                      aria-label="Delete category"
                      className="btn-outline min-h-[34px] min-w-[34px] px-2.5 py-1 text-xs text-red-600 dark:text-red-400"
                    >
                      <Trash size={13} weight="bold" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <CustomOptionsTab
          businessId={businessId}
          templates={optionTemplates}
          onChange={setOptionTemplates}
          modalOpen={customOptionModalOpen}
          onCloseModal={() => setCustomOptionModalOpen(false)}
          onOpenNewModal={() => setCustomOptionModalOpen(true)}
        />
      )}

      {/* Product Modal */}
      {productModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setProductModal({ open: false, product: null })}
          />
          <div className="neo-card relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto p-6">
            <div className="mb-4 flex items-center justify-between border-b border-line dark:border-[#242A3D] pb-3">
              <h2 className="font-serif-display text-xl font-bold text-ink">
                {productModal.product ? "Edit product" : "New product"}
              </h2>
              <button
                type="button"
                onClick={() => setProductModal({ open: false, product: null })}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-line dark:border-[#283046] text-muted hover:text-ink cursor-pointer"
              >
                <X size={16} weight="bold" />
              </button>
            </div>
            <ProductForm
              businessId={businessId}
              product={productModal.product}
              categories={categories}
              optionTemplates={optionTemplates}
              onManageCustomOptions={() => {
                setProductModal({ open: false, product: null });
                setSubTab("options");
              }}
              onDone={() => {
                setProductModal({ open: false, product: null });
                refresh();
              }}
              onCancel={() => setProductModal({ open: false, product: null })}
            />
          </div>
        </div>
      )}

      {/* Category Modal (with bulk product assignment) */}
      {catModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setCatModal({ open: false, category: null })}
          />
          <form
            onSubmit={saveCategory}
            className="neo-card relative z-10 max-h-[88vh] w-full max-w-md overflow-y-auto p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-line dark:border-[#242A3D] pb-3">
              <h2 className="font-serif-display text-xl font-bold text-ink">
                {catModal.category ? "Edit category" : "New category"}
              </h2>
              <button
                type="button"
                onClick={() => setCatModal({ open: false, category: null })}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-line dark:border-[#283046] text-muted hover:text-ink cursor-pointer"
              >
                <X size={16} weight="bold" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label className="label">Category name</label>
                <input
                  required
                  className="input"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="Steamed Kuih"
                />
              </div>
              <div>
                <label className="label">Sort order</label>
                <input
                  type="number"
                  className="input font-tabular"
                  value={catSort}
                  onChange={(e) => setCatSort(e.target.value)}
                />
              </div>
            </div>

            {products.length > 0 && (
              <div>
                <label className="label">Assign products to category</label>
                <div className="card-soft max-h-48 space-y-1.5 overflow-y-auto p-3">
                  {products.map((p) => {
                    const checked = catProductIds.includes(p.id);
                    return (
                      <label
                        key={p.id}
                        className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-xs font-semibold text-ink hover:bg-violet-tint/40 cursor-pointer"
                      >
                        <span className="flex items-center gap-2 truncate">
                          <input
                            type="checkbox"
                            className="h-4 w-4 accent-primary"
                            checked={checked}
                            onChange={(e) =>
                              setCatProductIds((prev) =>
                                e.target.checked
                                  ? [...prev, p.id]
                                  : prev.filter((id) => id !== p.id),
                              )
                            }
                          />
                          <span className="truncate">{p.name}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCatModal({ open: false, category: null })}
                className="btn-outline min-h-[40px] px-4 py-2 text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={catSaving}
                className="btn-primary min-h-[40px] px-5 py-2 text-xs"
              >
                <Check size={14} weight="bold" />
                {catSaving ? "Saving..." : "Save category"}
              </button>
            </div>
          </form>
        </div>
      )}

      {isTemplateOpen && (
        <MenuTemplateModal
          businessId={businessId}
          existingCategories={categories}
          onImported={refresh}
          onClose={() => setIsTemplateOpen(false)}
        />
      )}

      {isExcelOpen && (
        <ExcelBulkImportModal
          businessId={businessId}
          existingCategories={categories}
          onImported={refresh}
          onClose={() => setIsExcelOpen(false)}
        />
      )}
    </div>
  );
}
