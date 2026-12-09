-- ============================================================================
-- Migration 0003: Supabase Storage Bucket & Initial Footwear Seed Data
-- ============================================================================

-- 1. Storage bucket: product-images (public read, admin write/update/delete)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view product images" on storage.objects;
create policy "Public can view product images"
  on storage.objects for select
  using (bucket_id = 'product-images');

drop policy if exists "Admins can upload product images" on storage.objects;
create policy "Admins can upload product images"
  on storage.objects for insert
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "Admins can update product images" on storage.objects;
create policy "Admins can update product images"
  on storage.objects for update
  using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "Admins can delete product images" on storage.objects;
create policy "Admins can delete product images"
  on storage.objects for delete
  using (bucket_id = 'product-images' and public.is_admin());

-- 2. Seed initial 5 categories
insert into public.categories (name, slug, description, image_url, display_order)
values
  ('Running', 'running', 'Carbon-plated speed and featherweight propulsion.', '/images/cat-running.jpg', 1),
  ('Lifestyle', 'lifestyle', 'Sculpted silhouettes built for all-day city motion.', '/images/cat-lifestyle.jpg', 2),
  ('Basketball', 'basketball', 'Explosive court traction and high-impact lockdown.', '/images/cat-basketball.jpg', 3),
  ('Training', 'training', 'Multi-directional stability for high-intensity sessions.', '/images/cat-training.jpg', 4),
  ('Casual', 'casual', 'Minimalist textures with cloud-soft everyday comfort.', '/images/cat-casual.jpg', 5)
on conflict (slug) do nothing;

-- 3. Seed flagship footwear catalog + images + normalized size/color variants
do $$
declare
  v_cat_running uuid;
  v_cat_lifestyle uuid;
  v_cat_basketball uuid;
  v_cat_training uuid;
  v_cat_casual uuid;
  v_prod_id uuid;
  v_sz numeric;
