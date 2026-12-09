import { getSupabaseClient, isSupabaseConfigured, supabase } from '../lib/supabase';
import type { OrderWithItems, ShippingAddress } from '../types/database';

export interface CreateOrderResult {
  order_id: string;
  order_number: string;
  total_amount: number;
}

export async function createOrderFromCart(params: {
  shippingAddress: ShippingAddress;
  billingAddress?: ShippingAddress;
  paymentMethod?: 'cod' | 'test_order';
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  whatsappConsent: boolean;
  idempotencyKey: string;
}): Promise<CreateOrderResult> {
  const client = getSupabaseClient();

  const { data, error } = await client.rpc('create_order_from_cart', {
    p_shipping_address: params.shippingAddress,
    p_billing_address: params.billingAddress ?? params.shippingAddress,
    p_payment_method: params.paymentMethod ?? 'cod',
    p_customer_name: params.customerName,
    p_customer_email: params.customerEmail,
    p_customer_phone: params.customerPhone,
    p_whatsapp_consent: params.whatsappConsent,
    p_idempotency_key: params.idempotencyKey,
  });

  if (error) {
    throw new Error(error.message);
  }

  const result = data as CreateOrderResult;

  // Trigger WhatsApp notification via Edge Function asynchronously.
  // CRITICAL: Never roll back or fail the customer's order if WhatsApp delivery fails.
  try {
    await client.functions.invoke('send-whatsapp-order', {
      body: { order_id: result.order_id },
    });
  } catch (waErr) {
    console.warn('Background order notification deferred:', waErr);
  }

  return result;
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
      order_items (*),
      order_negotiations (*)
    `
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error || !data) return [];
  return data as OrderWithItems[];
}

export async function respondToNegotiation(
  negotiationId: string,
  accept: boolean
): Promise<{ order_id: string; accepted: boolean; order_status: string }> {
  const client = getSupabaseClient();
  const { data, error } = await client.rpc('respond_to_negotiation', {
    p_negotiation_id: negotiationId,
    p_accept: accept,
  });

  if (error) throw new Error(error.message);
  return data as { order_id: string; accepted: boolean; order_status: string };
}

export async function cancelOrderAndReleaseStock(
  orderId: string
): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client.rpc('cancel_order_and_release_stock', {
    p_order_id: orderId,
  });
  if (error) throw new Error(error.message);
}
