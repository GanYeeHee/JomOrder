# JomOrder 🇲🇾

**Your home food business, organised.**

JomOrder is an AI-powered order management platform for Malaysian home-based
food sellers (kuih, home bakers, catering). Merchants get their own online
storefront; customers order without installing anything; every order can be
sent to the seller's WhatsApp with one tap; loyalty points keep customers
coming back.

Built for the **ILMUcode: Jom Bina Hackathon** (YTL AI Labs).

## Core Flow

1. Merchant registers → creates a store (auto-generated shareable link)
2. Merchant adds products (name, price, photo, availability)
3. Merchant shares the store link (e.g. `/s/aisyahs-kuih`) on WhatsApp
4. Customer browses the menu → adds to cart → checks out (WhatsApp phone required)
5. Order is saved in the system → confirmation page shows a formatted order
   summary → customer taps **"Send order via WhatsApp"**
6. Merchant sees the order in the dashboard (and in WhatsApp)
7. Production planner shows how many of each item to make per date
8. Bonus: merchants can paste WhatsApp order text and let AI extract a draft
   order (human confirmation required before saving)

## Tech Stack

| Layer      | Tech                                      |
| ---------- | ----------------------------------------- |
| Framework  | Next.js (App Router) + TypeScript         |
| UI         | Tailwind CSS v4                           |
| Database   | Supabase (PostgreSQL + RLS multi-tenancy) |
| Auth       | Supabase Auth (merchant & customer roles) |
| Storage    | Supabase Storage (product images)         |
| AI         | OpenAI-compatible chat completions API    |
| Deployment | Vercel                                    |

## Getting Started

### 1. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Run `supabase/schema.sql` in **SQL Editor** (creates tables, RLS policies,
   triggers, storage bucket)
3. In **Auth → Providers**, disable "Confirm email" for quick testing (optional)

### 2. Configure environment

```bash
cp .env.example .env.local
# Fill in NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
```

AI parsing is optional; set `AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL` to enable
(any OpenAI-compatible endpoint).

### 3. Run

```bash
npm install
npm run dev
```

## Security Design

- **Multi-tenancy**: every business row is scoped by `business_id`; RLS
  policies ensure a merchant can only ever touch their own data
- **Server-side price validation**: order amounts are computed from the
  database, never from the client
- **No service-role key in the browser**: order creation runs in a Route
  Handler; the anon key never bypasses RLS
- **Append-only point ledger**: loyalty points are awarded by a DB trigger
  when an order is marked paid (idempotent per order)

## Roadmap

- [ ] WhatsApp Business API integration (inbound message parsing)
- [ ] Points redemption (discounts, free items)
- [ ] Payment gateway (DuitNow QR)
- [ ] Multi-branch support

---

*Built with ILMUcode during the Jom Bina Build Week, 1–7 December 2026.*
