-- ============================================================================
-- Migration 0002: Row Level Security, Admin Role Guard & Transactional RPCs
-- ============================================================================

-- 1. Secure admin check (SECURITY DEFINER with fixed search_path)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- 2. Prevent non-admins from escalating their own role
-- Allows SQL Editor / service_role (where auth.uid() is null) and existing admins
create or replace function public.prevent_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    if auth.uid() is not null and not public.is_admin() then
      raise exception 'Permission denied: cannot modify role';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_role_escalation on public.profiles;
create trigger trg_prevent_role_escalation
  before update on public.profiles
  for each row execute function public.prevent_role_escalation();

-- 3. Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variants enable row level security;
alter table public.wishlists enable row level security;
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- ----------------------------------------------------------------------------
-- Profiles Policies
-- ----------------------------------------------------------------------------
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ----------------------------------------------------------------------------
-- Categories Policies
-- ----------------------------------------------------------------------------
drop policy if exists "Public can read active categories" on public.categories;
create policy "Public can read active categories"
  on public.categories for select
  using (is_active = true or public.is_admin());

drop policy if exists "Admins can manage categories" on public.categories;
create policy "Admins can manage categories"
  on public.categories for all
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- Products Policies
-- ----------------------------------------------------------------------------
drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products"
  on public.products for select
  using (is_active = true or public.is_admin());

drop policy if exists "Admins can manage products" on public.products;
create policy "Admins can manage products"
  on public.products for all
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- Product Images Policies
-- ----------------------------------------------------------------------------
drop policy if exists "Public can read images of active products" on public.product_images;
create policy "Public can read images of active products"
  on public.product_images for select
  using (
    exists (
      select 1 from public.products p
      where p.id = product_id and (p.is_active = true or public.is_admin())
    )
  );

drop policy if exists "Admins can manage product images" on public.product_images;
create policy "Admins can manage product images"
  on public.product_images for all
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- Product Variants Policies
-- ----------------------------------------------------------------------------
drop policy if exists "Public can read active variants" on public.product_variants;
create policy "Public can read active variants"
  on public.product_variants for select
  using (
    (is_active = true and exists (
      select 1 from public.products p where p.id = product_id and p.is_active = true
    )) or public.is_admin()
  );

drop policy if exists "Admins can manage product variants" on public.product_variants;
create policy "Admins can manage product variants"
  on public.product_variants for all
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- Wishlists Policies
-- ----------------------------------------------------------------------------
drop policy if exists "Users can manage own wishlist" on public.wishlists;
create policy "Users can manage own wishlist"
  on public.wishlists for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- Carts & Cart Items Policies
-- ----------------------------------------------------------------------------
drop policy if exists "Users can manage own cart" on public.carts;
create policy "Users can manage own cart"
  on public.carts for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can manage own cart items" on public.cart_items;
create policy "Users can manage own cart items"
  on public.cart_items for all
  using (
    exists (
      select 1 from public.carts c
      where c.id = cart_id and c.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.carts c
      where c.id = cart_id and c.user_id = auth.uid()
    )
  );

-- ----------------------------------------------------------------------------
-- Orders & Order Items Policies
-- ----------------------------------------------------------------------------
drop policy if exists "Users can view own orders" on public.orders;
create policy "Users can view own orders"
  on public.orders for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Admins can update orders" on public.orders;
create policy "Admins can update orders"
  on public.orders for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Users can view own order items" on public.order_items;
create policy "Users can view own order items"
  on public.order_items for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())
    )
  );

