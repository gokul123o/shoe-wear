import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { PRODUCTS as SEED_PRODUCTS } from '../data/products';
import { HERO_SLIDES as SEED_HERO_SLIDES } from '../data/heroSlides';
import { normalizeImageUrl } from '../utils/imageUrl';
import { getCachedQuery, setCachedQuery } from '../utils/queryCache';
import type { ProductWithRelations } from '../types/database';
import type {
  HeroSlide,
  Product,
  ProductBadge,
  ProductSize,
  ProductVariant,
} from '../types/product';

export interface ProductQueryOptions {
  category?: string;
  gender?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  size?: number;
  color?: string;
  sortBy?: 'newest' | 'price_asc' | 'price_desc' | 'rating';
  page?: number;
  pageSize?: number;
  onlyTrending?: boolean;
  onlyNewArrivals?: boolean;
}

export interface ProductQueryResult {
  products: Product[];
  total: number;
  fromFallback: boolean;
  error: string | null;
}

function preferTransparentLocalPng(url: string): string {
  return normalizeImageUrl(url);
}

function mapRowToProduct(row: ProductWithRelations): Product {
  const sortedImages = [...(row.product_images ?? [])].sort(
    (a, b) => Number(b.is_primary) - Number(a.is_primary) || a.display_order - b.display_order
  );
  const primaryImage = preferTransparentLocalPng(
    sortedImages[0]?.image_url ?? '/images/hero-1.png'
  );
  const activeVariants = (row.product_variants ?? []).filter((v) => v.is_active);

  const mappedVariants: ProductVariant[] = activeVariants.map((v) => ({
    id: v.id,
    product_id: v.product_id,
    size: Number(v.size),
    color_name: v.color_name,
    color_hex: v.color_code,
    sku: v.sku,
    image_url: primaryImage,
    accent_glow: row.accent_color ?? '#E50914',
    stock_count: v.stock_quantity,
    price_adjustment: Number(v.price_adjustment ?? 0),
    is_active: v.is_active,
  }));

  // Aggregate unique sizes and their combined stock status
  const sizeMap = new Map<number, boolean>();
  for (const v of mappedVariants) {
    const sz = v.size ?? 8;
    const prev = sizeMap.get(sz) ?? false;
    sizeMap.set(sz, prev || v.stock_count > 0);
  }
  const sizes: ProductSize[] = Array.from(sizeMap.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([uk_size, in_stock]) => ({ uk_size, in_stock }));

  let badge: ProductBadge | undefined;
  if (row.is_new_arrival) badge = 'New';
  else if (row.is_best_seller) badge = 'Best Seller';

  const effectivePrice = Number(row.sale_price ?? row.base_price);

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    subtitle: row.short_description ?? '',
    description: row.description ?? '',
    category: row.categories?.slug ?? 'running',
    category_id: row.category_id,
    brand: row.brand,
    sku: row.sku,
    gender: row.gender,
    price: effectivePrice,
    base_price: Number(row.base_price),
    sale_price: row.sale_price !== null ? Number(row.sale_price) : null,
    compare_at_price:
      row.sale_price !== null ? Number(row.base_price) : undefined,
    rating: Number(row.rating ?? 4.8),
    review_count: row.review_count ?? 0,
    badge,
    is_featured: row.is_featured,
    featured_order: row.featured_order,
    is_trending: row.is_best_seller || row.is_featured,
    is_new_arrival: row.is_new_arrival,
    is_active: row.is_active,
    default_image: primaryImage,
    images: sortedImages.map((img) => ({
      id: img.id,
      image_url: preferTransparentLocalPng(img.image_url),
      storage_path: img.storage_path,
      alt_text: img.alt_text,
      display_order: img.display_order,
      is_primary: img.is_primary,
    })),
    variants: mappedVariants,
    sizes,
    created_at: row.created_at,
  };
}

function normalizeSeedProducts(): Product[] {
  // Ensure seed products carry size field & transparent local PNG paths
  return SEED_PRODUCTS.map((p) => ({
    ...p,
    default_image: preferTransparentLocalPng(p.default_image),
    variants: p.variants.map((v) => ({
      ...v,
      image_url: preferTransparentLocalPng(v.image_url),
      size: v.size ?? 8,
    })),
  }));
}

