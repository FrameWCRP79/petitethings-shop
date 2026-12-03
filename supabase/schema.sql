-- petitethings.th — database schema for Supabase
-- Run once in Supabase: SQL Editor → New query → paste this file → Run.

-- ---------- Tables ----------
create table if not exists public.categories (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  has_brands boolean not null default false,
  sort integer not null default 0
);

create table if not exists public.brands (
  id text primary key default gen_random_uuid()::text,
  name text not null unique
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category_id text not null references public.categories (id),
  brand_id text references public.brands (id) on delete set null,
  price integer not null default 0 check (price >= 0),
  size text not null default '',
  material text not null default '',
  note text not null default '',
  tags text[] not null default '{}',
  status text not null default 'draft' check (status in ('live', 'reserved', 'sold', 'draft')),
  images text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- Who may use the back office. Add the shop owner's account here (see README).
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------- Row level security ----------
alter table public.categories enable row level security;
alter table public.brands enable row level security;
alter table public.products enable row level security;
alter table public.admins enable row level security;

drop policy if exists "anyone reads categories" on public.categories;
create policy "anyone reads categories" on public.categories for select using (true);
drop policy if exists "admin writes categories" on public.categories;
create policy "admin writes categories" on public.categories for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "anyone reads brands" on public.brands;
create policy "anyone reads brands" on public.brands for select using (true);
drop policy if exists "admin writes brands" on public.brands;
create policy "admin writes brands" on public.brands for all using (public.is_admin()) with check (public.is_admin());

-- Customers never see drafts; the admin sees everything.
drop policy if exists "anyone reads listed products" on public.products;
create policy "anyone reads listed products" on public.products for select using (status <> 'draft' or public.is_admin());
drop policy if exists "admin writes products" on public.products;
create policy "admin writes products" on public.products for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin reads own row" on public.admins;
create policy "admin reads own row" on public.admins for select using (user_id = auth.uid());

-- ---------- Photo storage ----------
insert into storage.buckets (id, name, public) values ('products', 'products', true) on conflict (id) do nothing;

drop policy if exists "anyone views product photos" on storage.objects;
create policy "anyone views product photos" on storage.objects for select using (bucket_id = 'products');
drop policy if exists "admin uploads product photos" on storage.objects;
create policy "admin uploads product photos" on storage.objects for insert with check (bucket_id = 'products' and public.is_admin());
drop policy if exists "admin updates product photos" on storage.objects;
create policy "admin updates product photos" on storage.objects for update using (bucket_id = 'products' and public.is_admin());
drop policy if exists "admin deletes product photos" on storage.objects;
create policy "admin deletes product photos" on storage.objects for delete using (bucket_id = 'products' and public.is_admin());

-- ---------- Starting categories and brands ----------
insert into public.categories (id, name, has_brands, sort) values
  ('brand', 'ผ้าเช็ดหน้าแบรนด์เนม', true, 1),
  ('japan', 'ผ้าเช็ดหน้าญี่ปุ่น', false, 2),
  ('ceramic', 'เซรามิกญี่ปุ่น', false, 3)
on conflict (id) do nothing;

insert into public.brands (name) values ('Christian Dior'), ('Givenchy'), ('Celine') on conflict (name) do nothing;
