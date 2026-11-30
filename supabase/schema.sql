-- Complete Farm2U Supabase Schema
-- Paste and run this script in your Supabase Dashboard -> SQL Editor -> New Query

-- Enable extension for uuid generation
create extension if not exists "pgcrypto";

-- ==========================================
-- 1. PROFILES TABLE (Linked to auth.users)
-- ==========================================
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  phone text,
  first_name text,
  last_name text,
  role text not null default 'customer'
    check (role in ('farmer', 'customer', 'restaurant', 'delivery', 'admin')),
  status text not null default 'active'
    check (status in ('active', 'inactive', 'suspended', 'pending')),
  profile_image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ==========================================
-- 2. FARMERS TABLE (With Credentials)
-- ==========================================
create table if not exists public.farmers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  farm_name text not null,
  farm_location text,
  latitude double precision default 0,
  longitude double precision default 0,
  phone_number text,
  verification_status text not null default 'pending',
  rating numeric(3,2) default 0,
  total_orders int default 0,
  
  -- Credentials & Payment Details
  aadhaar_number varchar(12),
  pan_number varchar(10),
  fssai_license varchar(14),
  bank_account_number varchar(20),
  bank_ifsc_code varchar(11),
  upi_id varchar(50),
  
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ==========================================
-- 3. RESTAURANTS & B2B PROFILES TABLE
-- ==========================================
create table if not exists public.restaurants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  business_name text not null,
  business_type text,
  business_location text,
  contact_person text,
  tax_id text,
  credit_limit numeric(12,2) default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ==========================================
-- 4. PRODUCTS & INVENTORY TABLE
-- ==========================================
create table if not exists public.products (
  id bigserial primary key,
  farmer_id uuid not null references public.farmers (id) on delete cascade,
  name text not null,
  category text not null default 'vegetables',
  description text,
  image_urls jsonb default '[]'::jsonb,
  unit_type text not null default 'kg',
  price numeric(10,2) not null,
  stock_quantity int not null default 0,
  minimum_order_quantity int not null default 1,
  status text not null default 'active',
  rating numeric(3,2) default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ==========================================
-- 5. ORDERS & CHECKOUT TABLES
-- ==========================================
create table if not exists public.orders (
  id bigserial primary key,
  customer_id uuid not null references public.profiles (id),
  farmer_id uuid not null references public.farmers (id),
  status text not null default 'pending',
  payment_status text not null default 'pending',
  order_type text not null default 'retail',
  total_amount numeric(10,2) not null,
  discount_amount numeric(10,2) default 0,
  delivery_fee numeric(10,2) default 0,
  final_amount numeric(10,2) not null,
  delivery_address text,
  expected_delivery_date timestamptz,
  actual_delivery_date timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id bigserial primary key,
  order_id bigint not null references public.orders (id) on delete cascade,
  product_id bigint not null references public.products (id),
  quantity int not null check (quantity > 0),
  unit_price numeric(10,2) not null,
  item_total numeric(10,2) not null,
  created_at timestamptz not null default now()
);

-- ==========================================
-- 6. AUTOMATED USER REGISTRATION TRIGGER
-- ==========================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, role, first_name, last_name, phone)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'role', 'customer'),
    new.raw_user_meta_data->>'first_name',
    new.raw_user_meta_data->>'last_name',
    new.raw_user_meta_data->>'phone'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ==========================================
-- 7. ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================
alter table public.profiles enable row level security;
alter table public.farmers enable row level security;
alter table public.restaurants enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Profiles Policies
create policy "profiles_select" on public.profiles for select using (true);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);

-- Farmers Policies
create policy "farmers_select" on public.farmers for select using (true);
create policy "farmers_insert_own" on public.farmers for insert with check (user_id = auth.uid());
create policy "farmers_update_own" on public.farmers for update using (user_id = auth.uid());

-- Restaurants Policies
create policy "restaurants_own" on public.restaurants for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Products Policies
create policy "products_select" on public.products for select using (true);
create policy "products_insert_farmer" on public.products for insert
  with check (
    exists (
      select 1 from public.farmers f
      where f.id = farmer_id and f.user_id = auth.uid()
    )
  );
create policy "products_update_farmer" on public.products for update
  using (
    exists (
      select 1 from public.farmers f
      where f.id = farmer_id and f.user_id = auth.uid()
    )
  );

-- Orders Policies
create policy "orders_select_own" on public.orders for select
  using (
    customer_id = auth.uid()
    or exists (select 1 from public.farmers f where f.id = farmer_id and f.user_id = auth.uid())
  );

-- Grant privileges
grant usage on schema public to anon, authenticated;
grant all on all tables in schema public to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;
