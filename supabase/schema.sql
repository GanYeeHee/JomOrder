-- ============================================================
-- JomOrder Database Schema
-- Multi-tenant SaaS: merchants run storefronts, customers order,
-- loyalty points accumulate per business.
-- Run this file in Supabase SQL Editor.
-- ============================================================

-- ---------- Enums ----------
create type user_role as enum ('merchant', 'customer');
create type order_status as enum ('pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled');
create type payment_status as enum ('unpaid', 'paid');
create type order_type as enum ('pickup', 'delivery');

-- ---------- profiles ----------
-- One row per auth user. role decides which UI they get.
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role user_role not null default 'customer',
  full_name text,
  whatsapp_phone text,
  created_at timestamptz not null default now()
);

-- ---------- businesses ----------
create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  slug text not null unique,
  description text,
  whatsapp_phone text not null, -- where customers send the order summary
  logo_url text,
  cover_url text,
  qr_url text,
  bank_name text,
  bank_account_no text,
  bank_account_name text,
  published boolean not null default false,
  points_rate numeric not null default 1.0, -- points earned per RM1 spent
  redeem_points_per_rm int not null default 20, -- 20 pts = RM 1 off (0 = disabled)
  min_redeem_points int not null default 20,
  option_templates jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- ---------- categories ----------
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- products ----------
create table public.products (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  description text,
  price numeric not null check (price >= 0),
  unit text not null default 'pcs',
  image_url text,
  is_available boolean not null default true,
  option_groups jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- ---------- customers (guest customer records per business) ----------
create table public.customers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null, -- set when a registered customer orders
  name text not null,
  whatsapp_phone text not null,
  created_at timestamptz not null default now(),
  unique (business_id, whatsapp_phone)
);

-- ---------- loyalty membership: registered customer <-> business ----------
create table public.customer_members (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  points_balance int not null default 0,
  created_at timestamptz not null default now(),
  unique (business_id, user_id)
);

-- ---------- orders ----------
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete set null,
  user_id uuid references public.profiles(id) on delete set null, -- null for guests
  order_number text not null,
  customer_name text not null,
  customer_phone text not null, -- WhatsApp phone, always required
  order_type order_type not null default 'pickup',
  pickup_date date,
  pickup_time text,
  notes text,
  total_amount numeric not null default 0 check (total_amount >= 0),
  points_redeemed int not null default 0,
  discount_amount numeric not null default 0,
  payment_receipt_url text,
  status order_status not null default 'pending',
  payment_status payment_status not null default 'unpaid',
  points_earned int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- order items ----------
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null, -- snapshot
  unit_price numeric not null,
  quantity int not null check (quantity > 0),
  line_total numeric not null
);

-- ---------- point transactions (append-only ledger) ----------
create table public.point_transactions (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  order_id uuid references public.orders(id) on delete set null,
  points int not null, -- positive = earned
  note text,
  created_at timestamptz not null default now()
);

-- ---------- ai parsing logs ----------
create table public.ai_parsing_logs (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  raw_text text not null,
  parsed_json jsonb,
  created_at timestamptz not null default now()
);

-- ---------- indexes ----------
create index idx_businesses_owner on public.businesses(owner_id);
create index idx_products_business on public.products(business_id);
create index idx_categories_business on public.categories(business_id);
create index idx_orders_business on public.orders(business_id);
create index idx_orders_business_date on public.orders(business_id, pickup_date);
create index idx_order_items_order on public.order_items(order_id);
create index idx_members_user on public.customer_members(user_id);
create index idx_point_txn_user on public.point_transactions(business_id, user_id);

-- ============================================================
-- Triggers
-- ============================================================

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, role, full_name, whatsapp_phone)
  values (
    new.id,
    coalesce((new.raw_user_meta_data->>'role')::user_role, 'customer'),
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'whatsapp_phone'
  );
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Generate human-friendly order number JO-YYYYMMDD-XXXX
create or replace function public.set_order_number()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.order_number is null or new.order_number = '' then
    new.order_number := 'JO-' || to_char(now(), 'YYYYMMDD') || '-' ||
      upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 4));
  end if;
  return new;
end $$;

create trigger trg_orders_number before insert on public.orders
  for each row execute function public.set_order_number();

-- Award loyalty points ONLY when an order from a registered customer is both completed and paid.
-- Idempotent per order: skip if points_earned > 0.
create or replace function public.award_points_on_paid()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_points int;
  v_rate numeric;
