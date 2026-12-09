import { getSupabaseClient } from '../lib/supabase';
import type {
  CategoryRow,
  ProductImageRow,
  ProductRow,
  ProductVariantRow,
  ProductWithRelations,
} from '../types/database';

const BUCKET_NAME = 'product-images';

export async function fetchAllAdminProducts(): Promise<ProductWithRelations[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('products')
    .select(
      `
      *,
      categories (*),
      product_images (*),
      product_variants (*)
    `
    )
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data as ProductWithRelations[]) ?? [];
}

export async function fetchAllAdminCategories(): Promise<CategoryRow[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('categories')
    .select('*')
    .order('display_order', { ascending: true });

  if (error) throw new Error(error.message);
  return (data as CategoryRow[]) ?? [];
}

export async function upsertAdminProduct(
  payload: Partial<ProductRow> & {
    name: string;
    slug: string;
    sku: string;
    base_price: number;
  }
): Promise<ProductRow> {
  const client = getSupabaseClient();
  if (payload.id) {
    const { data, error } = await client
      .from('products')
      .update(payload)
      .eq('id', payload.id)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return data as ProductRow;
  }

  const { data, error } = await client
    .from('products')
    .insert(payload)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data as ProductRow;
}

export async function deleteAdminProduct(productId: string): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client.from('products').delete().eq('id', productId);
  if (error) throw new Error(error.message);
}

export async function upsertAdminVariant(
  payload: Partial<ProductVariantRow> & {
    product_id: string;
    size: number;
    color_name: string;
    color_code: string;
    sku: string;
    stock_quantity: number;
  }
): Promise<ProductVariantRow> {
  const client = getSupabaseClient();
  if (payload.id) {
    const { data, error } = await client
      .from('product_variants')
      .update(payload)
      .eq('id', payload.id)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return data as ProductVariantRow;
  }

  const { data, error } = await client
    .from('product_variants')
    .insert(payload)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data as ProductVariantRow;
}

export async function upsertAdminCategory(payload: {
  id?: string;
  name: string;
  slug: string;
  description?: string;
  image_url?: string;
  is_active?: boolean;
  display_order?: number;
}): Promise<CategoryRow> {
  const client = getSupabaseClient();
  if (payload.id) {
    const { data, error } = await client
      .from('categories')
      .update(payload)
      .eq('id', payload.id)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return data as CategoryRow;
  }

  const { data, error } = await client
    .from('categories')
    .insert(payload)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data as CategoryRow;
}

export async function uploadProductImage(
  productId: string,
  file: File,
  options: { isPrimary?: boolean; displayOrder?: number; altText?: string } = {}
): Promise<ProductImageRow> {
  const client = getSupabaseClient();
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const fileName = `${productId}/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}.${ext}`;

  const { error: uploadError } = await client.storage
    .from(BUCKET_NAME)
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Image upload failed: ${uploadError.message}`);
  }

  const { data: urlData } = client.storage
    .from(BUCKET_NAME)
    .getPublicUrl(fileName);

  if (options.isPrimary) {
    await client
      .from('product_images')
      .update({ is_primary: false })
      .eq('product_id', productId);
  }

  const { data, error } = await client
    .from('product_images')
    .insert({
      product_id: productId,
      image_url: urlData.publicUrl,
      storage_path: fileName,
      alt_text: options.altText ?? file.name,
      display_order: options.displayOrder ?? 0,
      is_primary: options.isPrimary ?? false,
    })
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return data as ProductImageRow;
}

export async function deleteProductImage(image: ProductImageRow): Promise<void> {
  const client = getSupabaseClient();
  if (image.storage_path) {
    await client.storage.from(BUCKET_NAME).remove([image.storage_path]);
  }
  const { error } = await client
    .from('product_images')
    .delete()
    .eq('id', image.id);
  if (error) throw new Error(error.message);
}

export async function setPrimaryProductImage(
  productId: string,
  imageId: string
): Promise<void> {
  const client = getSupabaseClient();
  await client
    .from('product_images')
    .update({ is_primary: false })
    .eq('product_id', productId);

  const { error } = await client
    .from('product_images')
    .update({ is_primary: true })
    .eq('id', imageId);

  if (error) throw new Error(error.message);
}

export async function reorderProductImage(
  imageId: string,
  displayOrder: number
): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client
    .from('product_images')
    .update({ display_order: displayOrder })
    .eq('id', imageId);
  if (error) throw new Error(error.message);
}