function applyClientFilters(
  list: Product[],
  options: ProductQueryOptions
): Product[] {
  let filtered = [...list];

  if (options.category && options.category !== 'all') {
    filtered = filtered.filter((p) => p.category === options.category);
  }
  if (options.gender && options.gender !== 'all') {
    filtered = filtered.filter(
      (p) => p.gender === options.gender || p.gender === 'unisex'
    );
  }
  if (options.onlyTrending) {
    filtered = filtered.filter((p) => p.is_trending);
  }
  if (options.onlyNewArrivals) {
    filtered = filtered.filter((p) => p.is_new_arrival);
  }
  if (options.search && options.search.trim()) {
    const q = options.search.trim().toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }
  if (options.minPrice !== undefined) {
    filtered = filtered.filter((p) => p.price >= options.minPrice!);
  }
  if (options.maxPrice !== undefined) {
    filtered = filtered.filter((p) => p.price <= options.maxPrice!);
  }
  if (options.size !== undefined) {
    filtered = filtered.filter((p) =>
      p.sizes.some((s) => s.uk_size === options.size && s.in_stock)
    );
  }
  if (options.color) {
    const c = options.color.toLowerCase();
    filtered = filtered.filter((p) =>
      p.variants.some((v) => v.color_name.toLowerCase().includes(c))
    );
  }

  switch (options.sortBy) {
    case 'price_asc':
      filtered.sort((a, b) => a.price - b.price);
      break;
    case 'price_desc':
      filtered.sort((a, b) => b.price - a.price);
      break;
    case 'rating':
      filtered.sort((a, b) => b.rating - a.rating);
      break;
    case 'newest':
    default:
      filtered.sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      break;
  }

  return filtered;
}

const PRODUCTS_CACHE_KEY = 'products_all_v1';

const PRODUCT_SELECT_COLUMNS = `
  id,slug,name,short_description,description,category_id,brand,sku,gender,
  base_price,sale_price,is_featured,featured_order,is_new_arrival,is_best_seller,
  is_active,rating,review_count,accent_color,secondary_glow,hero_eyebrow,hero_headline,created_at,
  categories (id,slug,name),
  product_images (id,image_url,storage_path,alt_text,display_order,is_primary),
  product_variants (id,product_id,size,color_name,color_code,sku,stock_quantity,price_adjustment,is_active)
`;

export function deriveHeroSlidesFromProducts(products: Product[]): HeroSlide[] {
  const featured = products
    .filter((p) => p.is_featured && p.category !== 'jersey')
    .sort((a, b) => (a.featured_order ?? 99) - (b.featured_order ?? 99))
    .slice(0, 5);

  if (featured.length === 0) return SEED_HERO_SLIDES;

  return featured.map((p) => {
    const accent = p.variants[0]?.accent_glow ?? '#3b82f6';
    return {
      id: `hero-${p.id}`,
      product_id: p.id,
      eyebrow: 'STEP INTO THE FUTURE',
      headline: p.name.toUpperCase(),
      subheadline: p.subtitle || 'Performance. Style. No Limits.',
      cta_label: 'Shop Now',
      image_url: normalizeImageUrl(p.default_image),
      shoe_name: p.name,
      price: p.price,
      accent_color: accent,
      secondary_glow: '#6366f1',
      halo_color: `${accent}55`,
    };
  });
}

