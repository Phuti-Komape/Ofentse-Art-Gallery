// Supabase Edge Function: broadcast-channel
// Authenticated admin broadcast tool: loops through active channel_subscribers
// and sends an editorial studio dispatch with each subscriber's unique
// one-click /unsubscribe?token=<unsubscribe_token> link.

import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.46.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY') ?? '';
const FROM_EMAIL = Deno.env.get('OSSP_FROM_EMAIL') ?? 'Ofentse Seshabela Studio <studio@ossp.co.za>';

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;

    // Verify caller JWT
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userErr } = await userClient.auth.getUser();
    if (userErr || !userData.user) {
      return new Response(JSON.stringify({ error: 'Invalid session' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { subject, headline, message, featuredUrl, siteUrl } = await req.json();
    if (!subject || !headline || !message) {
      return new Response(JSON.stringify({ error: 'subject, headline, and message are required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: subscribers, error: subErr } = await adminClient
      .from('channel_subscribers')
      .select('id, email, full_name, unsubscribe_token')
      .eq('is_subscribed', true);

    if (subErr) throw subErr;

    const origin = (siteUrl || Deno.env.get('PUBLIC_SITE_URL') || 'https://ossp.co.za').replace(/\/$/, '');
    let sentCount = 0;

    for (const sub of subscribers ?? []) {
      const unsubscribeLink = `${origin}/unsubscribe?token=${sub.unsubscribe_token}`;
      const ctaHtml = featuredUrl
        ? `<p style="margin-top:24px;"><a href="${featuredUrl}" style="display:inline-block;background:#111111;color:#FFFFFF;padding:12px 24px;text-decoration:none;font-size:13px;letter-spacing:0.08em;">View Exhibition / Release</a></p>`
        : '';

      const html = `
        <div style="background:#FAFAFA;padding:40px 20px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#111111;">
          <div style="max-width:600px;margin:0 auto;background:#FFFFFF;border:1px solid #E5E5E5;padding:40px;">
            <div style="border-bottom:1px solid #E5E5E5;padding-bottom:20px;margin-bottom:28px;">
              <div style="font-size:18px;letter-spacing:0.22em;text-transform:uppercase;">OFENTSE SESHABELA</div>
              <div style="font-size:10px;letter-spacing:0.28em;text-transform:uppercase;color:#737373;margin-top:4px;">STUDIO | PROJECTS · STUDIO CHANNEL</div>
            </div>
            <h1 style="font-family:Georgia,serif;font-weight:400;font-size:28px;margin:0 0 18px 0;">${headline}</h1>
            <div style="font-size:14px;line-height:1.75;color:#333333;white-space:pre-line;">${message}</div>
            ${ctaHtml}
            <div style="margin-top:36px;padding-top:20px;border-top:1px solid #E5E5E5;font-size:12px;color:#737373;line-height:1.6;">
              <div>101 Plein Street, Cape Town, 8000 · ogseshabela@gmail.com · 061 452 1890</div>
              <div style="margin-top:10px;">
                You received this exhibition dispatch because you subscribed to the Ofentse Seshabela Studio Channel.
                <a href="${unsubscribeLink}" style="color:#111111;text-decoration:underline;">Unsubscribe</a>
              </div>
            </div>
          </div>
        </div>
      `;

      if (RESEND_API_KEY) {
        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${RESEND_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: FROM_EMAIL,
            to: [sub.email],
            subject,
            html,
          }),
        });
        if (res.ok) sentCount += 1;
      } else {
        console.log('[OSSP Broadcast Dry-Run]', { to: sub.email, unsubscribeLink });
        sentCount += 1;
      }
    }

    return new Response(
      JSON.stringify({ ok: true, sentCount, totalActive: subscribers?.length ?? 0 }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