-- ----------------------------------------------------------------------------
-- Atomic Guest Cart Merge RPC
-- ----------------------------------------------------------------------------
create or replace function public.merge_guest_cart(p_items jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_cart_id uuid;
  v_item jsonb;
  v_product_id uuid;
  v_variant_id uuid;
  v_qty integer;
  v_stock integer;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  insert into public.carts (user_id)
  values (v_user_id)
  on conflict (user_id) do update set updated_at = now()
  returning id into v_cart_id;

  if p_items is null or jsonb_array_length(p_items) = 0 then
    return;
  end if;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_product_id := (v_item->>'product_id')::uuid;
    v_variant_id := (v_item->>'variant_id')::uuid;
    v_qty := greatest(1, coalesce((v_item->>'quantity')::integer, 1));

    select stock_quantity into v_stock
    from public.product_variants
    where id = v_variant_id and product_id = v_product_id and is_active = true;

    if v_stock is null or v_stock <= 0 then
      continue;
    end if;

    insert into public.cart_items (cart_id, product_id, variant_id, quantity)
    values (v_cart_id, v_product_id, v_variant_id, least(v_qty, v_stock))
    on conflict (cart_id, variant_id)
    do update set
      quantity = least(public.cart_items.quantity + excluded.quantity, v_stock),
      updated_at = now();
  end loop;
end;
$$;

-- ----------------------------------------------------------------------------
-- Atomic Order Creation & Inventory Decrement RPC (prevents overselling)
-- ----------------------------------------------------------------------------
create or replace function public.create_order_from_cart(
  p_shipping_address jsonb,
  p_billing_address jsonb default null,
  p_payment_method text default 'cod'
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_cart_id uuid;
  v_order_id uuid;
  v_order_number text;
  v_subtotal numeric(10, 2) := 0;
  v_shipping numeric(10, 2) := 0;
  v_total numeric(10, 2) := 0;
  v_payment_status text;
  v_row record;
  v_unit_price numeric(10, 2);
  v_item_total numeric(10, 2);
  v_primary_img text;
begin
  if v_user_id is null then
    raise exception 'Authentication required to place an order';
  end if;

  select id into v_cart_id from public.carts where user_id = v_user_id;
  if v_cart_id is null then
    raise exception 'Your shopping bag is empty';
  end if;

  -- Lock variants in deterministic order to avoid deadlocks and overselling
  for v_row in
    select
      ci.id as cart_item_id,
      ci.quantity,
      p.id as product_id,
      p.name as product_name,
      p.base_price,
      p.sale_price,
      p.is_active as product_active,
      pv.id as variant_id,
      pv.size,
      pv.color_name,
      pv.stock_quantity,
      pv.price_adjustment,
      pv.is_active as variant_active
    from public.cart_items ci
    join public.products p on p.id = ci.product_id
    join public.product_variants pv on pv.id = ci.variant_id
    where ci.cart_id = v_cart_id
    order by pv.id
    for update of pv
  loop
    if not v_row.product_active or not v_row.variant_active then
      raise exception 'Product "%" is no longer available', v_row.product_name;
    end if;

    if v_row.stock_quantity < v_row.quantity then
      raise exception 'Insufficient stock for "%" (UK %, %)', v_row.product_name, v_row.size, v_row.color_name;
    end if;

    v_unit_price := coalesce(v_row.sale_price, v_row.base_price) + v_row.price_adjustment;
    v_subtotal := v_subtotal + (v_unit_price * v_row.quantity);
  end loop;

  if v_subtotal <= 0 then
    raise exception 'Your shopping bag is empty';
  end if;

  v_shipping := case when v_subtotal >= 4999 then 0 else 199 end;
  v_total := v_subtotal + v_shipping;
  v_payment_status := case when p_payment_method = 'cod' then 'cod_pending' else 'pending' end;
  v_order_number := 'TPX-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  insert into public.orders (
    user_id,
    order_number,
    subtotal,
    discount_amount,
    shipping_amount,
    total_amount,
    order_status,
    payment_status,
    shipping_address,
    billing_address
  )
  values (
    v_user_id,
    v_order_number,
    v_subtotal,
    0,
    v_shipping,
    v_total,
    'placed',
    v_payment_status,
    p_shipping_address,
    coalesce(p_billing_address, p_shipping_address)
  )
  returning id into v_order_id;

  -- Insert order_items snapshot and decrement stock
  for v_row in
    select
      ci.quantity,
      p.id as product_id,
      p.name as product_name,
      p.base_price,
      p.sale_price,
      pv.id as variant_id,
      pv.size,
      pv.color_name,
      pv.price_adjustment
    from public.cart_items ci
    join public.products p on p.id = ci.product_id
    join public.product_variants pv on pv.id = ci.variant_id
    where ci.cart_id = v_cart_id
  loop
    select image_url into v_primary_img
    from public.product_images
    where product_id = v_row.product_id
    order by is_primary desc, display_order asc
    limit 1;

    v_unit_price := coalesce(v_row.sale_price, v_row.base_price) + v_row.price_adjustment;
    v_item_total := v_unit_price * v_row.quantity;

    insert into public.order_items (
      order_id,
      product_id,
      variant_id,
      product_name,
      product_image,
      selected_size,
      selected_color,
      quantity,
      unit_price,
      total_price
    )
    values (
      v_order_id,
      v_row.product_id,
      v_row.variant_id,
      v_row.product_name,
      v_primary_img,
      v_row.size,
      v_row.color_name,
      v_row.quantity,
      v_unit_price,
      v_item_total
    );

    update public.product_variants
    set stock_quantity = stock_quantity - v_row.quantity
    where id = v_row.variant_id;
  end loop;

  -- Clear user's cart
  delete from public.cart_items where cart_id = v_cart_id;

  return jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'total_amount', v_total
  );
end;
$$;
