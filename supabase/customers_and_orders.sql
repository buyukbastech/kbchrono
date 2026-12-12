-- =====================================================================
-- kbchrono — Registered customers + login-only orders
-- Supabase SQL Editor'de TEK SEFERDE çalıştırın (idempotent: tekrar çalıştırılabilir).
--
-- Sonuç:
--   * Siteden kayıt olan her müşteri otomatik `customers` tablosuna düşer
--   * Sepete ekleme serbest, ama SİPARİŞ yalnızca giriş yapmış + engellenmemiş
--     müşteri tarafından `place_order()` fonksiyonuyla oluşturulabilir
--   * Anonim (giriş yapmamış) kullanıcı siparişlere hiçbir şekilde yazamaz/okuyamaz
--   * panel.kbchrono.com yöneticileri tüm müşterileri ve siparişleri görür/yönetir
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- 0) Panel yöneticileri
--    panel.kbchrono.com'a giriş yapan hesapların e-postası buraya eklenmeli.
-- ---------------------------------------------------------------------
create table if not exists public.admin_users (
  email text primary key,
  created_at timestamptz not null default now()
);
alter table public.admin_users add column if not exists created_at timestamptz not null default now();
alter table public.admin_users enable row level security;
-- (policy yok => sadece service_role / SQL editor erişir)

-- >>> BURAYI DÜZENLEYİN: panel yöneticisi e-postalarınızı yazın <<<
-- insert into public.admin_users (email) values ('admin@kbchrono.com')
--   on conflict do nothing;

create or replace function public.is_admin_email(p_email text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users a
    where lower(a.email) = lower(coalesce(p_email, ''))
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_admin_email(auth.jwt() ->> 'email');
$$;

-- ---------------------------------------------------------------------
-- 1) Müşteri profilleri
-- ---------------------------------------------------------------------
create table if not exists public.customers (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  phone text,
  status text not null default 'active' check (status in ('active', 'blocked')),
  notes text,                       -- sadece panelde görünen iç not
  created_at timestamptz not null default now(),
  last_sign_in_at timestamptz
);

-- Tablo daha önce farklı biçimde varsa eksik kolonları tamamla (hata vermemesi için)
alter table public.customers add column if not exists full_name text;
alter table public.customers add column if not exists email text;
alter table public.customers add column if not exists phone text;
alter table public.customers add column if not exists status text not null default 'active';
alter table public.customers add column if not exists notes text;
alter table public.customers add column if not exists created_at timestamptz not null default now();
alter table public.customers add column if not exists last_sign_in_at timestamptz;

create index if not exists customers_email_idx on public.customers (lower(email));
create index if not exists customers_created_idx on public.customers (created_at desc);

