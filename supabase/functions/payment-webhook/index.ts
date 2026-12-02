// Supabase Edge Function: payment-webhook
// Handles South African payment gateway webhooks (PayFast ITN / Yoco / Paystack)
// as well as staging/sandbox confirmation. Marks order as paid, automatically
// locks unique artworks to 'sold', and dispatches buyer + admin emails.

import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.46.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    const contentType = req.headers.get('content-type') ?? '';
    let orderId = '';
    let paymentReference = '';
    let paymentStatus = '';

    if (contentType.includes('application/x-www-form-urlencoded')) {
      // PayFast ITN format
      const formText = await req.text();
      const params = new URLSearchParams(formText);
      orderId = params.get('custom_str1') ?? '';
      paymentReference = params.get('pf_payment_id') ?? params.get('m_payment_id') ?? '';
      const pfStatus = (params.get('payment_status') ?? '').toUpperCase();
      paymentStatus = pfStatus === 'COMPLETE' ? 'paid' : 'failed';
    } else {
      // JSON payload (Yoco / Paystack / Staging confirmation)
      const body = await req.json();
      orderId = body.orderId ?? body.metadata?.order_id ?? '';
      paymentReference = body.paymentReference ?? body.reference ?? body.id ?? `SANDBOX-${Date.now()}`;
      paymentStatus = body.status === 'failed' ? 'failed' : 'paid';
    }

    if (!orderId) {
      return new Response(JSON.stringify({ error: 'Missing orderId' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (paymentStatus !== 'paid') {
      await adminClient.from('orders').update({ payment_status: 'failed' }).eq('id', orderId);
      return new Response(JSON.stringify({ ok: true, status: 'failed' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: confirmedOrder, error: rpcErr } = await adminClient.rpc('confirm_order_payment', {
      p_order_id: orderId,
      p_payment_reference: paymentReference,
    });

    if (rpcErr) throw rpcErr;

    if (confirmedOrder) {
      // Trigger Order Confirmation + Admin Sale Alert emails via send-email function
      await fetch(`${supabaseUrl}/functions/v1/send-email`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${serviceRoleKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'order_confirmation',
          data: {
            orderReference: confirmedOrder.order_reference,
            itemTitle: confirmedOrder.item_title,
            itemType: confirmedOrder.item_type,
            amountZar: confirmedOrder.amount_zar,
            buyerName: confirmedOrder.buyer_name,
            buyerEmail: confirmedOrder.buyer_email,
            buyerPhone: confirmedOrder.buyer_phone,
            deliveryMethod: confirmedOrder.delivery_method,
            shippingAddress: confirmedOrder.shipping_address,
          },
        }),
      });
    }

    return new Response(JSON.stringify({ ok: true, order: confirmedOrder }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
