import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/middleware";
import { createClient } from "@/lib/supabase/server";

import type { ProductOptionGroup } from "@/lib/types";

type Body = {
  slug: string;
  items: { productId: string; quantity: number; selectedOptionIds?: string[] }[];
  customerName: string;
  customerPhone: string;
  orderType: "pickup" | "delivery";
  pickupDate: string | null;
  pickupTime: string | null;
  notes: string | null;
};

export async function POST(request: NextRequest) {
  const body = (await request.json()) as Body;

  if (!body.items?.length || !body.customerName || !body.customerPhone) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const admin = createAdminClient();

  // Look up the published business
  const { data: business } = await admin
    .from("businesses")
    .select("id, name, published")
    .eq("slug", body.slug)
    .eq("published", true)
    .maybeSingle();
  if (!business) {
    return NextResponse.json({ error: "Store not found" }, { status: 404 });
  }

  // Validate items server-side: fetch real prices, never trust client amounts
  const uniqueProductIds = Array.from(new Set(body.items.map((i) => i.productId)));
  const { data: products } = await admin
    .from("products")
    .select("id, name, price, unit, is_available, option_groups")
    .in("id", uniqueProductIds)
    .eq("business_id", business.id);

  if (!products || products.length !== uniqueProductIds.length) {
    return NextResponse.json({ error: "Some items are no longer available" }, { status: 400 });
  }

  const orderItems = body.items.map((i) => {
    const p = products.find((sp) => sp.id === i.productId)!;
    if (!p.is_available) {
      throw new Error(`"${p.name}" is sold out`);
    }
    const qty = Math.max(1, Math.floor(i.quantity));

    const groups = Array.isArray(p.option_groups)
      ? (p.option_groups as ProductOptionGroup[])
      : [];
    const chosenIds = new Set(i.selectedOptionIds ?? []);
    const chosenNames: string[] = [];
    let optionExtra = 0;

    for (const g of groups) {
      for (const ch of g.choices) {
        if (chosenIds.has(ch.id)) {
          chosenNames.push(ch.name);
          optionExtra += Number(ch.priceModifier || 0);
        }
      }
    }

    const unitPrice = Number((Number(p.price) + optionExtra).toFixed(2));
    const displayName =
      chosenNames.length > 0 ? `${p.name} (${chosenNames.join(", ")})` : p.name;

    return {
      product_id: p.id,
      product_name: displayName,
      unit_price: unitPrice,
      quantity: qty,
      line_total: Number((unitPrice * qty).toFixed(2)),
    };
  });
  const total = Number(orderItems.reduce((s, i) => s + i.line_total, 0).toFixed(2));

  // Identify the ordering user (if logged in)
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Upsert customer record for the business
  let customerId: string | null = null;
  const { data: existingCustomer } = await admin
    .from("customers")
    .select("id")
    .eq("business_id", business.id)
    .eq("whatsapp_phone", body.customerPhone)
    .maybeSingle();

  if (existingCustomer) {
    customerId = existingCustomer.id;
    if (user) {
      await admin.from("customers").update({ user_id: user.id }).eq("id", customerId);
    }
  } else {
    const { data: newCustomer } = await admin
      .from("customers")
      .insert({
        business_id: business.id,
        user_id: user?.id ?? null,
        name: body.customerName,
        whatsapp_phone: body.customerPhone,
      })
      .select("id")
      .single();
    customerId = newCustomer?.id ?? null;
  }

  // Ensure membership row exists for registered customers (points tracking)
  if (user) {
    await admin
      .from("customer_members")
      .upsert(
        { business_id: business.id, user_id: user.id },
        { onConflict: "business_id,user_id" },
      );
  }

  const { data: order, error } = await admin
    .from("orders")
    .insert({
      business_id: business.id,
      customer_id: customerId,
      user_id: user?.id ?? null,
      customer_name: body.customerName,
      customer_phone: body.customerPhone,
      order_type: body.orderType,
      pickup_date: body.pickupDate,
      pickup_time: body.pickupTime,
      notes: body.notes,
      total_amount: total,
      status: "pending",
      payment_status: "unpaid",
    })
    .select("id, order_number")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await admin.from("order_items").insert(
    orderItems.map((i) => ({ ...i, order_id: order.id })),
  );

  return NextResponse.json({ orderId: order.id, orderNumber: order.order_number });
}
