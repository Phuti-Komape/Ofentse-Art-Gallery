// Supabase Edge Function: send-email
// Dispatches transactional emails via Resend for OSSP Studio workflows:
// - channel_welcome (with unique unsubscribe link)
// - order_confirmation (buyer receipt + admin alert to ogseshabela@gmail.com)
// - submission_receipt (artist receipt + admin alert to ogseshabela@gmail.com)
// - submission_published (artist notice when approved & live in catalogue)

import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const ADMIN_EMAIL = Deno.env.get('OSSP_ADMIN_EMAIL') ?? 'ogseshabela@gmail.com';
const FROM_EMAIL = Deno.env.get('OSSP_FROM_EMAIL') ?? 'Ofentse Seshabela Studio <studio@ossp.co.za>';
const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY') ?? '';

async function sendViaResend(to: string, subject: string, html: string) {
  if (!RESEND_API_KEY) {
    console.log('[OSSP Email Dry-Run]', { to, subject });
    return { mocked: true, to, subject };
  }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from: FROM_EMAIL, to: [to], subject, html }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Resend API error (${res.status}): ${errText}`);
  }
  return await res.json();
}

function wrapGalleryEmail(title: string, bodyHtml: string, footerExtra = '') {
  return `
    <div style="background:#FAFAFA;padding:40px 20px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#111111;">
      <div style="max-width:600px;margin:0 auto;background:#FFFFFF;border:1px solid #E5E5E5;padding:40px;">
        <div style="border-bottom:1px solid #E5E5E5;padding-bottom:20px;margin-bottom:28px;">
          <div style="font-size:18px;letter-spacing:0.22em;text-transform:uppercase;color:#111111;">OFENTSE SESHABELA</div>
          <div style="font-size:10px;letter-spacing:0.28em;text-transform:uppercase;color:#737373;margin-top:4px;">STUDIO | PROJECTS</div>
        </div>
        <h1 style="font-family:Georgia,serif;font-weight:400;font-size:26px;margin:0 0 18px 0;color:#111111;">${title}</h1>
        <div style="font-size:14px;line-height:1.7;color:#333333;">${bodyHtml}</div>
        <div style="margin-top:36px;padding-top:20px;border-top:1px solid #E5E5E5;font-size:12px;color:#737373;line-height:1.6;">
          <div>Ofentse Seshabela Studio and Projects (Pty) Ltd · Reg: 2025/310963/07</div>
          <div>101 Plein Street, Cape Town, 8000, Western Cape, South Africa</div>
          <div>ogseshabela@gmail.com · 061 452 1890</div>
          ${footerExtra}
        </div>
      </div>
    </div>
  `;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const payload = await req.json();
    const { type, data } = payload;

    if (type === 'channel_welcome') {
      const unsubscribeUrl = `${data.siteUrl}/unsubscribe?token=${data.unsubscribeToken}`;
      const html = wrapGalleryEmail(
        'Welcome to the Studio Channel',
        `
          <p>Dear ${data.fullName || 'Friend of the Studio'},</p>
          <p>Thank you for subscribing to the Ofentse Seshabela Studio and Projects channel. You will receive direct invitations to upcoming exhibitions, UMphakathi playshops, and new studio releases.</p>
          <p style="margin-top:24px;">Warm regards,<br/>Ofentse Seshabela Studio &amp; Projects</p>
        `,
        `<div style="margin-top:12px;">Prefer not to receive studio dispatches? <a href="${unsubscribeUrl}" style="color:#111111;text-decoration:underline;">Unsubscribe in one click</a>.</div>`
      );
      const result = await sendViaResend(data.email, 'Subscribed — Ofentse Seshabela Studio Channel', html);
      return new Response(JSON.stringify({ ok: true, result }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (type === 'order_confirmation') {
      const deliveryCopy =
        data.deliveryMethod === 'studio_collection'
          ? 'Studio Collection (Free) — 101 Plein Street, Cape Town, 8000. Our studio will contact you within 24 hours to arrange your collection appointment.'
          : `Nationwide Courier — Shipping to: ${data.shippingAddress}. Packaging and tracking details will be emailed upon dispatch.`;

      const buyerHtml = wrapGalleryEmail(
        'Order Confirmed',
        `
          <p>Dear ${data.buyerName},</p>
          <p>Thank you for your acquisition through Ofentse Seshabela Studio and Projects. Your payment has been confirmed.</p>
          <table style="width:100%;border-collapse:collapse;margin:24px 0;font-size:13px;">
            <tr><td style="padding:8px 0;border-bottom:1px solid #E5E5E5;color:#737373;">Order Reference</td><td style="padding:8px 0;border-bottom:1px solid #E5E5E5;text-align:right;font-weight:600;">${data.orderReference}</td></tr>
            <tr><td style="padding:8px 0;border-bottom:1px solid #E5E5E5;color:#737373;">Work / Item</td><td style="padding:8px 0;border-bottom:1px solid #E5E5E5;text-align:right;">${data.itemTitle}</td></tr>
            <tr><td style="padding:8px 0;border-bottom:1px solid #E5E5E5;color:#737373;">Amount Paid</td><td style="padding:8px 0;border-bottom:1px solid #E5E5E5;text-align:right;font-weight:600;">R ${Number(data.amountZar).toLocaleString('en-ZA')}</td></tr>
          </table>
          <p><strong>Delivery &amp; Collection Instructions:</strong><br/>${deliveryCopy}</p>
        `
      );

      const adminHtml = wrapGalleryEmail(
        `New Sale — ${data.orderReference}`,
        `
          <p>A new acquisition has been paid on the OSSP platform.</p>
          <p><strong>Item:</strong> ${data.itemTitle} (${data.itemType})<br/>
          <strong>Amount:</strong> R ${Number(data.amountZar).toLocaleString('en-ZA')}<br/>
          <strong>Buyer:</strong> ${data.buyerName} (${data.buyerEmail} · ${data.buyerPhone})<br/>
          <strong>Delivery:</strong> ${data.deliveryMethod}${data.shippingAddress ? ` — ${data.shippingAddress}` : ''}</p>
        `
      );

      await Promise.all([
        sendViaResend(data.buyerEmail, `Order Confirmation ${data.orderReference} — Ofentse Seshabela Studio`, buyerHtml),
        sendViaResend(ADMIN_EMAIL, `[OSSP Sale] ${data.itemTitle} — R ${Number(data.amountZar).toLocaleString('en-ZA')}`, adminHtml),
      ]);

      return new Response(JSON.stringify({ ok: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (type === 'submission_receipt') {
      const methodLabel = data.submissionMethod === 'digital' ? 'Digital Upload' : 'Physical Studio Drop-Off (101 Plein Street, Cape Town)';
      const artistHtml = wrapGalleryEmail(
        'Submission Received',
        `
          <p>Dear ${data.artistName},</p>
          <p>We have received your artwork submission for review by Ofentse Seshabela Studio and Projects.</p>
          <p><strong>Artwork Title:</strong> ${data.artworkTitle}<br/>
          <strong>Submission Pathway:</strong> ${methodLabel}<br/>
          <strong>Proposed Price:</strong> R ${Number(data.proposedPriceZar || 0).toLocaleString('en-ZA')}</p>
          ${data.submissionMethod === 'physical' ? `<p><strong>Preferred Drop-Off:</strong> ${data.preferredDropoffDate || 'To be confirmed'}<br/>Please wait for confirmation from the studio before bringing the work to 101 Plein Street, Cape Town.</p>` : ''}
          <p>Our curatorial team reviews submissions regularly and will follow up directly via email.</p>
        `
      );

      const adminHtml = wrapGalleryEmail(
        `New Artist Submission — ${data.artworkTitle}`,
        `
          <p><strong>Artist:</strong> ${data.artistName} (${data.artistEmail} · ${data.artistPhone})<br/>
          <strong>Method:</strong> ${methodLabel}<br/>
          <strong>Medium &amp; Dimensions:</strong> ${data.mediumDimensions}<br/>
          <strong>Proposed Price:</strong> R ${Number(data.proposedPriceZar || 0).toLocaleString('en-ZA')}</p>
          <p>Log in to the OSSP Admin Portal to review or publish this work directly to the catalogue.</p>
        `
      );

      await Promise.all([
        sendViaResend(data.artistEmail, `Submission Received: ${data.artworkTitle} — OSSP`, artistHtml),
        sendViaResend(ADMIN_EMAIL, `[OSSP Submission] ${data.artworkTitle} by ${data.artistName}`, adminHtml),
      ]);

      return new Response(JSON.stringify({ ok: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (type === 'submission_published') {
      const html = wrapGalleryEmail(
        'Your Work Is Now Live in the Catalogue',
        `
          <p>Dear ${data.artistName},</p>
          <p>We are pleased to let you know that <em>${data.artworkTitle}</em> has been approved and published to the Ofentse Seshabela Studio and Projects online catalogue.</p>
          <p>Collectors can now view and acquire your work directly at <a href="${data.siteUrl}/artwork" style="color:#111111;">${data.siteUrl}/artwork</a>.</p>
        `
      );
      await sendViaResend(data.artistEmail, `Approved & Live: ${data.artworkTitle} — OSSP`, html);
      return new Response(JSON.stringify({ ok: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ error: `Unknown email type: ${type}` }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
