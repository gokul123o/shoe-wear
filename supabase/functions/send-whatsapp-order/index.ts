import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
};

interface OrderItemRecord {
  product_name: string;
  selected_size: number;
  selected_color: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

interface ShippingAddr {
  full_name?: string;
  phone?: string;
  building_name?: string;
  line1?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  delivery_instructions?: string;
}

function formatInr(amount: number): string {
  return `₹${Number(amount).toLocaleString('en-IN')}`;
}

function buildOrderMessage(order: Record<string, unknown>, items: OrderItemRecord[]): string {
  const addr = (order.shipping_address ?? {}) as ShippingAddr;
  const fullAddr = [addr.building_name, addr.line1].filter(Boolean).join(', ');
  const itemLines = items
    .map(
      (it) =>
        `• ${it.product_name}\n  Size: UK ${it.selected_size} | Color: ${it.selected_color}\n  Qty: ${it.quantity} × ${formatInr(it.unit_price)} = ${formatInr(it.total_price)}`
    )
    .join('\n');

  return [
    'NEW NEXORA ORDER',
    '',
    `Order Reference: #${order.order_number}`,
    '',
    'CUSTOMER DETAILS',
    `Name: ${order.customer_name ?? addr.full_name ?? 'N/A'}`,
    `Phone: ${order.customer_phone ?? addr.phone ?? 'N/A'}`,
    `Email: ${order.customer_email ?? 'N/A'}`,
    '',
    'DELIVERY ADDRESS',
    `${fullAddr}`,
    `${addr.city ?? ''}, ${addr.state ?? ''} - ${addr.postal_code ?? ''}`,
    addr.delivery_instructions ? `Notes: ${addr.delivery_instructions}` : '',
    '',
    'ORDER ITEMS',
    itemLines,
    '',
    'ORDER SUMMARY',
    `Subtotal: ${formatInr(Number(order.subtotal ?? 0))}`,
    `Delivery Charge: ${formatInr(Number(order.delivery_charge ?? order.shipping_amount ?? 0))}`,
    `Discount: ${formatInr(Number(order.discount ?? order.discount_amount ?? 0))}`,
    `Total Amount: ${formatInr(Number(order.total_amount ?? 0))}`,
    '',
    'Order Status: Pending Review',
  ]
    .filter((line) => line !== undefined)
    .join('\n');
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';

  if (!supabaseUrl || !serviceRoleKey) {
    return new Response(
      JSON.stringify({ ok: false, error: 'Missing Supabase server secrets' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  try {
    const authHeader = req.headers.get('Authorization') ?? '';
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const {
      data: { user },
      error: authErr,
    } = await userClient.auth.getUser();

    if (authErr || !user) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { order_id } = (await req.json()) as { order_id?: string };
    if (!order_id) {
      return new Response(
        JSON.stringify({ ok: false, error: 'order_id is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    const [{ data: profile }, { data: order, error: orderErr }] =
      await Promise.all([
        adminClient.from('profiles').select('role').eq('id', user.id).maybeSingle(),
        adminClient
          .from('orders')
          .select('*, order_items(*)')
          .eq('id', order_id)
          .single(),
      ]);

    if (orderErr || !order) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Order not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const isAdmin = profile?.role === 'admin';
    if (!isAdmin && order.user_id !== user.id) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Forbidden' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const waToken = Deno.env.get('WHATSAPP_ACCESS_TOKEN');
    const waPhoneId = Deno.env.get('WHATSAPP_PHONE_NUMBER_ID');
    const waOwnerPhone = Deno.env.get('WHATSAPP_OWNER_PHONE');
    const waTemplateName = Deno.env.get('WHATSAPP_TEMPLATE_NAME');

    const nextAttempts = Number(order.whatsapp_attempts ?? 0) + 1;

    if (!waToken || !waPhoneId || !waOwnerPhone) {
      await adminClient
        .from('orders')
        .update({
          whatsapp_notification_status: 'failed',
          whatsapp_attempts: nextAttempts,
          whatsapp_last_error:
            'WhatsApp Business Cloud API secrets are not configured in Edge Function.',
        })
        .eq('id', order_id);

      return new Response(
        JSON.stringify({
          ok: false,
          status: 'failed',
          error: 'WhatsApp secrets not configured',
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const formattedText = buildOrderMessage(
      order,
      (order.order_items ?? []) as OrderItemRecord[]
    );

    const endpoint = `https://graph.facebook.com/v21.0/${waPhoneId}/messages`;

    const waPayload = waTemplateName
      ? {
          messaging_product: 'whatsapp',
          to: waOwnerPhone,
          type: 'template',
          template: {
            name: waTemplateName,
            language: { code: 'en' },
            components: [
              {
                type: 'body',
                parameters: [
                  { type: 'text', text: String(order.order_number) },
                  { type: 'text', text: String(order.customer_name ?? 'Customer') },
                  { type: 'text', text: formatInr(Number(order.total_amount ?? 0)) },
                ],
              },
            ],
          },
        }
      : {
          messaging_product: 'whatsapp',
          to: waOwnerPhone,
          type: 'text',
          text: { body: formattedText },
        };

    const waResponse = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${waToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(waPayload),
    });

    if (!waResponse.ok) {
      const errText = await waResponse.text();
      await adminClient
        .from('orders')
        .update({
          whatsapp_notification_status: 'failed',
          whatsapp_attempts: nextAttempts,
          whatsapp_last_error: `Meta API ${waResponse.status}: ${errText.slice(0, 400)}`,
        })
        .eq('id', order_id);

      return new Response(
        JSON.stringify({ ok: false, status: 'failed', error: errText }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    await adminClient
      .from('orders')
      .update({
        whatsapp_notification_status: 'sent',
        whatsapp_attempts: nextAttempts,
        whatsapp_last_error: null,
      })
      .eq('id', order_id);

    return new Response(
      JSON.stringify({ ok: true, status: 'sent' }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({
        ok: false,
        error: err instanceof Error ? err.message : 'Unexpected server error',
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