begin
  select id into v_cat_running from public.categories where slug = 'running';
  select id into v_cat_lifestyle from public.categories where slug = 'lifestyle';
  select id into v_cat_basketball from public.categories where slug = 'basketball';
  select id into v_cat_training from public.categories where slug = 'training';
  select id into v_cat_casual from public.categories where slug = 'casual';

  -- Product 1: Velocity Runner X1 (Hero 1)
  insert into public.products (
    name, slug, description, short_description, category_id, brand,
    base_price, sku, gender, is_featured, featured_order,
    hero_eyebrow, hero_headline, accent_color, secondary_glow,
    is_new_arrival, is_best_seller, rating, review_count
  ) values (
    'Velocity Runner', 'velocity-runner-x1',
    'Engineered with dual-density nitrogen foam and a sculpted breathable monofilament mesh upper for effortless long-distance speed.',
    'Performance. Style. No Limits.', v_cat_running, 'Taperedx',
    4999, 'TPX-VEL-001', 'unisex', true, 1,
    'STEP INTO THE FUTURE', 'MOVE BEYOND', '#3b82f6', '#6366f1',
    true, true, 4.8, 1840
  )
  on conflict (slug) do update set is_featured = excluded.is_featured
  returning id into v_prod_id;

  if not exists (select 1 from public.product_images where product_id = v_prod_id) then
    insert into public.product_images (product_id, image_url, alt_text, display_order, is_primary)
    values
      (v_prod_id, '/images/hero-1.jpg', 'Velocity Runner Alloy Silver', 0, true),
      (v_prod_id, '/images/hero-2.jpg', 'Velocity Runner Obsidian Crimson', 1, false);
  end if;

  foreach v_sz in array array[6, 7, 8, 9, 10, 11] loop
    insert into public.product_variants (product_id, size, color_name, color_code, sku, stock_quantity)
    values
      (v_prod_id, v_sz, 'Alloy Silver / Cobalt', '#cbd5e1', 'TPX-VEL-SLV-' || v_sz, 14),
      (v_prod_id, v_sz, 'Obsidian / Crimson', '#ef4444', 'TPX-VEL-CRM-' || v_sz, 9)
    on conflict (product_id, size, color_name) do nothing;
  end loop;

  -- Product 2: Obsidian Fury Pro (Hero 2)
  insert into public.products (
    name, slug, description, short_description, category_id, brand,
    base_price, sku, gender, is_featured, featured_order,
    hero_eyebrow, hero_headline, accent_color, secondary_glow,
    is_new_arrival, is_best_seller, rating, review_count
  ) values (
    'Obsidian Fury', 'obsidian-fury',
    'Aggressive rocker geometry with a full-length carbon fiber plate and crimson energy pods for marathon PRs.',
    'Precision-tuned energy return for relentless pace.', v_cat_training, 'Taperedx',
    5999, 'TPX-FUR-002', 'men', true, 2,
    'CARBON PROPULSION', 'DEFY GRAVITY', '#ef4444', '#f97316',
    true, true, 4.8, 530
  )
  on conflict (slug) do update set is_featured = excluded.is_featured
  returning id into v_prod_id;

  if not exists (select 1 from public.product_images where product_id = v_prod_id) then
    insert into public.product_images (product_id, image_url, alt_text, display_order, is_primary)
    values (v_prod_id, '/images/hero-2.jpg', 'Obsidian Fury Carbon Crimson', 0, true);
  end if;

  foreach v_sz in array array[6, 7, 8, 9, 10, 11] loop
    insert into public.product_variants (product_id, size, color_name, color_code, sku, stock_quantity)
    values (v_prod_id, v_sz, 'Carbon / Crimson', '#ef4444', 'TPX-FUR-CRM-' || v_sz, 12)
    on conflict (product_id, size, color_name) do nothing;
  end loop;

  -- Product 3: Aero Sand / Velocity Lite (Hero 3)
  insert into public.products (
    name, slug, description, short_description, category_id, brand,
    base_price, sku, gender, is_featured, featured_order,
    hero_eyebrow, hero_headline, accent_color, secondary_glow,
    is_new_arrival, is_best_seller, rating, review_count
  ) values (
    'Velocity Lite', 'velocity-lite',
    'Supple suede overlays and breathable knit panels resting on an ultra-soft sculpted midsole for 16-hour daily comfort.',
    'Sculpted suede, zero-weight foam, effortless stride.', v_cat_casual, 'Taperedx',
    5499, 'TPX-AER-003', 'women', true, 3,
    'ARCHITECTURAL CRAFT', 'PURE FORM', '#d4b483', '#a1887f',
    true, false, 4.7, 1120
  )
  on conflict (slug) do update set is_featured = excluded.is_featured
  returning id into v_prod_id;

  if not exists (select 1 from public.product_images where product_id = v_prod_id) then
    insert into public.product_images (product_id, image_url, alt_text, display_order, is_primary)
    values (v_prod_id, '/images/hero-3.jpg', 'Velocity Lite Warm Sand', 0, true);
  end if;

  foreach v_sz in array array[6, 7, 8, 9, 10, 11] loop
    insert into public.product_variants (product_id, size, color_name, color_code, sku, stock_quantity)
    values (v_prod_id, v_sz, 'Warm Sand / Graphite', '#d4b483', 'TPX-AER-SND-' || v_sz, 15)
    on conflict (product_id, size, color_name) do nothing;
  end loop;

  -- Product 4: Pulse X / Cyber Pulse (Hero 4)
  insert into public.products (
    name, slug, description, short_description, category_id, brand,
    base_price, sku, gender, is_featured, featured_order,
    hero_eyebrow, hero_headline, accent_color, secondary_glow,
    is_new_arrival, is_best_seller, rating, review_count
  ) values (
    'Pulse X', 'pulse-x',
    'Flat-heel lateral stability combined with flexible forefoot grooves for heavy lifts, box jumps, and agility drills.',
    'Adaptive lockdown engineered for explosive cuts.', v_cat_training, 'Taperedx',
    6499, 'TPX-PLS-004', 'men', true, 4,
    'NIGHT VELOCITY', 'OWN THE PACE', '#06b6d4', '#3b82f6',
    true, false, 4.8, 615
  )
  on conflict (slug) do update set is_featured = excluded.is_featured
  returning id into v_prod_id;

  if not exists (select 1 from public.product_images where product_id = v_prod_id) then
    insert into public.product_images (product_id, image_url, alt_text, display_order, is_primary)
    values (v_prod_id, '/images/hero-4.jpg', 'Pulse X Obsidian Cyan', 0, true);
  end if;

  foreach v_sz in array array[6, 7, 8, 9, 10, 11] loop
    insert into public.product_variants (product_id, size, color_name, color_code, sku, stock_quantity)
    values (v_prod_id, v_sz, 'Obsidian / Cyan', '#06b6d4', 'TPX-PLS-CYN-' || v_sz, 11)
    on conflict (product_id, size, color_name) do nothing;
  end loop;

  -- Product 5: Pro Max / Hyperion (Hero 5)
  insert into public.products (
    name, slug, description, short_description, category_id, brand,
    base_price, sku, gender, is_featured, featured_order,
    hero_eyebrow, hero_headline, accent_color, secondary_glow,
    is_new_arrival, is_best_seller, rating, review_count
  ) values (
    'Pro Max', 'pro-max-hyperion',
    'Maximum impact absorption paired with iridescent heel stabilization for athletes who demand explosive rebound.',
    'Dual-density nitrogen cushioning meets street luxury.', v_cat_basketball, 'Taperedx',
    6499, 'TPX-PRO-005', 'men', true, 5,
    'FLAGSHIP SERIES', 'BEYOND LIMITS', '#8b5cf6', '#6366f1',
    true, true, 4.9, 1320
  )
  on conflict (slug) do update set is_featured = excluded.is_featured
  returning id into v_prod_id;

  if not exists (select 1 from public.product_images where product_id = v_prod_id) then
    insert into public.product_images (product_id, image_url, alt_text, display_order, is_primary)
    values (v_prod_id, '/images/hero-5.jpg', 'Pro Max Arctic Violet', 0, true);
  end if;

  foreach v_sz in array array[6, 7, 8, 9, 10, 11] loop
    insert into public.product_variants (product_id, size, color_name, color_code, sku, stock_quantity)
    values (v_prod_id, v_sz, 'Arctic / Violet', '#7c3aed', 'TPX-PRO-VLT-' || v_sz, case when v_sz = 9 then 0 else 10 end)
    on conflict (product_id, size, color_name) do nothing;
  end loop;

  -- Product 6: Storm Runner
  insert into public.products (
    name, slug, description, short_description, category_id, brand,
    base_price, sku, gender, is_featured, is_new_arrival, is_best_seller, rating, review_count
  ) values (
    'Storm Runner', 'storm-runner',
    'Weather-sealed ballistic knit meets responsive heel cushioning. Built to command wet tarmac and late-night city miles.',
    'All-Weather Stealth Trainer', v_cat_running, 'Taperedx',
    5499, 'TPX-STM-006', 'men', false, false, true, 4.7, 2510
  )
  on conflict (slug) do nothing
  returning id into v_prod_id;

  if v_prod_id is not null then
    insert into public.product_images (product_id, image_url, alt_text, display_order, is_primary)
    values (v_prod_id, '/images/hero-4.jpg', 'Storm Runner Midnight Cyan', 0, true);
    foreach v_sz in array array[6, 7, 8, 9, 10, 11] loop
      insert into public.product_variants (product_id, size, color_name, color_code, sku, stock_quantity)
      values (v_prod_id, v_sz, 'Midnight / Cyan', '#06b6d4', 'TPX-STM-CYN-' || v_sz, 16)
      on conflict (product_id, size, color_name) do nothing;
    end loop;
  end if;

  -- Product 7: Urban Flex
  insert into public.products (
    name, slug, description, short_description, category_id, brand,
    base_price, sku, gender, is_featured, is_new_arrival, is_best_seller, rating, review_count
  ) values (
    'Urban Flex', 'urban-flex',
    'A sleek lifestyle-performance hybrid featuring adaptive heel lockdown and an ultra-clean architectural sole profile.',
    'Sculpted Street Performance', v_cat_lifestyle, 'Taperedx',
    5499, 'TPX-URB-007', 'unisex', false, false, true, 4.9, 980
  )
  on conflict (slug) do nothing
  returning id into v_prod_id;

  if v_prod_id is not null then
    insert into public.product_images (product_id, image_url, alt_text, display_order, is_primary)
    values (v_prod_id, '/images/hero-2.jpg', 'Urban Flex Carbon Crimson', 0, true);
    foreach v_sz in array array[6, 7, 8, 9, 10, 11] loop
      insert into public.product_variants (product_id, size, color_name, color_code, sku, stock_quantity)
      values (v_prod_id, v_sz, 'Carbon / Crimson', '#1f1f23', 'TPX-URB-CRM-' || v_sz, 14)
      on conflict (product_id, size, color_name) do nothing;
    end loop;
  end if;
end $$;