begin
  if new.status = 'completed'
     and new.payment_status = 'paid'
     and (old.status is distinct from 'completed' or old.payment_status is distinct from 'paid')
     and new.user_id is not null
     and coalesce(old.points_earned, 0) = 0 then

    select points_rate into v_rate from public.businesses where id = new.business_id;
    v_points := floor(new.total_amount * coalesce(v_rate, 1))::int;

    if v_points > 0 then
      insert into public.point_transactions (business_id, user_id, order_id, points, note)
      values (new.business_id, new.user_id, new.id, v_points, 'Order ' || new.order_number);

      update public.customer_members
      set points_balance = points_balance + v_points
      where business_id = new.business_id and user_id = new.user_id;

      new.points_earned := v_points;
    end if;
  end if;
  return new;
end $$;

create trigger trg_orders_points before update on public.orders
  for each row execute function public.award_points_on_paid();

-- ============================================================
-- Row Level Security
-- ============================================================
alter table public.profiles enable row level security;
alter table public.businesses enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.customers enable row level security;
alter table public.customer_members enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.point_transactions enable row level security;
alter table public.ai_parsing_logs enable row level security;

-- helper: current user owns the business
create or replace function public.is_business_owner(biz uuid)
returns boolean language sql security definer stable set search_path = public as $$
  select exists (
    select 1 from public.businesses b
    where b.id = biz and b.owner_id = auth.uid()
  );
$$;

-- profiles: users see & edit their own
create policy "profiles_select_own" on public.profiles for select using (id = auth.uid());
create policy "profiles_update_own" on public.profiles for update using (id = auth.uid());

-- businesses: owner full control; anon can read published stores
create policy "businesses_owner_all" on public.businesses for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "businesses_public_read" on public.businesses for select
  using (published = true);

-- categories: owner full; public read only for published stores
create policy "categories_owner_all" on public.categories for all
  using (public.is_business_owner(business_id)) with check (public.is_business_owner(business_id));
create policy "categories_public_read" on public.categories for select
  using (exists (select 1 from public.businesses b where b.id = business_id and b.published = true));

-- products: same pattern
create policy "products_owner_all" on public.products for all
  using (public.is_business_owner(business_id)) with check (public.is_business_owner(business_id));
create policy "products_public_read" on public.products for select
  using (exists (select 1 from public.businesses b where b.id = business_id and b.published = true));

-- customers: owner full; a registered customer can see their own row
create policy "customers_owner_all" on public.customers for all
  using (public.is_business_owner(business_id)) with check (public.is_business_owner(business_id));
create policy "customers_own_read" on public.customers for select
  using (user_id = auth.uid());

-- memberships: owner reads own business members; customer reads own memberships
create policy "members_owner_read" on public.customer_members for select
  using (public.is_business_owner(business_id));
create policy "members_own_read" on public.customer_members for select
  using (user_id = auth.uid());

-- orders: owner full control of own business orders.
-- Insert happens server-side (service role) so no anon insert policy is needed;
-- registered customers may read their own orders.
create policy "orders_owner_all" on public.orders for all
  using (public.is_business_owner(business_id)) with check (public.is_business_owner(business_id));
create policy "orders_own_read" on public.orders for select
  using (user_id = auth.uid());

-- order items: owner full; own orders readable
create policy "order_items_owner_all" on public.order_items for all
  using (exists (select 1 from public.orders o where o.id = order_id and public.is_business_owner(o.business_id)))
  with check (exists (select 1 from public.orders o where o.id = order_id and public.is_business_owner(o.business_id)));
create policy "order_items_own_read" on public.order_items for select
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));

-- point ledger: owner + customer read; writes only via trigger (security definer)
create policy "point_txn_owner_read" on public.point_transactions for select
  using (public.is_business_owner(business_id));
create policy "point_txn_own_read" on public.point_transactions for select
  using (user_id = auth.uid());

-- ai logs: owner only
create policy "ai_logs_owner_all" on public.ai_parsing_logs for all
  using (public.is_business_owner(business_id)) with check (public.is_business_owner(business_id));

-- ============================================================
-- Storage bucket for product/shop images
-- ============================================================
insert into storage.buckets (id, name, public) values ('jomorder', 'jomorder', true)
  on conflict (id) do nothing;

-- Public read of images; authenticated owners can upload into their own folder
create policy "storage_public_read" on storage.objects for select
  using (bucket_id = 'jomorder');
create policy "storage_owner_upload" on storage.objects for insert
  with check (bucket_id = 'jomorder' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "storage_owner_update" on storage.objects for update
  using (bucket_id = 'jomorder' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "storage_owner_delete" on storage.objects for delete
  using (bucket_id = 'jomorder' and auth.uid()::text = (storage.foldername(name))[1]);
