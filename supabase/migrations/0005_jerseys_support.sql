-- ============================================================================
-- Migration 0005: Dedicated Jersey Collection & Enquiries Support
-- ============================================================================

-- 1. Add Jersey category (hidden from sneaker category filter or used for Jersey view)
insert into public.categories (name, slug, description, image_url, is_active, display_order)
values (
  'Jersey',
  'jersey',
  'Authentic & retro football match jerseys curated by KITS.DEX.',
  '/images/kits-bg.jpg',
  true,
  6
)
on conflict (slug) do nothing;

-- 2. Seed initial Jersey products into products, product_images, product_variants
do $$
declare
  v_cat_jersey uuid;
  v_prod_id uuid;
  v_sz numeric;
begin
  select id into v_cat_jersey from public.categories where slug = 'jersey';

  -- Jersey 1: Real Madrid 2025/26 Home Jersey
  insert into public.products (
    name, slug, description, short_description, category_id, brand,
    base_price, sku, gender, is_featured, is_new_arrival, is_active
  ) values (
    '2025/26 Home Jersey', 'real-madrid-25-26-home',
    'Crisp white breathable jacquard match jersey with subtle gold-and-black collar trim and authentic woven crest detailing.',
    'REAL MADRID · 2025/26', v_cat_jersey, 'KITS.DEX',
    1499, 'KITS-RMA-2526', 'unisex', false, true, true
  )
  on conflict (slug) do nothing
  returning id into v_prod_id;

  if v_prod_id is not null then
    insert into public.product_images (product_id, image_url, alt_text, display_order, is_primary)
    values (v_prod_id, '/images/jersey-1.png', 'Real Madrid 2025/26 Home Jersey', 0, true);

    foreach v_sz in array array[36, 38, 40, 42, 44] loop
      insert into public.product_variants (product_id, size, color_name, color_code, sku, stock_quantity)
      values (v_prod_id, v_sz, 'Match White', '#ffffff', 'KITS-RMA-' || v_sz, 15)
      on conflict (product_id, size, color_name) do nothing;
    end loop;
  end if;

  -- Jersey 2: France 1998 Retro Home Jersey
  insert into public.products (
    name, slug, description, short_description, category_id, brand,
    base_price, sku, gender, is_featured, is_new_arrival, is_active
  ) values (
    '1998 Retro Home Jersey', 'france-1998-retro-home',
    'Iconic royal blue & navy heritage knit featuring classic horizontal chest stripes and vintage collar architecture.',
    'FRANCE · 1998 RETRO', v_cat_jersey, 'KITS.DEX',
    1799, 'KITS-FRA-1998', 'unisex', false, true, true
  )
  on conflict (slug) do nothing
  returning id into v_prod_id;

  if v_prod_id is not null then
    insert into public.product_images (product_id, image_url, alt_text, display_order, is_primary)
    values (v_prod_id, '/images/jersey-2.png', 'France 1998 Retro Home Jersey', 0, true);

    foreach v_sz in array array[36, 38, 40, 42, 44] loop
      insert into public.product_variants (product_id, size, color_name, color_code, sku, stock_quantity)
      values (v_prod_id, v_sz, 'Electric Blue', '#0044ff', 'KITS-FRA-' || v_sz, 12)
      on conflict (product_id, size, color_name) do nothing;
    end loop;
  end if;

  -- Jersey 3: Manchester 1999 Retro Jersey
  insert into public.products (
    name, slug, description, short_description, category_id, brand,
    base_price, sku, gender, is_featured, is_new_arrival, is_active
  ) values (
    '1999 Treble Retro Jersey', 'manchester-1999-retro',
    'Heavyweight crimson-and-black jacquard retro silhouette with folded polo collar and stitched cuff details.',
    'MANCHESTER · 1999 RETRO', v_cat_jersey, 'KITS.DEX',
    1899, 'KITS-MUN-1999', 'unisex', false, true, true
  )
  on conflict (slug) do nothing
  returning id into v_prod_id;

  if v_prod_id is not null then
    insert into public.product_images (product_id, image_url, alt_text, display_order, is_primary)
    values (v_prod_id, '/images/jersey-3.png', 'Manchester 1999 Treble Retro Jersey', 0, true);

    foreach v_sz in array array[36, 38, 40, 42, 44] loop
      insert into public.product_variants (product_id, size, color_name, color_code, sku, stock_quantity)
      values (v_prod_id, v_sz, 'Crimson / Black', '#cc0011', 'KITS-MUN-' || v_sz, 10)
      on conflict (product_id, size, color_name) do nothing;
    end loop;
  end if;
end $$;

-- 3. Jersey Enquiries Table
create table if not exists public.jersey_enquiries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  product_id uuid references public.products(id) on delete set null,
  jersey_name text not null,
  team_name text not null,
  selected_size text not null,
  quantity integer not null default 1 check (quantity > 0),
  unit_price numeric(10, 2) not null check (unit_price >= 0),
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  notes text,
  status text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  created_at timestamptz not null default now()
);

create index if not exists idx_jersey_enquiries_created
  on public.jersey_enquiries(created_at desc);

alter table public.jersey_enquiries enable row level security;

drop policy if exists "Anyone can submit jersey enquiry" on public.jersey_enquiries;
create policy "Anyone can submit jersey enquiry"
  on public.jersey_enquiries for insert
  with check (true);

drop policy if exists "Admins and owners can view jersey enquiries" on public.jersey_enquiries;
create policy "Admins and owners can view jersey enquiries"
  on public.jersey_enquiries for select
  using (public.is_admin() or (auth.uid() is not null and auth.uid() = user_id));

drop policy if exists "Admins can update jersey enquiries" on public.jersey_enquiries;
create policy "Admins can update jersey enquiries"
  on public.jersey_enquiries for update
  using (public.is_admin())
  with check (public.is_admin());
