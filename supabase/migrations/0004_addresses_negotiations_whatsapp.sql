-- ============================================================================
-- Migration 0004: Addresses, Order Negotiations, WhatsApp Tracking & Atomic RPCs
-- Reuses existing tables from 0001-0003 without creating duplicates.
-- ============================================================================

-- 1. Saved Customer Delivery Addresses
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  full_name text not null,
  phone text not null,
  building_name text,
  address_line text not null,
  city text not null,
  state text not null,
  postal_code text not null,
  delivery_instructions text,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_addresses_user on public.addresses(user_id);

drop trigger if exists trg_addresses_updated_at on public.addresses;
create trigger trg_addresses_updated_at
  before update on public.addresses
  for each row execute function public.set_updated_at();

alter table public.addresses enable row level security;

drop policy if exists "Users can manage own addresses" on public.addresses;
create policy "Users can manage own addresses"
  on public.addresses for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 2. Extend orders table for customer contact, negotiation, idempotency & WhatsApp status
alter table public.orders
  add column if not exists customer_name text,
  add column if not exists customer_email text,
  add column if not exists customer_phone text,
  add column if not exists delivery_charge numeric(10, 2) not null default 0,
  add column if not exists discount numeric(10, 2) not null default 0,
  add column if not exists negotiated_amount numeric(10, 2),
  add column if not exists whatsapp_notification_status text not null default 'pending',
  add column if not exists whatsapp_last_error text,
  add column if not exists whatsapp_attempts integer not null default 0,
  add column if not exists whatsapp_consent boolean not null default true,
  add column if not exists idempotency_key text;

create unique index if not exists idx_orders_idempotency
  on public.orders(user_id, idempotency_key)
  where idempotency_key is not null;

-- Update order_status & whatsapp_notification_status check constraints safely
alter table public.orders drop constraint if exists orders_order_status_check;
alter table public.orders add constraint orders_order_status_check
  check (order_status in (
    'placed',
    'pending_review',
    'contacted',
    'negotiating',
    'awaiting_customer_acceptance',
    'confirmed',
    'processing',
    'shipped',
    'delivered',
    'cancelled'
  ));

alter table public.orders drop constraint if exists orders_whatsapp_status_check;
alter table public.orders add constraint orders_whatsapp_status_check
  check (whatsapp_notification_status in ('pending', 'sent', 'failed'));

