"use client";

import { useState } from "react";
import { Sparkle, X, Check, Basket } from "@phosphor-icons/react";
import { createClient } from "@/lib/supabase/client";
import type { Category } from "@/lib/types";
import { sounds } from "@/utils/audio";

type TemplateItem = {
  name: string;
  price: number;
  unit: string;
  description: string;
  category: string;
};

type MenuTemplate = {
  id: string;
  title: string;
  subtitle: string;
  categories: string[];
  items: TemplateItem[];
};

const MENU_TEMPLATES: MenuTemplate[] = [
  {
    id: "kuih",
    title: "Traditional Kuih & Nyonya",
    subtitle: "6 popular Malaysian kuih across 2 categories",
    categories: ["Steamed Kuih", "Fried & Baked"],
    items: [
      {
        name: "Kuih Seri Muka",
        price: 2.0,
        unit: "pcs",
        description: "Pandan custard over fragrant glutinous rice",
        category: "Steamed Kuih",
      },
      {
        name: "Kuih Lapis",
        price: 1.5,
        unit: "pcs",
        description: "Soft steamed coconut & rose layered kuih",
        category: "Steamed Kuih",
      },
      {
        name: "Kuih Talam",
        price: 2.5,
        unit: "pcs",
        description: "Two-layer pandan & salted santan kuih",
        category: "Steamed Kuih",
      },
      {
        name: "Ondeh-Ondeh (6 pcs)",
        price: 5.0,
        unit: "box",
        description: "Pandan glutinous balls filled with gula melaka",
        category: "Steamed Kuih",
      },
      {
        name: "Karipap Pusing",
        price: 2.0,
        unit: "pcs",
        description: "Crispy spiral puff with spiced potato & chicken",
        category: "Fried & Baked",
      },
      {
        name: "Kuih Bakar Pandan",
        price: 12.0,
        unit: "box",
        description: "Caramelised baked pandan custard with sesame",
        category: "Fried & Baked",
      },
    ],
  },
  {
    id: "bakery",
    title: "Home Bakery & Cakes",
    subtitle: "5 artisanal bakes across 2 categories",
    categories: ["Cakes", "Pastries & Brownies"],
    items: [
      {
        name: "Burnt Cheesecake (6 inch)",
        price: 48.0,
        unit: "box",
        description: "Creamy caramelised Basque cheesecake",
        category: "Cakes",
      },
      {
        name: "Kek Tapak Kuda Nutella",
        price: 28.0,
        unit: "roll",
        description: "Soft sponge roll generously filled with Nutella",
        category: "Cakes",
      },
      {
        name: "Pandan Gula Melaka Cupcakes (6 pcs)",
        price: 24.0,
        unit: "box",
        description: "Swiss meringue buttercream & gula melaka drizzle",
        category: "Cakes",
      },
      {
        name: "Fudgy Chocolate Brownies",
        price: 32.0,
        unit: "box",
        description: "Dark couverture chocolate brownies, 16 slices",
        category: "Pastries & Brownies",
      },
      {
        name: "Cinnamon Rolls (4 pcs)",
        price: 18.0,
        unit: "box",
        description: "Warm brioche rolls with cream cheese glaze",
        category: "Pastries & Brownies",
      },
    ],
  },
  {
    id: "kitchen",
    title: "Home Kitchen & Lauk",
    subtitle: "4 hearty Malaysian meal items",
    categories: ["Rice & Noodles", "Jars & Sambal"],
    items: [
      {
        name: "Nasi Lemak Ayam Berempah",
        price: 11.5,
        unit: "pack",
        description: "Fragrant coconut rice, spiced fried chicken & sambal",
        category: "Rice & Noodles",
      },
      {
        name: "Laksa Johor",
        price: 13.0,
        unit: "pack",
        description: "Rich fish gravy with spaghetti & fresh ulam",
        category: "Rice & Noodles",
      },
      {
        name: "Mee Siam Berkuah",
        price: 9.5,
        unit: "pack",
        description: "Tangy spicy vermicelli with taucu gravy",
        category: "Rice & Noodles",
      },
      {
        name: "Sambal Nyet / Tumis Bilis",
        price: 15.0,
        unit: "jar",
        description: "Homemade crispy anchovy sambal (250g)",
        category: "Jars & Sambal",
      },
    ],
  },
  {
    id: "drinks",
    title: "Bottled Drinks & Desserts",
    subtitle: "4 refreshing drinks & chilled desserts",
    categories: ["Bottled Drinks", "Chilled Desserts"],
    items: [
      {
        name: "Teh Tarik Kaw (500ml)",
        price: 6.5,
        unit: "bottle",
        description: "Creamy pulled milk tea, ready to chill",
        category: "Bottled Drinks",
      },
      {
        name: "Sirap Bandung Cincau (500ml)",
        price: 6.0,
        unit: "bottle",
        description: "Rose milk with grass jelly strips",
        category: "Bottled Drinks",
      },
      {
        name: "Mango Sago Pomelo",
        price: 9.0,
        unit: "cup",
        description: "Fresh mango puree with sago pearls",
        category: "Chilled Desserts",
      },
      {
        name: "Tau Fu Fah Gula Melaka",
        price: 5.5,
        unit: "cup",
        description: "Silky soybean pudding with pandan palm syrup",
        category: "Chilled Desserts",
      },
    ],
  },
];

