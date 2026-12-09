import { getSupabaseClient, isSupabaseConfigured, supabase } from '../lib/supabase';
import type { CartItem } from '../types/product';

interface DbCartItemJoin {
  id: string;
  product_id: string;
  variant_id: string;
  quantity: number;
  products: {
    id: string;
    name: string;
    base_price: number;
    sale_price: number | null;
    categories: { slug: string } | null;
    product_images: Array<{
      image_url: string;
      is_primary: boolean;
      display_order: number;
    }>;
  } | null;
  product_variants: {
    id: string;
    size: number;
    color_name: string;
    color_code: string;
    stock_quantity: number;
    price_adjustment: number;
  } | null;
}

async function ensureUserCartId(userId: string): Promise<string> {
  const client = getSupabaseClient();
  const { data: existing } = await client
    .from('carts')
    .select('id')
    .eq('user_id', userId)
    .maybeSingle();

  if (existing?.id) return existing.id as string;

  const { data: created, error } = await client
    .from('carts')
    .insert({ user_id: userId })
    .select('id')
    .single();

  if (error || !created) {
    throw new Error(error?.message ?? 'Unable to initialize shopping bag.');
  }
  return created.id as string;
}

export async function fetchUserCart(userId: string): Promise<CartItem[]> {
  if (!isSupabaseConfigured || !supabase) return [];

  const { data: cart } = await supabase
    .from('carts')
    .select('id')
    .eq('user_id', userId)
    .maybeSingle();

  if (!cart?.id) return [];

  const { data, error } = await supabase
    .from('cart_items')
    .select(
      `
      id,
      product_id,
      variant_id,
      quantity,
      products (
        id,
        name,
        base_price,
        sale_price,
        categories ( slug ),
        product_images ( image_url, is_primary, display_order )
      ),
      product_variants (
        id,
        size,
        color_name,
        color_code,
        stock_quantity,
        price_adjustment
      )
    `
    )
    .eq('cart_id', cart.id)
    .order('created_at', { ascending: true });

  if (error || !data) return [];

  return (data as unknown as DbCartItemJoin[])
    .filter((row) => row.products && row.product_variants)
    .map((row) => {
      const prod = row.products!;
      const variant = row.product_variants!;
      const sortedImgs = [...(prod.product_images ?? [])].sort(
        (a, b) =>
          Number(b.is_primary) - Number(a.is_primary) ||
          a.display_order - b.display_order
      );
      const unitPrice =
        Number(prod.sale_price ?? prod.base_price) +
        Number(variant.price_adjustment ?? 0);

      return {
        id: row.id,
        product_id: prod.id,
        variant_id: variant.id,
        product_name: prod.name,
        category: prod.categories?.slug ?? 'running',
        color_name: variant.color_name,
        color_hex: variant.color_code,
        size: Number(variant.size),
        price: unitPrice,
        quantity: row.quantity,
        max_stock: variant.stock_quantity,
        image_url: sortedImgs[0]?.image_url ?? '/images/hero-1.jpg',
      };
    });
}

export async function addOrIncrementDbCartItem(
  userId: string,
  productId: string,
  variantId: string,
  quantity: number
): Promise<void> {
  const client = getSupabaseClient();

  // Validate stock server-side before adding
  const { data: variant, error: varErr } = await client
    .from('product_variants')
    .select('stock_quantity, is_active')
    .eq('id', variantId)
    .single();

  if (varErr || !variant || !variant.is_active) {
    throw new Error('This variant is currently unavailable.');
  }
  if (variant.stock_quantity <= 0) {
    throw new Error('This size and color is out of stock.');
  }

  const cartId = await ensureUserCartId(userId);

  const { data: existing } = await client
    .from('cart_items')
    .select('id, quantity')
    .eq('cart_id', cartId)
    .eq('variant_id', variantId)
    .maybeSingle();

  const nextQty = (existing?.quantity ?? 0) + quantity;
  if (nextQty > variant.stock_quantity) {
    throw new Error(
      `Only ${variant.stock_quantity} unit(s) available in stock.`
    );
  }

  if (existing?.id) {
    const { error } = await client
      .from('cart_items')
      .update({ quantity: nextQty })
      .eq('id', existing.id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await client.from('cart_items').insert({
      cart_id: cartId,
      product_id: productId,
      variant_id: variantId,
      quantity,
    });
    if (error) throw new Error(error.message);
  }
}

export async function updateDbCartItemQuantity(
  cartItemId: string,
  quantity: number
): Promise<void> {
  const client = getSupabaseClient();
  if (quantity <= 0) {
    const { error } = await client
      .from('cart_items')
      .delete()
      .eq('id', cartItemId);
    if (error) throw new Error(error.message);
    return;
  }

  const { error } = await client
    .from('cart_items')
    .update({ quantity })
    .eq('id', cartItemId);
  if (error) throw new Error(error.message);
}

export async function removeDbCartItem(cartItemId: string): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client
    .from('cart_items')
    .delete()
    .eq('id', cartItemId);
  if (error) throw new Error(error.message);
}

export async function mergeGuestCartWithDb(
  guestItems: CartItem[]
): Promise<void> {
  if (!isSupabaseConfigured || !supabase || guestItems.length === 0) return;

  const payload = guestItems.map((item) => ({
    product_id: item.product_id,
    variant_id: item.variant_id,
    quantity: item.quantity,
  }));

  const { error } = await supabase.rpc('merge_guest_cart', {
    p_items: payload,
  });

  if (error) {
    // Non-fatal if guest items came from local fallback seed IDs
    console.warn('Guest cart merge skipped:', error.message);
  }
}
