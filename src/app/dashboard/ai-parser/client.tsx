"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkle, Check, X } from "@phosphor-icons/react";
import { createClient } from "@/lib/supabase/client";
import type { Product } from "@/lib/types";
import { formatRM } from "@/lib/utils";
import { PageHeader } from "@/components/page-header";
import { sounds } from "@/utils/audio";

type ParsedItem = { product_name: string; quantity: number };
type Parsed = {
  customer_name: string | null;
  customer_phone: string | null;
  items: ParsedItem[];
  pickup_date: string | null;
  pickup_time: string | null;
  order_type: "pickup" | "delivery";
  notes: string | null;
};

export function AIParserClient({ products }: { products: Product[] }) {
  const router = useRouter();
  const supabase = createClient();
  const [text, setText] = useState("");
  const [parsed, setParsed] = useState<Parsed | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [items, setItems] = useState<ParsedItem[]>([]);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [orderType, setOrderType] = useState<"pickup" | "delivery">("pickup");

  async function parse() {
    sounds.playTap();
    setLoading(true);
    setError(null);
    setSavedMsg(null);
    const res = await fetch("/api/ai-parse", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      sounds.playWarning();
      setError(data.error);
      return;
    }
    sounds.playCheckoutSuccess();
    const p = data.parsed as Parsed;
    setParsed(p);
    setName(p.customer_name ?? "");
    setPhone(p.customer_phone ?? "");
    setItems(p.items ?? []);
    setDate(p.pickup_date ?? "");
    setTime(p.pickup_time ?? "");
    setOrderType(p.order_type ?? "pickup");
  }

  function matchPrice(itemName: string): number {
    const lower = itemName.toLowerCase();
    const found = products.find(
      (p) =>
        lower.includes(p.name.toLowerCase()) ||
        p.name.toLowerCase().includes(lower),
    );
    return found?.price ?? 0;
  }

  async function confirmOrder() {
    sounds.playTap();
    setSaving(true);
    setError(null);
    const rows = items.map((i) => {
      const lower = i.product_name.toLowerCase();
      const product = products.find(
        (p) =>
          lower.includes(p.name.toLowerCase()) ||
          p.name.toLowerCase().includes(lower),
      );
      const price = product?.price ?? matchPrice(i.product_name);
      return {
        product_id: product?.id ?? null,
        product_name: product?.name ?? i.product_name,
        unit_price: price,
        quantity: i.quantity,
        line_total: Number((price * i.quantity).toFixed(2)),
      };
    });
    const total = Number(rows.reduce((s, r) => s + r.line_total, 0).toFixed(2));

    const { data: business } = await supabase
      .from("businesses")
      .select("id")
      .maybeSingle();

    const { data: order, error } = await supabase
      .from("orders")
      .insert({
        business_id: business!.id,
        customer_name: name || "WhatsApp customer",
        customer_phone: phone || "unknown",
        order_type: orderType,
        pickup_date: date || null,
        pickup_time: time || null,
        notes: parsed?.notes ?? null,
        total_amount: total,
        status: "confirmed",
        payment_status: "unpaid",
      })
      .select("id, order_number")
      .single();
    if (error) {
      sounds.playWarning();
      setError(error.message);
      setSaving(false);
      return;
    }
    await supabase
      .from("order_items")
      .insert(rows.map((r) => ({ ...r, order_id: order.id })));

    setSaving(false);
    sounds.playCheckoutSuccess();
    setSavedMsg(`Order ${order.order_number} created`);
    setParsed(null);
    setText("");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        chip="AI Extraction"
        title="AI Order Parser"
        subtitle="Paste a customer's WhatsApp message — AI extracts the order, you confirm, it's saved."
        icon={<Sparkle size={18} weight="bold" />}
      />

      <div className="neo-card p-6">
        <label className="label">WhatsApp message</label>
        <textarea
          className="input min-h-32"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Hi aunty! I want 30 pcs of seri muka and 20 pcs of kuih lapis for Saturday. Pickup at 9am. Thanks!"
        />
        <button
          type="button"
          onClick={parse}
          disabled={loading || !text.trim()}
          className="btn-primary mt-4"
        >
          <Sparkle size={16} weight="bold" />
          {loading ? "Parsing..." : "Parse with AI"}
        </button>
        {error && (
          <p className="mt-3 text-sm font-semibold text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
      </div>

      {parsed && (
        <div className="neo-card p-6">
          <div className="border-b-2 border-dashed border-line dark:border-[#242A3D] pb-3 mb-4">
            <h2 className="font-serif-display text-lg font-bold text-ink">
              Extracted order draft
            </h2>
          </div>

          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="label">Customer name</label>
                <input
                  className="input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div>
                <label className="label">WhatsApp</label>
                <input
                  className="input font-tabular"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="label">Items</label>
              <div className="space-y-2">
                {items.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      className="input flex-1"
                      value={item.product_name}
                      onChange={(e) =>
                        setItems((arr) =>
                          arr.map((it, i) =>
                            i === idx
                              ? { ...it, product_name: e.target.value }
                              : it,
                          ),
                        )
                      }
                    />
                    <input
                      type="number"
                      min={1}
                      className="input font-tabular w-20"
                      value={item.quantity}
                      onChange={(e) =>
                        setItems((arr) =>
                          arr.map((it, i) =>
                            i === idx
                              ? { ...it, quantity: Math.max(1, +e.target.value) }
                              : it,
                          ),
                        )
                      }
                    />
                    <span className="font-tabular w-24 text-right text-sm font-bold text-ink">
                      {formatRM(matchPrice(item.product_name) * item.quantity)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setItems((arr) => arr.filter((_, i) => i !== idx))
                      }
                      aria-label="Remove item"
                      className="btn-outline px-2.5 py-2 text-xs text-red-600 dark:text-red-400"
                    >
                      <X size={14} weight="bold" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="label">Date</label>
                <input
                  type="date"
                  className="input font-tabular"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>
              <div>
                <label className="label">Time</label>
                <input
                  type="time"
                  className="input font-tabular"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                />
              </div>
              <div>
                <label className="label">Type</label>
                <select
                  className="input"
                  value={orderType}
                  onChange={(e) =>
                    setOrderType(e.target.value as "pickup" | "delivery")
                  }
                >
                  <option value="pickup">Pickup</option>
                  <option value="delivery">Delivery</option>
                </select>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={confirmOrder}
            disabled={saving}
            className="btn-primary mt-5 w-full"
          >
            <Check size={16} weight="bold" />
            {saving ? "Creating..." : "Confirm & create order"}
          </button>
        </div>
      )}

      {savedMsg && (
        <div className="neo-card flex items-center gap-2 bg-violet-tint p-4 text-sm font-bold text-primary">
          <Check size={16} weight="bold" />
          <span>{savedMsg}</span>
        </div>
      )}
    </div>
  );
}
