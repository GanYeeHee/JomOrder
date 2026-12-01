import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/middleware";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ orderId: string }> },
) {
  const { orderId } = await context.params;
  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json(
      { error: "Please attach a valid receipt image." },
      { status: 400 },
    );
  }

  if (file.size > 10 * 1024 * 1024) {
    return NextResponse.json(
      { error: "Receipt file must be under 10MB." },
      { status: 400 },
    );
  }

  const admin = createAdminClient();

  const { data: order } = await admin
    .from("orders")
    .select("id, business_id")
    .eq("id", orderId)
    .maybeSingle();

  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `receipts/${order.business_id}/${order.id}-${Date.now()}.${ext}`;
  const arrayBuffer = await file.arrayBuffer();

  const { error: uploadErr } = await admin.storage
    .from("jomorder")
    .upload(path, arrayBuffer, {
      contentType: file.type || "image/jpeg",
      upsert: true,
    });

  if (uploadErr) {
    return NextResponse.json({ error: uploadErr.message }, { status: 500 });
  }

  const { data: publicData } = admin.storage
    .from("jomorder")
    .getPublicUrl(path);
  const receiptUrl = publicData.publicUrl;

  const { error: updateErr } = await admin
    .from("orders")
    .update({ payment_receipt_url: receiptUrl })
    .eq("id", order.id);

  if (updateErr) {
    return NextResponse.json({ error: updateErr.message }, { status: 500 });
  }

  return NextResponse.json({ receiptUrl });
}