export async function fetchProducts(
  options: ProductQueryOptions = {}
): Promise<ProductQueryResult> {
  if (!isSupabaseConfigured || !supabase) {
    const filtered = applyClientFilters(normalizeSeedProducts(), options);
    return {
      products: filtered,
      total: filtered.length,
      fromFallback: true,
      error: null,
    };
  }

  const isDefaultCatalogQuery = Object.keys(options).length === 0;
  if (isDefaultCatalogQuery) {
    const cached = getCachedQuery<ProductQueryResult>(PRODUCTS_CACHE_KEY);
    if (cached) return cached;
  }

  try {
    let query = supabase
      .from('products')
      .select(PRODUCT_SELECT_COLUMNS, { count: 'exact' })
      .eq('is_active', true);

    if (options.gender && options.gender !== 'all') {
      query = query.in('gender', [options.gender, 'unisex']);
    }
    if (options.onlyNewArrivals) {
      query = query.eq('is_new_arrival', true);
    }
    if (options.onlyTrending) {
      query = query.or('is_best_seller.eq.true,is_featured.eq.true');
    }
    if (options.search && options.search.trim()) {
      const q = options.search.trim();
      query = query.or(
        `name.ilike.%${q}%,short_description.ilike.%${q}%,description.ilike.%${q}%`
      );
    }
    if (options.minPrice !== undefined) {
      query = query.gte('base_price', options.minPrice);
    }
    if (options.maxPrice !== undefined) {
      query = query.lte('base_price', options.maxPrice);
    }

    switch (options.sortBy) {
      case 'price_asc':
        query = query.order('base_price', { ascending: true });
        break;
      case 'price_desc':
        query = query.order('base_price', { ascending: false });
        break;
      case 'rating':
        query = query.order('rating', { ascending: false });
        break;
      case 'newest':
      default:
        query = query.order('created_at', { ascending: false });
        break;
    }

    if (options.page !== undefined && options.pageSize !== undefined) {
      const from = (options.page - 1) * options.pageSize;
      const to = from + options.pageSize - 1;
      query = query.range(from, to);
    }

    const { data, error, count } = await query;

    if (error) {
      throw error;
    }

    let mapped = ((data as unknown as ProductWithRelations[]) ?? []).map(mapRowToProduct);

    // Apply relational filters cleanly after join
    if (options.category && options.category !== 'all') {
      mapped = mapped.filter((p) => p.category === options.category);
    }
    if (options.size !== undefined) {
      mapped = mapped.filter((p) =>
        p.sizes.some((s) => s.uk_size === options.size && s.in_stock)
      );
    }
    if (options.color) {
      const c = options.color.toLowerCase();
      mapped = mapped.filter((p) =>
        p.variants.some((v) => v.color_name.toLowerCase().includes(c))
      );
    }

    const result: ProductQueryResult = {
      products: mapped,
      total: count ?? mapped.length,
      fromFallback: false,
      error: null,
    };
    if (isDefaultCatalogQuery) {
      setCachedQuery(PRODUCTS_CACHE_KEY, result);
    }
    return result;
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to reach product catalog.';
    const filtered = applyClientFilters(normalizeSeedProducts(), options);
    return {
      products: filtered,
      total: filtered.length,
      fromFallback: true,
      error: message,
    };
  }
}

export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  if (!isSupabaseConfigured || !supabase) {
    return (
      normalizeSeedProducts().find((p) => p.slug === slug) ?? null
    );
  }

  const { data, error } = await supabase
    .from('products')
    .select(
      `
      *,
      categories (*),
      product_images (*),
      product_variants (*)
    `
    )
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle();

  if (error || !data) {
    return normalizeSeedProducts().find((p) => p.slug === slug) ?? null;
  }

  return mapRowToProduct(data as ProductWithRelations);
}

export async function fetchProductById(id: string): Promise<Product | null> {
  if (!isSupabaseConfigured || !supabase) {
    return normalizeSeedProducts().find((p) => p.id === id) ?? null;
  }

  const { data, error } = await supabase
    .from('products')
    .select(
      `
      *,
      categories (*),
      product_images (*),
      product_variants (*)
    `
    )
    .eq('id', id)
    .eq('is_active', true)
    .maybeSingle();

  if (error || !data) {
    return normalizeSeedProducts().find((p) => p.id === id) ?? null;
  }

  return mapRowToProduct(data as ProductWithRelations);
}

export async function fetchFeaturedHeroSlides(): Promise<{
  slides: HeroSlide[];
  fromFallback: boolean;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return { slides: SEED_HERO_SLIDES, fromFallback: true };
  }

  try {
    const { data, error } = await supabase
      .from('products')
      .select(
        `
        *,
        categories (*),
        product_images (*),
        product_variants (*)
      `
      )
      .eq('is_active', true)
      .eq('is_featured', true)
      .order('featured_order', { ascending: true, nullsFirst: false })
      .limit(5);

    if (error || !data || data.length === 0) {
      return { slides: SEED_HERO_SLIDES, fromFallback: true };
    }

    const slides: HeroSlide[] = (data as ProductWithRelations[]).map(
      (row, idx) => {
        const mapped = mapRowToProduct(row);
        const accent = row.accent_color ?? '#3b82f6';
        return {
          id: `hero-${row.id}`,
          product_id: row.id,
          eyebrow: row.hero_eyebrow ?? 'STEP INTO THE FUTURE',
          headline: row.hero_headline ?? row.name.toUpperCase(),
          subheadline:
            row.short_description ?? 'Performance. Style. No Limits.',
          cta_label: 'Shop Now',
          image_url: mapped.default_image,
          shoe_name: row.name,
          price: mapped.price,
          accent_color: accent,
          secondary_glow: row.secondary_glow ?? '#6366f1',
          halo_color: `${accent}55`,
          ...(idx === -1 ? {} : {}),
        };
      }
    );

    return { slides, fromFallback: false };
  } catch {
    return { slides: SEED_HERO_SLIDES, fromFallback: true };
  }
}
