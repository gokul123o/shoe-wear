import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { CATEGORIES as SEED_CATEGORIES } from '../data/categories';
import type { CategoryRow } from '../types/database';
import type { Category } from '../types/product';

export async function fetchCategories(): Promise<{
  categories: Category[];
  fromFallback: boolean;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return { categories: SEED_CATEGORIES, fromFallback: true };
  }

  try {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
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
      image_url: c.image_url ?? '/images/cat-running.jpg',
      storage_path: c.storage_path,
      product_count: 12,
    }));

    return { categories: mapped, fromFallback: false };
  } catch {
    return { categories: SEED_CATEGORIES, fromFallback: true };
  }
}