export function MenuTemplateModal({
  businessId,
  existingCategories,
  onImported,
  onClose,
}: {
  businessId: string;
  existingCategories: Category[];
  onImported: () => void;
  onClose: () => void;
}) {
  const [selectedId, setSelectedId] = useState<string>(MENU_TEMPLATES[0].id);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selected =
    MENU_TEMPLATES.find((t) => t.id === selectedId) ?? MENU_TEMPLATES[0];

  async function handleImport() {
    sounds.playTap();
    setImporting(true);
    setError(null);
    const supabase = createClient();

    try {
      const catMap = new Map(
        existingCategories.map((c) => [c.name.toLowerCase(), c.id]),
      );

      let nextSort = existingCategories.length;
      for (const catName of selected.categories) {
        if (!catMap.has(catName.toLowerCase())) {
          const { data, error: catErr } = await supabase
            .from("categories")
            .insert({
              business_id: businessId,
              name: catName,
              sort_order: nextSort++,
            })
            .select("id, name")
            .single();
          if (catErr) throw catErr;
          if (data) catMap.set(data.name.toLowerCase(), data.id);
        }
      }

      const rows = selected.items.map((item) => ({
        business_id: businessId,
        name: item.name,
        price: item.price,
        unit: item.unit,
        description: item.description,
        category_id: catMap.get(item.category.toLowerCase()) ?? null,
        is_available: true,
      }));

      const { error: prodErr } = await supabase.from("products").insert(rows);
      if (prodErr) throw prodErr;

      sounds.playCheckoutSuccess();
      onImported();
      onClose();
    } catch (err: unknown) {
      sounds.playWarning();
      setError(err instanceof Error ? err.message : "Failed to import menu");
      setImporting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50"
        onClick={() => !importing && onClose()}
      />
      <div className="neo-card relative z-10 flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden p-0">
        <div className="flex items-center justify-between border-b border-line dark:border-[#242A3D] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-tint text-primary">
              <Sparkle size={18} weight="bold" />
            </span>
            <div>
              <h2 className="font-serif-display text-lg font-bold text-ink">
                Quick Menu Templates
              </h2>
              <p className="text-xs text-muted">
                Import ready-made categories &amp; products in one click
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={importing}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-line dark:border-[#283046] text-muted hover:text-ink cursor-pointer"
          >
            <X size={16} weight="bold" />
          </button>
        </div>

        <div className="grid gap-4 overflow-y-auto p-6 sm:grid-cols-12">
          <div className="space-y-2 sm:col-span-5">
            {MENU_TEMPLATES.map((tpl) => {
              const active = tpl.id === selectedId;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    setSelectedId(tpl.id);
                  }}
                  className={`w-full rounded-xl p-3 text-left transition-colors cursor-pointer ${
                    active
                      ? "nav-active"
                      : "card-soft hover:border-primary/50"
                  }`}
                >
                  <p className="text-sm font-bold text-ink">{tpl.title}</p>
                  <p className="mt-0.5 text-[11px] text-muted">
                    {tpl.subtitle}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="card-soft p-4 sm:col-span-7">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
              Included Items ({selected.items.length})
            </p>
            <div className="mt-3 divide-y divide-line dark:divide-[#1E2333]">
              {selected.items.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-2 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold text-ink">{item.name}</p>
                    <p className="text-[11px] text-muted">{item.category}</p>
                  </div>
                  <span className="font-tabular shrink-0 font-extrabold text-primary">
                    RM {item.price.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {error && (
          <p className="px-6 pb-2 text-xs font-semibold text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2.5 border-t border-line dark:border-[#242A3D] bg-surface-soft/50 dark:bg-[#161A26] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={importing}
            className="btn-outline min-h-[40px] px-4 py-2 text-xs"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleImport}
            disabled={importing}
            className="btn-primary min-h-[40px] px-5 py-2 text-xs"
          >
            {importing ? (
              "Importing..."
            ) : (
              <>
                <Check size={14} weight="bold" />
                Import {selected.items.length} Items
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
