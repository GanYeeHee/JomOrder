import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

const BASE_URL = process.env.AI_BASE_URL; // OpenAI-compatible, e.g. https://api.openai.com/v1
const API_KEY = process.env.AI_API_KEY;
const MODEL = process.env.AI_MODEL ?? "gpt-4o-mini";

type ParsedOrder = {
  customer_name: string | null;
  customer_phone: string | null;
  items: { product_name: string; quantity: number }[];
  pickup_date: string | null;
  pickup_time: string | null;
  order_type: "pickup" | "delivery";
  notes: string | null;
};

const SYSTEM_PROMPT = `You extract structured food-order data from messy WhatsApp messages for Malaysian home food sellers.
Return ONLY valid JSON matching this schema:
{
  "customer_name": string | null,
  "customer_phone": string | null,
  "items": [{"product_name": string, "quantity": number}],
  "pickup_date": "YYYY-MM-DD" | null,
  "pickup_time": "HH:MM" (24h) | null,
  "order_type": "pickup" | "delivery",
  "notes": string | null
}
Rules:
- The seller's menu is given; match item names to menu products when possible, otherwise keep the customer's wording.
- "tomorrow"/"esok" etc. must be resolved to a date relative to the provided today's date.
- Do not invent data you cannot find; use null.
- Quantity defaults to 1 if not stated.`;

export async function POST(request: NextRequest) {
  if (!BASE_URL || !API_KEY) {
    return NextResponse.json(
      { error: "AI is not configured. Set AI_BASE_URL, AI_API_KEY and AI_MODEL env vars." },
      { status: 503 },
    );
  }

  const { text } = (await request.json()) as { text: string };
  if (!text?.trim()) {
    return NextResponse.json({ error: "Empty message" }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: business } = await supabase
    .from("businesses")
    .select("id")
    .eq("owner_id", user.id)
    .maybeSingle();
  if (!business) {
    return NextResponse.json({ error: "No business found" }, { status: 400 });
  }

  const { data: products } = await supabase
    .from("products")
    .select("name")
    .eq("business_id", business.id);

  const today = new Date().toISOString().slice(0, 10);

  const res = await fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `Today's date: ${today}\nMenu: ${(products ?? [])
            .map((p) => p.name)
            .join(", ")}\n\nMessage:\n${text}`,
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0,
    }),
  });

  if (!res.ok) {
    return NextResponse.json(
      { error: `AI request failed (${res.status})` },
      { status: 502 },
    );
  }

  const data = await res.json();
  let parsed: ParsedOrder;
  try {
    parsed = JSON.parse(data.choices[0].message.content);
  } catch {
    return NextResponse.json({ error: "AI returned invalid JSON" }, { status: 502 });
  }

  // Log for auditing
  await supabase.from("ai_parsing_logs").insert({
    business_id: business.id,
    raw_text: text,
    parsed_json: parsed,
  });

  return NextResponse.json({ parsed });
}
