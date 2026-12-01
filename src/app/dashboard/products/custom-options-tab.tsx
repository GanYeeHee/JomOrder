"use client";

import { useState } from "react";
import {
  SlidersHorizontal,
  Plus,
  PencilSimple,
  Trash,
  X,
  Check,
  Sparkle,
} from "@phosphor-icons/react";
import { createClient } from "@/lib/supabase/client";
import type { ProductOptionGroup, ProductOptionChoice } from "@/lib/types";
import { sounds } from "@/utils/audio";

const STARTER_PRESETS: Record<string, Omit<ProductOptionGroup, "id">> = {
  sugar: {
    name: "甜度 (Sugar Level)",
    type: "radio",
    required: true,
    choices: [
      { id: "sug_100", name: "正常糖 (100%)", priceModifier: 0, isDefault: true },
      { id: "sug_70", name: "少糖 (70%)", priceModifier: 0 },
      { id: "sug_50", name: "半糖 (50%)", priceModifier: 0 },
      { id: "sug_30", name: "微糖 (30%)", priceModifier: 0 },
      { id: "sug_0", name: "无糖 (0%)", priceModifier: 0 },
    ],
  },
  ice: {
    name: "冰量 (Ice Level)",
    type: "radio",
    required: true,
    choices: [
      { id: "ice_norm", name: "正常冰 (Regular)", priceModifier: 0, isDefault: true },
      { id: "ice_less", name: "少冰 (Less Ice)", priceModifier: 0 },
      { id: "ice_none", name: "去冰 (No Ice)", priceModifier: 0 },
      { id: "ice_warm", name: "温热 (Warm)", priceModifier: 0 },
    ],
  },
  toppings: {
    name: "加料 (Toppings)",
    type: "checkbox",
    required: false,
    choices: [
      { id: "top_boba", name: "黑糖珍珠 (Boba)", priceModifier: 1.0 },
      { id: "top_coco", name: "椰果 (Coconut Jelly)", priceModifier: 1.0 },
      { id: "top_grass", name: "嫩仙草 (Grass Jelly)", priceModifier: 1.0 },
      { id: "top_foam", name: "芝士奶盖 (Cheese Foam)", priceModifier: 2.0 },
    ],
  },
  size: {
    name: "规格 / 份量 (Size)",
    type: "radio",
    required: true,
    choices: [
      { id: "sz_m", name: "标准 Regular", priceModifier: 0, isDefault: true },
      { id: "sz_l", name: "大份 Large", priceModifier: 2.0 },
    ],
  },
};

