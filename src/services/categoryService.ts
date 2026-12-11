import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { CATEGORIES as SEED_CATEGORIES } from '../data/categories';
import { normalizeImageUrl } from '../utils/imageUrl';
import { getCachedQuery, setCachedQuery } from '../utils/queryCache';
import type { CategoryRow } from '../types/database';
import type { Category } from '../types/product';

const CACHE_KEY = 'categories_v1';

export async function fetchCategories(): Promise<{
  categories: Category[];
  fromFallback: boolean;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return { categories: SEED_CATEGORIES, fromFallback: true };
  }

  const cached = getCachedQuery<{ categories: Category[]; fromFallback: boolean }>(
    CACHE_KEY
  );
  if (cached) return cached;

  try {
    const { data, error } = await supabase
      .from('categories')
      .select('id,slug,name,description,image_url,storage_path,is_active,display_order')
      .eq('is_active', true)
      .order('display_order', { ascending: true });

    if (error || !data || data.length === 0) {
      return { categories: SEED_CATEGORIES, fromFallback: true };
    }

    const mapped: Category[] = (data as CategoryRow[]).map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      description: c.description ?? '',
      image_url: normalizeImageUrl(c.image_url ?? '/images/cat-running.webp'),
      storage_path: c.storage_path,
      product_count: 0,
    }));

    const result = { categories: mapped, fromFallback: false };
    setCachedQuery(CACHE_KEY, result);
    return result;
  } catch {
    return { categories: SEED_CATEGORIES, fromFallback: true };
  }
}
