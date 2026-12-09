import { getSupabaseClient, isSupabaseConfigured, supabase } from '../lib/supabase';
import type { OrderWithItems, ShippingAddress } from '../types/database';

export interface CreateOrderResult {
  order_id: string;
  order_number: string;
  total_amount: number;
}

export async function createOrderFromCart(
  shippingAddress: ShippingAddress,
  billingAddress?: ShippingAddress,
  paymentMethod: 'cod' | 'test_order' = 'cod'
): Promise<CreateOrderResult> {
  const client = getSupabaseClient();

  const { data, error } = await client.rpc('create_order_from_cart', {
    p_shipping_address: shippingAddress,
    p_billing_address: billingAddress ?? shippingAddress,
    p_payment_method: paymentMethod,
  });

  if (error) {
    throw new Error(error.message);
  }

  return data as CreateOrderResult;
}

export async function fetchUserOrders(
  userId: string
): Promise<OrderWithItems[]> {
  if (!isSupabaseConfigured || !supabase) return [];

  const { data, error } = await supabase
    .from('orders')
    .select(
      `
      *,
      order_items (*)
    `
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error || !data) return [];
  return data as OrderWithItems[];
}