export function CustomOptionsTab({
  businessId,
  templates,
  onChange,
  modalOpen,
  onCloseModal,
  onOpenNewModal,
}: {
  businessId: string;
  templates: ProductOptionGroup[];
  onChange: (next: ProductOptionGroup[]) => void;
  modalOpen: boolean;
  onCloseModal: () => void;
  onOpenNewModal: () => void;
}) {
  const [editingGroup, setEditingGroup] = useState<ProductOptionGroup | null>(
    null,
  );
  const [name, setName] = useState("");
  const [type, setType] = useState<"radio" | "checkbox">("radio");
  const [required, setRequired] = useState(true);
  const [choices, setChoices] = useState<ProductOptionChoice[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient();

  const persist = async (next: ProductOptionGroup[]) => {
    setSaving(true);
    setError(null);
    const { error: err } = await supabase
      .from("businesses")
      .update({ option_templates: next })
      .eq("id", businessId);
    setSaving(false);
    if (err) {
      sounds.playWarning();
      setError(err.message);
      return false;
    }
    sounds.playCheckoutSuccess();
    onChange(next);
    return true;
  };

  const openEdit = (group: ProductOptionGroup | null) => {
    sounds.playTap();
    setEditingGroup(group);
    setName(group?.name ?? "");
    setType(group?.type ?? "radio");
    setRequired(group?.required ?? true);
    setChoices(
      group?.choices?.length
        ? group.choices.map((c) => ({ ...c }))
        : [{ id: `ch_${Date.now()}_1`, name: "", priceModifier: 0 }],
    );
    setError(null);
    onOpenNewModal();
  };

  const addStarter = async (key: keyof typeof STARTER_PRESETS) => {
    sounds.playTap();
    const tpl = STARTER_PRESETS[key];
    const newGroup: ProductOptionGroup = {
      id: `tpl_${key}_${Date.now().toString(36)}`,
      name: tpl.name,
      type: tpl.type,
      required: tpl.required,
      choices: tpl.choices.map((c) => ({
        ...c,
        id: `${c.id}_${Date.now().toString(36).slice(-3)}`,
      })),
    };
    await persist([...templates, newGroup]);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const validChoices = choices
      .filter((c) => c.name.trim())
      .map((c) => ({
        ...c,
        name: c.name.trim(),
        priceModifier: Number(c.priceModifier) || 0,
      }));
    if (!name.trim() || validChoices.length === 0) {
      sounds.playWarning();
      setError("Please enter a group name and at least one choice.");
      return;
    }

    const groupObj: ProductOptionGroup = {
      id: editingGroup?.id ?? `tpl_${Date.now().toString(36)}`,
      name: name.trim(),
      type,
      required,
      choices: validChoices,
    };

    const next = editingGroup
      ? templates.map((t) => (t.id === editingGroup.id ? groupObj : t))
      : [...templates, groupObj];

    const ok = await persist(next);
    if (ok) {
      setEditingGroup(null);
      onCloseModal();
    }
  };

  const handleDelete = async (group: ProductOptionGroup) => {
    sounds.playTap();
    if (!confirm(`Delete "${group.name}" from Custom Options?`)) return;
    await persist(templates.filter((t) => t.id !== group.id));
  };

  const isModalVisible = modalOpen || editingGroup !== null;

  return (
    <div className="space-y-4">
      {/* Quick Starter Presets Bar */}
      <div className="card-soft flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-2">
          <Sparkle size={15} weight="bold" className="text-primary" />
          <span className="text-xs font-bold text-ink">
            1-Click Starter Templates:
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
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
              disabled={saving}
              onClick={() => addStarter(key)}
              className="rounded-full border border-primary/25 bg-violet-tint px-3 py-1.5 text-xs font-bold text-primary hover:border-primary transition-colors cursor-pointer"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {error && !isModalVisible && (
        <p className="text-xs font-semibold text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      {/* Saved Custom Options Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {templates.length === 0 && (
          <div className="neo-card col-span-full border-dashed p-10 text-center">
            <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-tint text-primary">
              <SlidersHorizontal size={22} weight="bold" />
            </span>
            <p className="mt-3 text-sm font-bold text-ink">
              No custom options yet
            </p>
            <p className="mt-1 text-xs text-muted">
              Create reusable options here (like Sugar Level, Ice, Toppings),
              then attach them to any product in 1 click.
            </p>
          </div>
        )}

        {templates.map((g) => (
          <div
            key={g.id}
            className="neo-card flex flex-col justify-between gap-3 p-5"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-ink">{g.name}</h3>
                  <div className="mt-1 flex items-center gap-1.5">
                    <span className="badge-soft text-[10px]">
                      {g.type === "radio" ? "Single Choice" : "Multi-Select"}
                    </span>
                    {g.required && (
                      <span className="badge border border-primary/25 bg-violet-tint text-[10px] text-primary">
                        Required
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(g)}
                    className="btn-outline min-h-[32px] min-w-[32px] px-2.5 py-1 text-xs"
                  >
                    <PencilSimple size={13} weight="bold" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(g)}
                    className="btn-outline min-h-[32px] min-w-[32px] px-2.5 py-1 text-xs text-red-600 dark:text-red-400"
                  >
                    <Trash size={13} weight="bold" />
                  </button>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {g.choices.map((c) => (
                  <span
                    key={c.id}
                    className="rounded-lg border border-line dark:border-[#283046] bg-surface-soft/70 dark:bg-[#1C2030] px-2.5 py-1 text-[11px] font-semibold text-ink"
                  >
                    {c.name}
                    {Number(c.priceModifier) > 0 && (
                      <span className="font-tabular ml-1 text-primary">
                        +RM{Number(c.priceModifier).toFixed(2)}
                      </span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create / Edit Custom Option Modal */}
      {isModalVisible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => {
              setEditingGroup(null);
              onCloseModal();
            }}
          />
          <form
            onSubmit={handleSave}
            className="neo-card relative z-10 max-h-[88vh] w-full max-w-md overflow-y-auto p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-line dark:border-[#242A3D] pb-3">
              <h2 className="font-serif-display text-xl font-bold text-ink">
                {editingGroup ? "Edit Custom Option" : "New Custom Option"}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setEditingGroup(null);
                  onCloseModal();
                }}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-line dark:border-[#283046] text-muted hover:text-ink cursor-pointer"
              >
                <X size={16} weight="bold" />
              </button>
            </div>

            <div>
              <label className="label">Option Group Name</label>
              <input
                required
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Sugar Level / Spice Level"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Selection Type</label>
                <select
                  className="input"
                  value={type}
                  onChange={(e) =>
                    setType(e.target.value as "radio" | "checkbox")
                  }
                >
                  <option value="radio">Single Choice (Radio)</option>
                  <option value="checkbox">Multi-Select (Checkbox)</option>
                </select>
              </div>
              <div className="flex items-end pb-2.5">
                <label className="flex items-center gap-2 text-xs font-bold text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-primary"
                    checked={required}
                    onChange={(e) => setRequired(e.target.checked)}
                  />
                  Required selection
                </label>
              </div>
            </div>

            <div>
              <label className="label">Choices</label>
              <div className="space-y-2">
                {choices.map((c) => (
                  <div key={c.id} className="flex items-center gap-2">
                    <input
                      className="input flex-1 py-2 text-xs"
                      value={c.name}
                      onChange={(e) =>
                        setChoices((prev) =>
                          prev.map((x) =>
                            x.id === c.id ? { ...x, name: e.target.value } : x,
                          ),
                        )
                      }
                      placeholder="Choice name (e.g. Less Sweet)"
                    />
                    <div className="flex items-center gap-1">
                      <span className="font-tabular text-[11px] text-muted">
                        +RM
                      </span>
                      <input
                        type="number"
                        step="0.5"
                        className="input font-tabular w-20 py-2 text-xs"
                        value={c.priceModifier}
                        onChange={(e) =>
                          setChoices((prev) =>
                            prev.map((x) =>
                              x.id === c.id
                                ? {
                                    ...x,
                                    priceModifier:
                                      parseFloat(e.target.value) || 0,
                                  }
                                : x,
                            ),
                          )
                        }
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setChoices((prev) => prev.filter((x) => x.id !== c.id))
                      }
                      className="text-muted hover:text-red-500 cursor-pointer"
                    >
                      <Trash size={14} weight="bold" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    setChoices((prev) => [
                      ...prev,
                      {
                        id: `ch_${Date.now()}_${prev.length + 1}`,
                        name: "",
                        priceModifier: 0,
                      },
                    ]);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline cursor-pointer"
                >
                  <Plus size={12} weight="bold" />
                  Add choice
                </button>
              </div>
            </div>

            {error && (
              <p className="text-xs font-semibold text-red-600 dark:text-red-400">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setEditingGroup(null);
                  onCloseModal();
                }}
                className="btn-outline min-h-[40px] px-4 py-2 text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="btn-primary min-h-[40px] px-5 py-2 text-xs"
              >
                <Check size={14} weight="bold" />
                {saving ? "Saving..." : "Save Option"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
