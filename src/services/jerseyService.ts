import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { SEED_JERSEYS } from '../data/jerseys';
import { normalizeImageUrl } from '../utils/imageUrl';
import type { ProductWithRelations } from '../types/database';
import type { Product } from '../types/product';
import type {
  JerseyEnquiryPayload,
  JerseyItem,
  JerseySizeLabel,
} from '../types/jersey';

const CHEST_TO_LABEL: Record<number, JerseySizeLabel> = {
  36: 'S',
  38: 'M',
  40: 'L',
  42: 'XL',
  44: 'XXL',
};

function mapDbJerseyToItem(row: ProductWithRelations): JerseyItem {
  const sortedImages = [...(row.product_images ?? [])].sort(
    (a, b) =>
      Number(b.is_primary) - Number(a.is_primary) ||
      a.display_order - b.display_order
  );

  // short_description formatted like "REAL MADRID · 2025/26"
  const [teamPart, seasonPart] = (row.short_description ?? '')
    .split('·')
    .map((s) => s.trim());

  const mappedSizes: JerseySizeLabel[] = Array.from(
    new Set(
      (row.product_variants ?? [])
        .filter((v) => v.is_active && v.stock_quantity > 0)
        .map((v) => CHEST_TO_LABEL[Number(v.size)] ?? 'L')
    )
  );

  return {
    id: row.id,
    slug: row.slug,
    team: teamPart || 'KITS.DEX',
    season: seasonPart || '2025/26 SEASON',
    name: row.name.toUpperCase(),
    description: row.description ?? '',
    price: Number(row.sale_price ?? row.base_price),
    image_url: normalizeImageUrl(sortedImages[0]?.image_url ?? '/images/jersey-1.webp'),
    sizes: mappedSizes.length > 0 ? mappedSizes : ['S', 'M', 'L', 'XL', 'XXL'],
    accent_blue: '#0044FF',
  };
}

export function deriveJerseysFromProducts(products: Product[]): JerseyItem[] {
  const jerseyProds = products.filter((p) => p.category === 'jersey');
  if (jerseyProds.length === 0) {
    return SEED_JERSEYS.map((j) => ({
      ...j,
      image_url: normalizeImageUrl(j.image_url),
    }));
  }

  return jerseyProds.map((p) => {
    const [teamPart, seasonPart] = (p.subtitle ?? '')
      .split('·')
      .map((s) => s.trim());
    const mappedSizes: JerseySizeLabel[] = Array.from(
      new Set(
        p.variants
          .filter((v) => v.is_active !== false && v.stock_count > 0)
          .map((v) => CHEST_TO_LABEL[Number(v.size)] ?? 'L')
      )
    );
    return {
      id: p.id,
      slug: p.slug,
      team: teamPart || 'KITS.DEX',
      season: seasonPart || '2025/26 SEASON',
      name: p.name.toUpperCase(),
      description: p.description ?? '',
      price: p.price,
      image_url: normalizeImageUrl(p.default_image ?? '/images/jersey-1.webp'),
      sizes:
        mappedSizes.length > 0 ? mappedSizes : ['S', 'M', 'L', 'XL', 'XXL'],
      accent_blue: '#0044FF',
    };
  });
}

export async function fetchJerseys(): Promise<{
  jerseys: JerseyItem[];
  fromFallback: boolean;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return { jerseys: SEED_JERSEYS, fromFallback: true };
  }

  try {
    const { data, error } = await supabase
      .from('products')
      .select(
        `
        *,
        categories!inner (*),
        product_images (*),
        product_variants (*)
      `
      )
      .eq('is_active', true)
      .eq('categories.slug', 'jersey')
      .order('created_at', { ascending: false });

    if (error || !data || data.length === 0) {
      return { jerseys: SEED_JERSEYS, fromFallback: true };
    }

    return {
      jerseys: (data as ProductWithRelations[]).map(mapDbJerseyToItem),
      fromFallback: false,
    };
  } catch {
    return { jerseys: SEED_JERSEYS, fromFallback: true };
  }
}

export async function submitJerseyEnquiry(
  payload: JerseyEnquiryPayload
): Promise<{ ok: boolean; savedToDb: boolean }> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: true, savedToDb: false };
  }

  try {
    const isUuid =
      payload.product_id &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        payload.product_id
      );

    const { error } = await supabase.from('jersey_enquiries').insert({
      user_id: payload.user_id ?? null,
      product_id: isUuid ? payload.product_id : null,
      jersey_name: payload.jersey_name,
      team_name: payload.team_name,
      selected_size: payload.selected_size,
      quantity: payload.quantity,
      unit_price: payload.unit_price,
      customer_name: payload.customer_name,
      customer_phone: payload.customer_phone,
      customer_email: payload.customer_email ?? null,
      notes: payload.notes ?? null,
    });

    if (error) {
      console.warn('Jersey enquiry DB insert skipped:', error.message);
      return { ok: true, savedToDb: false };
    }

    return { ok: true, savedToDb: true };
  } catch {
    return { ok: true, savedToDb: false };
  }
}
