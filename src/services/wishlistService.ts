import { getSupabaseClient, isSupabaseConfigured, supabase } from '../lib/supabase';

export async function fetchUserWishlistIds(userId: string): Promise<string[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from('wishlists')
    .select('product_id')
    .eq('user_id', userId);

  if (error || !data) return [];
  return data.map((row) => row.product_id as string);
}

export async function addToDbWishlist(
  userId: string,
  productId: string
): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client
    .from('wishlists')
    .upsert(
      { user_id: userId, product_id: productId },
      { onConflict: 'user_id,product_id', ignoreDuplicates: true }
    );
  if (error) throw new Error(error.message);
}

export async function removeFromDbWishlist(
  userId: string,
  productId: string
): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client
    .from('wishlists')
    .delete()
    .eq('user_id', userId)
    .eq('product_id', productId);
  if (error) throw new Error(error.message);
}
