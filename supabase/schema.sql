create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  role text not null check (role in ('buyer', 'seller')),
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  category text not null check (category in ('Home & Living', 'Fashion', 'Electronics', 'Beauty')),
  price numeric(12, 2) not null check (price > 0),
  image_url text not null default 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=85'
    check (image_url like 'https://%'),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references public.profiles (id) on delete restrict,
  buyer_name text not null,
  buyer_email text not null,
  delivery_phone text not null,
  address_line text not null,
  city text not null,
  region text not null,
  postal_code text not null,
  total numeric(12, 2) not null default 0 check (total >= 0),
  status text not null default 'new' check (status in ('new', 'processing', 'shipped', 'complete', 'cancelled')),
  payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid', 'initiating', 'pending', 'paid', 'failed')),
  khalti_pidx text,
  khalti_transaction_id text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.orders add column if not exists payment_status text not null default 'unpaid';
alter table public.orders add column if not exists khalti_pidx text;
alter table public.orders add column if not exists khalti_transaction_id text;
alter table public.orders add column if not exists paid_at timestamptz;

do $$
begin
  alter table public.orders
    add constraint orders_payment_status_check
    check (payment_status in ('unpaid', 'initiating', 'pending', 'paid', 'failed'));
exception
  when duplicate_object then null;
end;
$$;

create unique index if not exists orders_khalti_pidx_key
  on public.orders (khalti_pidx)
  where khalti_pidx is not null;

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete restrict,
  seller_id uuid not null references public.profiles (id) on delete restrict,
  product_name text not null,
  unit_price numeric(12, 2) not null check (unit_price > 0),
  quantity integer not null check (quantity between 1 and 99)
);

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

grant usage on schema public to anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant select on public.profiles to authenticated;
grant select on public.orders, public.order_items to authenticated;

create or replace function public.current_user_is_seller_on_order(p_order_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.order_items
      join public.orders on orders.id = order_items.order_id
      where order_items.order_id = p_order_id
      and order_items.seller_id = (select auth.uid())
        and orders.payment_status = 'paid'
  );
$$;

create or replace function public.current_user_is_buyer_on_order(p_order_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.orders
    where orders.id = p_order_id
      and orders.buyer_id = (select auth.uid())
  );
$$;

revoke all on function public.current_user_is_seller_on_order(uuid) from public;
revoke all on function public.current_user_is_buyer_on_order(uuid) from public;
grant execute on function public.current_user_is_seller_on_order(uuid) to authenticated;
grant execute on function public.current_user_is_buyer_on_order(uuid) to authenticated;

drop policy if exists "Users can read their own profile" on public.profiles;
create policy "Users can read their own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Anyone can read active products" on public.products;
create policy "Anyone can read active products"
  on public.products for select
  to anon, authenticated
  using (active);

drop policy if exists "Sellers can read their own products" on public.products;
create policy "Sellers can read their own products"
  on public.products for select
  to authenticated
  using (
    seller_id = (select auth.uid())
    and exists (
      select 1 from public.profiles
      where profiles.id = (select auth.uid())
        and profiles.role = 'seller'
    )
  );

drop policy if exists "Sellers can create their own products" on public.products;
create policy "Sellers can create their own products"
  on public.products for insert
  to authenticated
  with check (
    seller_id = (select auth.uid())
    and exists (
      select 1 from public.profiles
      where profiles.id = (select auth.uid())
        and profiles.role = 'seller'
    )
  );

drop policy if exists "Sellers can update their own products" on public.products;
create policy "Sellers can update their own products"
  on public.products for update
  to authenticated
  using (seller_id = (select auth.uid()))
  with check (
    seller_id = (select auth.uid())
    and exists (
      select 1 from public.profiles
      where profiles.id = (select auth.uid())
        and profiles.role = 'seller'
    )
  );

drop policy if exists "Sellers can delete their own products" on public.products;
create policy "Sellers can delete their own products"
  on public.products for delete
  to authenticated
  using (
    seller_id = (select auth.uid())
    and exists (
      select 1 from public.profiles
      where profiles.id = (select auth.uid())
        and profiles.role = 'seller'
    )
  );

drop policy if exists "Buyers and relevant sellers can read orders" on public.orders;
create policy "Buyers and relevant sellers can read orders"
  on public.orders for select
  to authenticated
  using (
    buyer_id = (select auth.uid())
    or (select public.current_user_is_seller_on_order(orders.id))
  );