-- Yeni kayıt olunca profil otomatik oluştur (panel yöneticisi hariç)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (
    select 1 from public.admin_users a
    where lower(a.email) = lower(coalesce(new.email, ''))
  ) then
    return new;
  end if;

  insert into public.customers (id, full_name, email, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.email,
    coalesce(new.raw_user_meta_data ->> 'phone', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Son giriş zamanını senkronla
create or replace function public.sync_last_sign_in()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.customers
     set last_sign_in_at = new.last_sign_in_at
   where id = new.id;
  return new;
end;
$$;

drop trigger if exists on_auth_user_signed_in on auth.users;
create trigger on_auth_user_signed_in
  after update of last_sign_in_at on auth.users
  for each row execute function public.sync_last_sign_in();

-- Mevcut kullanıcıları geri doldur (panel yöneticileri hariç)
insert into public.customers (id, full_name, email, phone, created_at, last_sign_in_at)
select u.id,
       coalesce(u.raw_user_meta_data ->> 'full_name', ''),
       u.email,
       coalesce(u.raw_user_meta_data ->> 'phone', ''),
       u.created_at,
       u.last_sign_in_at
from auth.users u
where not exists (
  select 1 from public.admin_users a where lower(a.email) = lower(u.email)
)
on conflict (id) do nothing;

-- Müşteri status/notes/email alanlarını kendisi değiştiremesin
create or replace function public.protect_customer_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() and coalesce(auth.role(), '') <> 'service_role' then
    new.status := old.status;
    new.notes := old.notes;
    new.email := old.email;
    new.created_at := old.created_at;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_customer_columns_trg on public.customers;
create trigger protect_customer_columns_trg
  before update on public.customers
  for each row execute function public.protect_customer_columns();

alter table public.customers enable row level security;

drop policy if exists "customers_select_own" on public.customers;
create policy "customers_select_own" on public.customers
  for select to authenticated using (id = auth.uid());

drop policy if exists "customers_update_own" on public.customers;
create policy "customers_update_own" on public.customers
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "customers_admin_all" on public.customers;
create policy "customers_admin_all" on public.customers
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

revoke all on public.customers from anon;

-- ---------------------------------------------------------------------
-- 2) Siparişler (yalnızca giriş yapmış müşteri, yalnızca place_order() ile)
-- ---------------------------------------------------------------------
create sequence if not exists public.order_number_seq start 1001;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_no text not null unique
    default ('KB-' || nextval('public.order_number_seq')),
  customer_id uuid not null references auth.users(id) on delete restrict,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  delivery_city text not null,
  delivery_address text,
  currency text not null default 'USD',
  subtotal_usd numeric(12, 2) not null default 0,
  gift_wrap boolean not null default false,
  gift_note text,
  status text not null default 'new'
    check (status in ('new', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled')),
  channel text not null default 'website',
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.orders add column if not exists order_no text;
alter table public.orders add column if not exists customer_id uuid;
alter table public.orders add column if not exists customer_name text;
alter table public.orders add column if not exists customer_email text;
alter table public.orders add column if not exists customer_phone text;
alter table public.orders add column if not exists delivery_city text;
alter table public.orders add column if not exists delivery_address text;
alter table public.orders add column if not exists currency text not null default 'USD';
alter table public.orders add column if not exists subtotal_usd numeric(12, 2) not null default 0;
alter table public.orders add column if not exists gift_wrap boolean not null default false;
alter table public.orders add column if not exists gift_note text;
alter table public.orders add column if not exists status text not null default 'new';
alter table public.orders add column if not exists channel text not null default 'website';
alter table public.orders add column if not exists admin_notes text;
alter table public.orders add column if not exists created_at timestamptz not null default now();
alter table public.orders add column if not exists updated_at timestamptz not null default now();
alter table public.orders alter column order_no set default ('KB-' || nextval('public.order_number_seq'));

create index if not exists orders_customer_idx on public.orders (customer_id, created_at desc);
create index if not exists orders_status_idx on public.orders (status, created_at desc);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text,
  product_ref text,
  product_name text not null,
  variant_label text,
  size text,
  quantity integer not null check (quantity > 0 and quantity <= 99),
  unit_price_usd numeric(12, 2) not null default 0
);

alter table public.order_items add column if not exists order_id uuid;
alter table public.order_items add column if not exists product_id text;
alter table public.order_items add column if not exists product_ref text;
alter table public.order_items add column if not exists product_name text;
alter table public.order_items add column if not exists variant_label text;
alter table public.order_items add column if not exists size text;
alter table public.order_items add column if not exists quantity integer not null default 1;
alter table public.order_items add column if not exists unit_price_usd numeric(12, 2) not null default 0;

create index if not exists order_items_order_idx on public.order_items (order_id);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end;
$$;

drop trigger if exists orders_touch on public.orders;
create trigger orders_touch before update on public.orders
  for each row execute function public.touch_updated_at();

alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Doğrudan INSERT yok: anon ve authenticated için insert policy TANIMLANMAZ.
drop policy if exists "orders_select_own" on public.orders;
create policy "orders_select_own" on public.orders
  for select to authenticated using (customer_id = auth.uid());

drop policy if exists "orders_admin_all" on public.orders;
create policy "orders_admin_all" on public.orders
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "order_items_select_own" on public.order_items;
create policy "order_items_select_own" on public.order_items
  for select to authenticated using (
    exists (select 1 from public.orders o
            where o.id = order_items.order_id and o.customer_id = auth.uid())
  );

drop policy if exists "order_items_admin_all" on public.order_items;
create policy "order_items_admin_all" on public.order_items
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

revoke all on public.orders from anon;
revoke all on public.order_items from anon;
revoke insert, update, delete on public.orders from authenticated;
revoke insert, update, delete on public.order_items from authenticated;
-- (admin işlemleri RLS policy üzerinden; panel de authenticated rolüyle çalışıyorsa
--  aşağıdaki grant'lar gerekir)
grant update, delete on public.orders to authenticated;
grant update, delete on public.order_items to authenticated;

-- ---------------------------------------------------------------------
-- 3) Sipariş oluşturma: SADECE giriş yapmış + engellenmemiş müşteri
-- ---------------------------------------------------------------------
create or replace function public.place_order(
  p_customer_name text,
  p_customer_email text,
  p_customer_phone text,
  p_delivery_city text,
  p_delivery_address text,
  p_currency text,
  p_gift_wrap boolean,
  p_gift_note text,
  p_items jsonb
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_status text;
  v_order_id uuid;
  v_order_no text;
  v_total numeric(12, 2) := 0;
  v_item jsonb;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;

  select status into v_status from public.customers where id = v_uid;
  if v_status is null then
    -- profil yoksa (eski hesap) şimdi oluştur
    insert into public.customers (id, full_name, email, phone)
    values (v_uid, p_customer_name, p_customer_email, p_customer_phone)
    on conflict (id) do nothing;
    v_status := 'active';
  end if;
  if v_status <> 'active' then
    raise exception 'account_blocked';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'empty_order';
  end if;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_total := v_total
      + coalesce((v_item ->> 'unit_price_usd')::numeric, 0)
      * greatest(coalesce((v_item ->> 'quantity')::int, 1), 1);
  end loop;

  insert into public.orders (
    customer_id, customer_name, customer_email, customer_phone,
    delivery_city, delivery_address, currency, subtotal_usd, gift_wrap, gift_note
  ) values (
    v_uid, p_customer_name, p_customer_email, p_customer_phone,
    p_delivery_city, p_delivery_address, coalesce(p_currency, 'USD'),
    v_total, coalesce(p_gift_wrap, false), p_gift_note
  )
  returning id, order_no into v_order_id, v_order_no;

  insert into public.order_items (
    order_id, product_id, product_ref, product_name, variant_label, size, quantity, unit_price_usd
  )
  select v_order_id,
         i ->> 'product_id',
         i ->> 'product_ref',
         coalesce(i ->> 'product_name', ''),
         i ->> 'variant_label',
         i ->> 'size',
         least(greatest(coalesce((i ->> 'quantity')::int, 1), 1), 99),
         coalesce((i ->> 'unit_price_usd')::numeric, 0)
  from jsonb_array_elements(p_items) as i;

  return v_order_no;
end;
$$;

revoke all on function public.place_order(text, text, text, text, text, text, boolean, text, jsonb) from public, anon;
grant execute on function public.place_order(text, text, text, text, text, text, boolean, text, jsonb) to authenticated;

-- ---------------------------------------------------------------------
-- 4) Panel için "Kayıtlı Müşteriler" görünümü (sipariş sayısı + toplam harcama)
--    Panel yöneticileri (admin_users) listede ASLA görünmez.
-- ---------------------------------------------------------------------
create or replace view public.customers_overview
with (security_invoker = true) as
select
  p.id,
  p.full_name,
  p.email,
  p.phone,
  p.status,
  p.notes,
  p.created_at,
  p.last_sign_in_at,
  count(o.id)::int as order_count,
  coalesce(sum(o.subtotal_usd) filter (where o.status <> 'cancelled'), 0) as total_spent_usd,
  max(o.created_at) as last_order_at
from public.customers p
left join public.orders o on o.customer_id = p.id
where not public.is_admin_email(p.email)
group by p.id;

grant select on public.customers_overview to authenticated;
revoke all on public.customers_overview from anon;

-- =====================================================================
-- Kontrol:
--   select * from public.customers_overview order by created_at desc;
--   select order_no, customer_name, status, subtotal_usd from public.orders order by created_at desc;
-- =====================================================================

