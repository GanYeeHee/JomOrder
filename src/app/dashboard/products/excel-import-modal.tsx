"use client";

import { useRef, useState } from "react";
import * as XLSX from "xlsx";
import {
  FileXls,
  DownloadSimple,
  UploadSimple,
  X,
  Check,
  Trash,
  WarningCircle,
} from "@phosphor-icons/react";
import { createClient } from "@/lib/supabase/client";
import type { Category } from "@/lib/types";
import { sounds } from "@/utils/audio";

interface ParsedRow {
  id: string;
  name: string;
  categoryName: string;
  price: number;
  unit: string;
  description: string;
  isValid: boolean;
  error?: string;
}

export function ExcelBulkImportModal({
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
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [fileName, setFileName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleDownloadTemplate = () => {
    sounds.playTap();
    const sheetRows = [
      [
        "Product Name*",
        "Category*",
        "Price RM*",
        "Unit",
        "Description",
      ],
      ["Kuih Seri Muka", "Steamed Kuih", 2.0, "pcs", "Pandan custard over glutinous rice"],
      ["Kuih Lapis", "Steamed Kuih", 1.5, "pcs", "Soft steamed layered coconut kuih"],
      ["Teh Tarik Kaw (500ml)", "Bottled Drinks", 6.5, "bottle", "Creamy pulled milk tea"],
      ["Nasi Lemak Ayam Berempah", "Mains", 11.5, "pack", "Coconut rice with spiced fried chicken"],
    ];

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(sheetRows);
    ws["!cols"] = [
      { wch: 26 },
      { wch: 18 },
      { wch: 12 },
      { wch: 12 },
      { wch: 36 },
    ];
    XLSX.utils.book_append_sheet(wb, ws, "JomOrder_Menu_Template");
    XLSX.writeFile(wb, "JomOrder_Menu_Template.xlsx");
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    sounds.playTap();
    setFileName(file.name);
    setError(null);

    try {
      const buffer = await file.arrayBuffer();
      const wb = XLSX.read(buffer, { type: "array" });
      const firstSheet = wb.SheetNames[0];
      if (!firstSheet) {
        setError("Empty workbook.");
        return;
      }
      const ws = wb.Sheets[firstSheet];
      const raw = XLSX.utils.sheet_to_json<unknown[]>(ws, {
        header: 1,
        defval: "",
      });

      const parsed: ParsedRow[] = [];
      for (let idx = 1; idx < raw.length; idx++) {
        const line = raw[idx];
        if (!Array.isArray(line)) continue;
        const name = String(line[0] ?? "").trim();
        const categoryName = String(line[1] ?? "").trim();
        const priceRaw = String(line[2] ?? "").replace(/[^0-9.-]/g, "");
        const price = Number.parseFloat(priceRaw);
        const unit = String(line[3] ?? "").trim() || "pcs";
        const description = String(line[4] ?? "").trim();

        if (!name && !categoryName && !priceRaw) continue;

        let valid = true;
        let errMsg: string | undefined;
        if (!name) {
          valid = false;
          errMsg = "Missing product name";
        } else if (Number.isNaN(price) || price < 0) {
          valid = false;
          errMsg = "Invalid price";
        }

        parsed.push({
          id: `${idx}-${name}`,
          name,
          categoryName,
          price: Number.isNaN(price) ? 0 : price,
          unit,
          description,
          isValid: valid,
          error: errMsg,
        });
      }

      if (parsed.length === 0) {
        setError("No product rows found below header row.");
      }
      setRows(parsed);
    } catch {
      sounds.playWarning();
      setError("Could not read file. Please upload a valid .xlsx, .xls, or .csv file.");
    }
  };

  const validRows = rows.filter((r) => r.isValid);

  const handleImport = async () => {
    if (validRows.length === 0) return;
    sounds.playTap();
    setSaving(true);
    setError(null);
    const supabase = createClient();

    try {
      const catMap = new Map(
        existingCategories.map((c) => [c.name.toLowerCase(), c.id]),
      );

      const neededCategories = Array.from(
        new Set(
          validRows
            .map((r) => r.categoryName)
            .filter((name) => name && !catMap.has(name.toLowerCase())),
        ),
      );

      let nextSort = existingCategories.length;
      for (const catName of neededCategories) {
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

      const payload = validRows.map((r) => ({
        business_id: businessId,
        name: r.name,
        price: Number(r.price.toFixed(2)),
        unit: r.unit || "pcs",
        description: r.description || null,
        category_id: r.categoryName
          ? catMap.get(r.categoryName.toLowerCase()) ?? null
          : null,
        is_available: true,
      }));

      const { error: prodErr } = await supabase.from("products").insert(payload);
      if (prodErr) throw prodErr;

      sounds.playCheckoutSuccess();
      onImported();
      onClose();
    } catch (err: unknown) {
      sounds.playWarning();
      setError(err instanceof Error ? err.message : "Failed to import products");
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50"
        onClick={() => !saving && onClose()}
      />
      <div className="neo-card relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden p-0">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-line dark:border-[#242A3D] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
              <FileXls size={20} weight="bold" />
            </span>
            <div>
              <h2 className="font-serif-display text-lg font-bold text-ink">
                Excel Bulk Import
              </h2>
              <p className="text-xs text-muted">
                Upload .xlsx, .xls, or .csv to add products &amp; categories at once
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-line dark:border-[#283046] text-muted hover:text-ink cursor-pointer"
          >
            <X size={16} weight="bold" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 overflow-y-auto p-6">
          <div className="card-soft flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="text-xs font-bold text-ink">
                Step 1 · Download Excel Template
              </p>
              <p className="mt-0.5 text-[11px] text-muted">
                Columns: Product Name*, Category*, Price RM*, Unit, Description
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="btn-outline min-h-[38px] px-3.5 py-2 text-xs"
            >
              <DownloadSimple size={14} weight="bold" />
              Download Template
            </button>
          </div>

          <div
            onClick={() => fileRef.current?.click()}
            className="card-soft flex cursor-pointer flex-col items-center justify-center border-dashed p-6 text-center hover:border-primary transition-colors"
          >
            <UploadSimple size={24} weight="bold" className="text-primary" />
            <p className="mt-2 text-sm font-bold text-ink">
              {fileName ? fileName : "Click to choose .xlsx / .xls / .csv file"}
            </p>
            <p className="mt-0.5 text-xs text-muted">
              Missing categories will be created automatically
            </p>
            <input
              ref={fileRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-red-300 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-4 py-2.5 text-xs font-semibold text-red-600 dark:text-red-400">
              <WarningCircle size={15} weight="bold" />
              <span>{error}</span>
            </div>
          )}

          {rows.length > 0 && (
            <div className="neo-card overflow-hidden p-0">
              <div className="flex items-center justify-between border-b border-dashed border-line dark:border-[#242A3D] px-4 py-2.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
                  Preview ({validRows.length}/{rows.length} valid)
                </span>
              </div>
              <div className="max-h-60 overflow-y-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-line dark:border-[#1E2333] text-left text-[10px] font-bold uppercase tracking-wider text-muted">
                      <th className="px-4 py-2">Product</th>
                      <th className="px-4 py-2">Category</th>
                      <th className="px-4 py-2 text-right">Price</th>
                      <th className="px-4 py-2">Unit</th>
                      <th className="px-4 py-2 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line dark:divide-[#1E2333]">
                    {rows.map((r) => (
                      <tr
                        key={r.id}
                        className={
                          r.isValid ? "" : "bg-red-50/70 dark:bg-red-950/30"
                        }
                      >
                        <td className="px-4 py-2 font-bold text-ink">
                          {r.name || "—"}
                          {!r.isValid && (
                            <span className="ml-2 text-[10px] font-semibold text-red-600 dark:text-red-400">
                              ({r.error})
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-2 text-muted">
                          {r.categoryName || "Uncategorized"}
                        </td>
                        <td className="font-tabular px-4 py-2 text-right font-bold text-primary">
                          RM {r.price.toFixed(2)}
                        </td>
                        <td className="px-4 py-2 text-muted">{r.unit}</td>
                        <td className="px-4 py-2 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              setRows((prev) =>
                                prev.filter((item) => item.id !== r.id),
                              )
                            }
                            className="text-muted hover:text-red-600 cursor-pointer"
                          >
                            <Trash size={14} weight="bold" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 border-t border-line dark:border-[#242A3D] bg-surface-soft/50 dark:bg-[#161A26] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="btn-outline min-h-[40px] px-4 py-2 text-xs"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleImport}
            disabled={saving || validRows.length === 0}
            className="btn-primary min-h-[40px] px-5 py-2 text-xs"
          >
            <Check size={14} weight="bold" />
            {saving
              ? "Importing..."
              : `Import ${validRows.length} Product${validRows.length === 1 ? "" : "s"}`}
          </button>
        </div>
      </div>
    </div>
  );
}