drop policy if exists "Buyers and relevant sellers can read order items" on public.order_items;
create policy "Buyers and relevant sellers can read order items"
  on public.order_items for select
  to authenticated
  using (
    (select public.current_user_is_seller_on_order(order_items.order_id))
    or (select public.current_user_is_buyer_on_order(order_items.order_id))
  );

create or replace function public.create_order(
  p_buyer_name text,
  p_buyer_email text,
  p_delivery_phone text,
  p_address_line text,
  p_city text,
  p_region text,
  p_postal_code text,
  p_items jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_order_id uuid;
  item_count integer;
  order_total numeric(12, 2);
begin
  if auth.uid() is null then
    raise exception 'Sign in before placing an order.';
  end if;

  if not exists (
    select 1 from public.profiles
    where profiles.id = (select auth.uid())
      and profiles.role = 'buyer'
  ) then
    raise exception 'Only buyer accounts can place orders.';
  end if;

  if nullif(trim(p_buyer_name), '') is null
    or nullif(trim(p_buyer_email), '') is null
    or nullif(trim(p_delivery_phone), '') is null
    or nullif(trim(p_address_line), '') is null
    or nullif(trim(p_city), '') is null
    or nullif(trim(p_region), '') is null
    or nullif(trim(p_postal_code), '') is null then
    raise exception 'Complete all delivery details before placing an order.';
  end if;

  if jsonb_typeof(p_items) is distinct from 'array' then
    raise exception 'Order items must be provided as a list.';
  end if;

  if jsonb_array_length(p_items) not between 1 and 50 then
    raise exception 'An order must contain between 1 and 50 items.';
  end if;

  if exists (
    select 1
    from jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer)
    where item.product_id is null
      or item.quantity is null
      or item.quantity not between 1 and 99
  ) then
    raise exception 'Order items contain an invalid product or quantity.';
  end if;

  if exists (
    select 1
    from jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer)
    group by item.product_id
    having count(*) > 1
  ) then
    raise exception 'Each product may only appear once in an order.';
  end if;

  select count(*) into item_count
  from jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer)
  join public.products as product
    on product.id = item.product_id and product.active;

  if item_count <> jsonb_array_length(p_items) then
    raise exception 'One or more products are no longer available.';
  end if;

  select sum(product.price * item.quantity) into order_total
  from jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer)
  join public.products as product
    on product.id = item.product_id and product.active;

  if order_total < 10 then
    raise exception 'The minimum Khalti payment amount is Rs. 10.';
  end if;

  insert into public.orders (
    buyer_id, buyer_name, buyer_email, delivery_phone,
    address_line, city, region, postal_code, total
  )
  values (
    auth.uid(), trim(p_buyer_name), trim(p_buyer_email), trim(p_delivery_phone),
    trim(p_address_line), trim(p_city), trim(p_region), trim(p_postal_code), order_total
  )
  returning id into new_order_id;

  insert into public.order_items (
    order_id, product_id, seller_id, product_name, unit_price, quantity
  )
  select
    new_order_id, product.id, product.seller_id, product.name, product.price, item.quantity
  from jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer)
  join public.products as product
    on product.id = item.product_id and product.active;

  return new_order_id;
end;
$$;

revoke all on function public.create_order(text, text, text, text, text, text, text, jsonb) from public;
grant execute on function public.create_order(text, text, text, text, text, text, text, jsonb) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Anyone can view product images" on storage.objects;
create policy "Anyone can view product images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'product-images');

drop policy if exists "Sellers can upload product images" on storage.objects;
create policy "Sellers can upload product images"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'product-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and exists (
      select 1 from public.profiles
      where profiles.id = (select auth.uid())
        and profiles.role = 'seller'
    )
  );

drop policy if exists "Sellers can delete their product images" on storage.objects;
create policy "Sellers can delete their product images"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'product-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_role text;
  requested_name text;
begin
  requested_role := new.raw_user_meta_data ->> 'role';
  if requested_role is null or requested_role not in ('buyer', 'seller') then
    requested_role := 'buyer';
  end if;

  requested_name := nullif(trim(new.raw_user_meta_data ->> 'full_name'), '');
  if requested_name is null then
    requested_name := coalesce(split_part(new.email, '@', 1), 'Shopper');
  end if;

  insert into public.profiles (id, full_name, role)
  values (new.id, requested_name, requested_role);

  return new;
end;
$$;

drop trigger if exists create_profile_after_signup on auth.users;
create trigger create_profile_after_signup
  after insert on auth.users
  for each row execute procedure public.create_profile_for_new_user();
