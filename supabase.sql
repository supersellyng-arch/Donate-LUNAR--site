-- DONATE LUNAR: выполнить целиком в Supabase -> SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into public.profiles(id,email) values(new.id,new.email)
  on conflict(id) do update set email=excluded.email;
  return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create table if not exists public.categories (
 id uuid primary key default gen_random_uuid(), name text not null unique,
 sort_order int not null default 0, created_at timestamptz not null default now()
);
create table if not exists public.products (
 id uuid primary key default gen_random_uuid(), name text not null, category text not null,
 icon text default '🎁', tone text default 'blue', description text, price numeric(12,2) not null default 0,
 featured boolean not null default false, is_active boolean not null default true,
 created_at timestamptz not null default now()
);
create table if not exists public.orders (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 order_code text not null unique, total_amount numeric(12,2) not null,
 bank text not null, contact text, comment text, status text not null default 'pending'
 check(status in ('pending','paid','processing','completed','rejected')),
 items jsonb not null default '[]'::jsonb, created_at timestamptz not null default now()
);
create table if not exists public.coupons (
 id uuid primary key default gen_random_uuid(), code text not null unique,
 discount_percent int not null check(discount_percent between 1 and 90),
 is_active boolean not null default true, created_at timestamptz not null default now()
);
create table if not exists public.promo_tasks (
 id uuid primary key default gen_random_uuid(), title text not null, description text,
 reward_amount numeric(12,2) not null default 0, is_active boolean not null default true,
 created_at timestamptz not null default now()
);
create table if not exists public.redemption_codes (
 id uuid primary key default gen_random_uuid(), code text not null unique,
 value numeric(12,2) not null default 0, description text, is_redeemed boolean not null default false,
 redeemed_by uuid references auth.users(id), redeemed_at timestamptz, created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path=public as $$
 select exists(select 1 from public.profiles where id=auth.uid() and is_admin=true);
$$;

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.coupons enable row level security;
alter table public.promo_tasks enable row level security;
alter table public.redemption_codes enable row level security;

drop policy if exists "profile read own" on public.profiles;
create policy "profile read own" on public.profiles for select to authenticated using(id=auth.uid() or public.is_admin());
drop policy if exists "admin manage profiles" on public.profiles;
create policy "admin manage profiles" on public.profiles for update to authenticated using(public.is_admin()) with check(public.is_admin());

drop policy if exists "public read categories" on public.categories;
create policy "public read categories" on public.categories for select using(true);
drop policy if exists "admin manage categories" on public.categories;
create policy "admin manage categories" on public.categories for all to authenticated using(public.is_admin()) with check(public.is_admin());

drop policy if exists "public read products" on public.products;
create policy "public read products" on public.products for select using(is_active=true or public.is_admin());
drop policy if exists "admin manage products" on public.products;
create policy "admin manage products" on public.products for all to authenticated using(public.is_admin()) with check(public.is_admin());

drop policy if exists "user read own orders" on public.orders;
create policy "user read own orders" on public.orders for select to authenticated using(user_id=auth.uid() or public.is_admin());
drop policy if exists "user create own orders" on public.orders;
create policy "user create own orders" on public.orders for insert to authenticated with check(user_id=auth.uid());
drop policy if exists "admin update orders" on public.orders;
create policy "admin update orders" on public.orders for update to authenticated using(public.is_admin()) with check(public.is_admin());

drop policy if exists "public read active coupons" on public.coupons;
create policy "public read active coupons" on public.coupons for select using(is_active=true or public.is_admin());
drop policy if exists "admin manage coupons" on public.coupons;
create policy "admin manage coupons" on public.coupons for all to authenticated using(public.is_admin()) with check(public.is_admin());

drop policy if exists "public read tasks" on public.promo_tasks;
create policy "public read tasks" on public.promo_tasks for select using(is_active=true or public.is_admin());
drop policy if exists "admin manage tasks" on public.promo_tasks;
create policy "admin manage tasks" on public.promo_tasks for all to authenticated using(public.is_admin()) with check(public.is_admin());

drop policy if exists "admin manage redemption codes" on public.redemption_codes;
create policy "admin manage redemption codes" on public.redemption_codes for all to authenticated using(public.is_admin()) with check(public.is_admin());

-- После регистрации админа найдите его UUID в Authentication -> Users и выполните:
-- update public.profiles set is_admin=true where id='UUID_ВАШЕГО_АДМИНА';
