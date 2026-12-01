export const formatRM = (amount: number) =>
  `RM${amount.toFixed(2).replace(/\.00$/, "")}`;

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "") || `store-${Math.random().toString(36).slice(2, 8)}`;
}

// Build a wa.me deep link with prefilled order summary text.
export function buildWhatsAppLink(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, "");
  // Malaysian numbers: 6012xxxxxxx; strip leading 0 for local formats
  const normalized = digits.startsWith("0") ? `6${digits}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function buildOrderSummary(opts: {
  storeName: string;
  orderNumber: string;
  items: { name: string; quantity: number; unit: string; lineTotal: number }[];
  total: number;
  customerName: string;
  orderType: string;
  pickupDate?: string | null;
  pickupTime?: string | null;
}): string {
  const lines = [
    `*${opts.storeName} — New Order ${opts.orderNumber}*`,
    ``,
    ...opts.items.map(
      (i) => `• ${i.name} × ${i.quantity} ${i.unit} = ${formatRM(i.lineTotal)}`,
    ),
    ``,
    `*Total: ${formatRM(opts.total)}*`,
    ``,
    `Name: ${opts.customerName}`,
    `Type: ${opts.orderType === "pickup" ? "Pickup" : "Delivery"}`,
  ];
  if (opts.pickupDate) lines.push(`Date: ${opts.pickupDate}`);
  if (opts.pickupTime) lines.push(`Time: ${opts.pickupTime}`);
  lines.push(``, `Order placed via JomOrder ✅`);
  return lines.join("\n");
}
