export const formatRM = (amount: number) =>
  `RM${amount.toFixed(2).replace(/\.00$/, "")}`;

export function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/[\s_]+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "") ||
    `store-${Math.random().toString(36).slice(2, 8)}`
  );
}

// Build a WhatsApp deep link with CRLF (\r\n) line breaks so Windows Desktop & Web preserve newlines.
export function buildWhatsAppLink(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, "");
  // Malaysian numbers: 6012xxxxxxx; strip leading 0 for local formats
  const normalized = digits.startsWith("0") ? `6${digits}` : digits;
  const crlfMessage = message.replace(/\r?\n/g, "\r\n");
  return `https://api.whatsapp.com/send?phone=${normalized}&text=${encodeURIComponent(crlfMessage)}`;
}

export function buildOrderSummary(opts: {
  storeName: string;
  orderNumber: string;
  items: { name: string; quantity: number; unit: string; lineTotal: number }[];
  total: number;
  customerName: string;
  customerPhone?: string;
  orderType: string;
  pickupDate?: string | null;
  pickupTime?: string | null;
  notes?: string | null;
  pointsRedeemed?: number;
  discountAmount?: number;
}): string {
  const divider = "────────────────────";
  const lines = [
    `*NEW ORDER · ${opts.storeName}*`,
    `Order ID: \`${opts.orderNumber}\``,
    divider,
    `*ORDER ITEMS*`,
    ...opts.items.map(
      (i) =>
        `• ${i.quantity}× ${i.name} — *RM${Number(i.lineTotal).toFixed(2)}*`,
    ),
    divider,
  ];

  if (Number(opts.discountAmount ?? 0) > 0) {
    lines.push(
      `Points Redeemed (${opts.pointsRedeemed ?? 0} pts): -RM${Number(opts.discountAmount).toFixed(2)}`,
    );
  }

  lines.push(
    `*TOTAL: RM${Number(opts.total).toFixed(2)}*`,
    divider,
    `*CUSTOMER DETAILS*`,
    `• Name: *${opts.customerName}*`,
  );

  if (opts.customerPhone) {
    lines.push(`• WhatsApp: ${opts.customerPhone}`);
  }

  lines.push(
    `• Fulfilment: *${opts.orderType === "pickup" ? "Pickup" : "Delivery"}*`,
  );

  if (opts.pickupDate || opts.pickupTime) {
    lines.push(
      `• Schedule: ${[opts.pickupDate, opts.pickupTime].filter(Boolean).join(" · ")}`,
    );
  }

  if (opts.notes) {
    lines.push(`• Notes: _${opts.notes}_`);
  }

  lines.push(divider, `_Sent via JomOrder_`);
  return lines.join("\n");
}