-- 3. Order Negotiations History Table
create table if not exists public.order_negotiations (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  previous_amount numeric(10, 2) not null check (previous_amount >= 0),
  proposed_amount numeric(10, 2) not null check (proposed_amount >= 0),
  delivery_charge numeric(10, 2) not null default 0 check (delivery_charge >= 0),
  message text,
  changed_by uuid references auth.users(id) on delete set null,
  customer_accepted boolean,
  responded_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_order_negotiations_order
  on public.order_negotiations(order_id, created_at desc);

alter table public.order_negotiations enable row level security;

drop policy if exists "Users and admins can view order negotiations" on public.order_negotiations;
create policy "Users and admins can view order negotiations"
  on public.order_negotiations for select
  using (
    public.is_admin() or exists (
      select 1 from public.orders o
      where o.id = order_id and o.user_id = auth.uid()
    )
  );

drop policy if exists "Admins can insert order negotiations" on public.order_negotiations;
create policy "Admins can insert order negotiations"
  on public.order_negotiations for insert
  with check (public.is_admin());

-- 4. Updated Atomic Order Creation RPC (with idempotency, #NEX-XXXXX reference & pending_review)
create or replace function public.create_order_from_cart(
  p_shipping_address jsonb,
  p_billing_address jsonb default null,
  p_payment_method text default 'cod',
  p_customer_name text default null,
  p_customer_email text default null,
  p_customer_phone text default null,
  p_whatsapp_consent boolean default true,
  p_idempotency_key text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_existing_order record;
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

  -- Prevent duplicate submissions via idempotency key
  if p_idempotency_key is not null then
    select id, order_number, total_amount into v_existing_order
    from public.orders
    where user_id = v_user_id and idempotency_key = p_idempotency_key
    limit 1;

    if v_existing_order.id is not null then
      return jsonb_build_object(
        'order_id', v_existing_order.id,
        'order_number', v_existing_order.order_number,
        'total_amount', v_existing_order.total_amount
      );
    end if;
  end if;

  select id into v_cart_id from public.carts where user_id = v_user_id;
  if v_cart_id is null then
    raise exception 'Your shopping bag is empty';
  end if;

  -- Lock variants in deterministic order to prevent overselling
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
  v_order_number := 'NEX-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  insert into public.orders (
    user_id,
    order_number,
    customer_name,
    customer_email,
    customer_phone,
    subtotal,
    discount_amount,
    discount,
    shipping_amount,
    delivery_charge,
    total_amount,
    order_status,
    payment_status,
    whatsapp_notification_status,
    whatsapp_consent,
    idempotency_key,
    shipping_address,
    billing_address
  )
  values (
    v_user_id,
    v_order_number,
    coalesce(p_customer_name, p_shipping_address->>'full_name'),
    p_customer_email,
    coalesce(p_customer_phone, p_shipping_address->>'phone'),
    v_subtotal,
    0,
    0,
    v_shipping,
    v_shipping,
    v_total,
    'pending_review',
    v_payment_status,
    'pending',
    coalesce(p_whatsapp_consent, true),
    p_idempotency_key,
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

  delete from public.cart_items where cart_id = v_cart_id;

  return jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'total_amount', v_total
  );
end;
$$;

-- 5. Admin RPC: Propose Negotiated Price (never marks order confirmed without customer acceptance)
create or replace function public.propose_order_negotiation(
  p_order_id uuid,
  p_proposed_amount numeric,
  p_delivery_charge numeric default null,
  p_message text default null
)
returns public.order_negotiations
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders;
  v_neg public.order_negotiations;
  v_prev_amount numeric(10, 2);
  v_delivery numeric(10, 2);
begin
  if not public.is_admin() then
    raise exception 'Administrator privileges required';
  end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if v_order.id is null then
    raise exception 'Order not found';
  end if;

  v_prev_amount := coalesce(v_order.negotiated_amount, v_order.total_amount);
  v_delivery := coalesce(p_delivery_charge, v_order.delivery_charge, v_order.shipping_amount);

  insert into public.order_negotiations (
    order_id,
    previous_amount,
    proposed_amount,
    delivery_charge,
    message,
    changed_by
  )
  values (
    p_order_id,
    v_prev_amount,
    p_proposed_amount,
    v_delivery,
    p_message,
    auth.uid()
  )
  returning * into v_neg;

  update public.orders
  set
    negotiated_amount = p_proposed_amount,
    delivery_charge = v_delivery,
    shipping_amount = v_delivery,
    order_status = 'awaiting_customer_acceptance',
    updated_at = now()
  where id = p_order_id;

  return v_neg;
end;
$$;

-- 6. Customer RPC: Accept or Reject Proposed Negotiation
create or replace function public.respond_to_negotiation(
  p_negotiation_id uuid,
  p_accept boolean
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_neg public.order_negotiations;
  v_order public.orders;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  select * into v_neg from public.order_negotiations where id = p_negotiation_id for update;
  if v_neg.id is null then
    raise exception 'Negotiation proposal not found';
  end if;

  select * into v_order from public.orders where id = v_neg.order_id for update;
  if v_order.user_id <> auth.uid() then
    raise exception 'Permission denied';
  end if;

  if v_neg.customer_accepted is not null then
    raise exception 'This proposal has already been responded to';
  end if;

  update public.order_negotiations
  set
    customer_accepted = p_accept,
    responded_at = now()
  where id = p_negotiation_id;

  if p_accept then
    update public.orders
    set
      total_amount = v_neg.proposed_amount,
      negotiated_amount = v_neg.proposed_amount,
      discount = greatest(0, (v_order.subtotal + v_neg.delivery_charge) - v_neg.proposed_amount),
      discount_amount = greatest(0, (v_order.subtotal + v_neg.delivery_charge) - v_neg.proposed_amount),
      order_status = 'confirmed',
      updated_at = now()
    where id = v_order.id;
  else
    update public.orders
    set
      order_status = 'negotiating',
      updated_at = now()
    where id = v_order.id;
  end if;

  return jsonb_build_object(
    'order_id', v_order.id,
    'accepted', p_accept,
    'order_status', case when p_accept then 'confirmed' else 'negotiating' end
  );
end;
$$;

-- 7. Atomic Stock Release when an order is cancelled before shipping
create or replace function public.cancel_order_and_release_stock(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders;
  v_item record;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if v_order.id is null then
    raise exception 'Order not found';
  end if;

  if not public.is_admin() and v_order.user_id <> auth.uid() then
    raise exception 'Permission denied';
  end if;

  if v_order.order_status in ('shipped', 'delivered', 'cancelled') then
    raise exception 'Cannot cancel an order that is already %', v_order.order_status;
  end if;

  for v_item in
    select variant_id, quantity from public.order_items where order_id = p_order_id
  loop
    if v_item.variant_id is not null then
      update public.product_variants
      set stock_quantity = stock_quantity + v_item.quantity
      where id = v_item.variant_id;
    end if;
  end loop;

  update public.orders
  set order_status = 'cancelled', updated_at = now()
  where id = p_order_id;
end;
$$;
