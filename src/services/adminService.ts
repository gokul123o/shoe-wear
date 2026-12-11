import { getSupabaseClient } from '../lib/supabase';
import type {
  CategoryRow,
  OrderNegotiationRow,
  OrderStatus,
  OrderWithItems,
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

export async function deleteAdminVariant(variantId: string): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client
    .from('product_variants')
    .delete()
    .eq('id', variantId);
  if (error) throw new Error(error.message);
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

export async function deleteAdminCategory(categoryId: string): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client
    .from('categories')
    .delete()
    .eq('id', categoryId);
  if (error) throw new Error(error.message);
}

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
]);
const ALLOWED_IMAGE_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp', 'avif']);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function uploadProductImage(
  productId: string,
  file: File,
  options: { isPrimary?: boolean; displayOrder?: number; altText?: string } = {}
): Promise<ProductImageRow> {
  if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
    throw new Error('Only JPG, PNG, WebP, or AVIF images are allowed.');
  }
  if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
    throw new Error('Image size must be between 1 byte and 5 MB.');
  }
  const rawExt = file.name.split('.').pop()?.toLowerCase() || '';
  const ext = ALLOWED_IMAGE_EXTENSIONS.has(rawExt) ? rawExt : 'jpg';

  const client = getSupabaseClient();
  const uniqueId =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const fileName = `${productId}/${uniqueId}.${ext}`;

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

// ============================================================================
// Admin Order Management, Negotiations & Overview Metrics
// ============================================================================

export interface AdminOverviewStats {
  totalOrders: number;
  pendingOrders: number;
  confirmedOrders: number;
  negotiatingOrders: number;
  totalSales: number;
  totalCustomers: number;
  lowStockCount: number;
}

export async function fetchAllAdminOrders(): Promise<OrderWithItems[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('orders')
    .select(
      `
      *,
      order_items (*),
      order_negotiations (*)
    `
    )
    .order('created_at', { ascending: false });

  if (error) {
    // Graceful fallback if Migration 0004 (order_negotiations) hasn't been run yet
    const { data: basicData, error: basicErr } = await client
      .from('orders')
      .select('*, order_items (*)')
      .order('created_at', { ascending: false });
    if (basicErr) throw new Error(basicErr.message);
    return (basicData as OrderWithItems[]) ?? [];
  }
  return (data as OrderWithItems[]) ?? [];
}

export async function fetchAdminOverviewStats(): Promise<AdminOverviewStats> {
  const client = getSupabaseClient();

  const [ordersRes, customersRes, lowStockRes] = await Promise.all([
    client.from('orders').select('order_status, total_amount'),
    client
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .eq('role', 'customer'),
    client
      .from('product_variants')
      .select('id', { count: 'exact', head: true })
      .eq('is_active', true)
      .lte('stock_quantity', 5),
  ]);

  const orders = (ordersRes.data ?? []) as Array<{
    order_status: OrderStatus;
    total_amount: number;
  }>;

  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) =>
    ['pending_review', 'placed', 'contacted'].includes(o.order_status)
  ).length;
  const confirmedOrders = orders.filter((o) =>
    ['confirmed', 'processing', 'shipped', 'delivered'].includes(o.order_status)
  ).length;
  const negotiatingOrders = orders.filter((o) =>
    ['negotiating', 'awaiting_customer_acceptance'].includes(o.order_status)
  ).length;
  const totalSales = orders
    .filter((o) => o.order_status !== 'cancelled')
    .reduce((sum, o) => sum + Number(o.total_amount ?? 0), 0);

  return {
    totalOrders,
    pendingOrders,
    confirmedOrders,
    negotiatingOrders,
    totalSales,
    totalCustomers: customersRes.count ?? 0,
    lowStockCount: lowStockRes.count ?? 0,
  };
}

export async function updateAdminOrderStatus(
  orderId: string,
  orderStatus: OrderStatus
): Promise<void> {
  const client = getSupabaseClient();
  if (orderStatus === 'cancelled') {
    const { error } = await client.rpc('cancel_order_and_release_stock', {
      p_order_id: orderId,
    });
    if (error) throw new Error(error.message);
    return;
  }

  const { error } = await client
    .from('orders')
    .update({ order_status: orderStatus })
    .eq('id', orderId);
  if (error) throw new Error(error.message);
}

export async function proposeAdminNegotiation(
  orderId: string,
  proposedAmount: number,
  deliveryCharge: number,
  message: string
): Promise<OrderNegotiationRow> {
  const client = getSupabaseClient();
  const { data, error } = await client.rpc('propose_order_negotiation', {
    p_order_id: orderId,
    p_proposed_amount: proposedAmount,
    p_delivery_charge: deliveryCharge,
    p_message: message,
  });

  if (error) throw new Error(error.message);
  return data as OrderNegotiationRow;
}

export async function retryWhatsAppOrderNotification(
  orderId: string
): Promise<{ ok: boolean; status?: string; error?: string }> {
  const client = getSupabaseClient();
  const { data, error } = await client.functions.invoke('send-whatsapp-order', {
    body: { order_id: orderId },
  });

  if (error) {
    const msg = error.message.includes('Failed to send a request')
      ? "Edge Function 'send-whatsapp-order' is not deployed on Supabase yet."
      : error.message;
    return { ok: false, error: msg };
  }
  return (data as { ok: boolean; status?: string; error?: string }) ?? { ok: false };
}
