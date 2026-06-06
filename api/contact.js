/**
 * Demo-request handler. Runs on Vercel's Edge runtime — fast cold start,
 * native fetch, no npm dependency on the Resend SDK.
 *
 * Env vars (set in Vercel project → Settings → Environment Variables):
 *   RESEND_API_KEY  (required)  — re_xxx from resend.com/api-keys
 *   TO_EMAIL        (optional)  — defaults to pratyush.aswal@gmail.com
 *   FROM_EMAIL      (optional)  — defaults to onboarding@resend.dev (Resend's
 *                                 shared sender that works without domain
 *                                 verification). Swap to noreply@<your-domain>
 *                                 once you've verified a custom domain.
 *
 * POST /api/contact
 *   body: { name, email, business?, phone?, message?, website? }
 *   website is a honeypot — naive bots fill it; we reject those silently.
 */

export const config = { runtime: 'edge' };

const TO_DEFAULT = 'pratyush.aswal@gmail.com';
const FROM_DEFAULT = 'onboarding@resend.dev';

export default async function handler(req) {
  if (req.method !== 'POST') {
    return json({ ok: false, error: 'Method not allowed' }, 405);
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return json({ ok: false, error: 'Invalid JSON' }, 400);
  }
  if (!body || typeof body !== 'object') {
    return json({ ok: false, error: 'Invalid body' }, 400);
  }

  // Honeypot — silently accept so the bot moves on, but don't send anything.
  if (body.website && String(body.website).trim().length > 0) {
    return json({ ok: true });
  }

  const name = clean(body.name, 80);
  const email = clean(body.email, 200);
  const business = clean(body.business, 80);
  const phone = clean(body.phone, 40);
  const message = clean(body.message, 4000);

  if (!name) return json({ ok: false, error: 'Name is required' }, 400);
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return json({ ok: false, error: 'A valid email is required' }, 400);
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return json({ ok: false, error: 'Server misconfigured (no API key)' }, 500);
  }

  const TO = process.env.TO_EMAIL || TO_DEFAULT;
  const FROM = process.env.FROM_EMAIL || FROM_DEFAULT;

  const resendResp = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: `Expense Manager <${FROM}>`,
      to: [TO],
      reply_to: email,
      subject: `[Expense Manager] Demo request from ${name}`,
      html: renderEmail({ name, email, business, phone, message }),
      text: renderText({ name, email, business, phone, message }),
    }),
  }).catch(() => null);

  if (!resendResp || !resendResp.ok) {
    const detail = resendResp ? await safeText(resendResp) : 'fetch failed';
    console.error('Resend send failed:', detail);
    return json({ ok: false, error: 'Email send failed. Try again or email pratyush.aswal@gmail.com directly.' }, 502);
  }
  return json({ ok: true });
}

// ---------- helpers ----------

function json(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function clean(v, maxLen) {
  if (v == null) return '';
  return String(v).replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderEmail({ name, email, business, phone, message }) {
  const rows = [
    ['Name', esc(name)],
    ['Email', `<a href="mailto:${esc(email)}">${esc(email)}</a>`],
    business && ['Business', esc(business)],
    phone && ['Phone', esc(phone)],
  ].filter(Boolean);

  const msgBlock = message
    ? `<div style="margin-top:18px;padding:14px 16px;background:#f6f7fb;border-radius:8px;white-space:pre-wrap;font-family:inherit;color:#0f172a;">${esc(message)}</div>`
    : '<div style="margin-top:18px;color:#94a3b8;font-style:italic;">(no message provided)</div>';

  return `<!doctype html>
<html><body style="margin:0;padding:24px;background:#eef1f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#0f172a;">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:14px;padding:24px;border:1px solid #e2e8f0;">
    <div style="font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#5b5bff;margin-bottom:6px;">Demo request</div>
    <h1 style="margin:0 0 18px;font-size:20px;letter-spacing:-0.01em;">New demo request from ${esc(name)}</h1>
    <table style="width:100%;border-collapse:collapse;font-size:14px;">
      ${rows.map(([k, v]) => `<tr>
        <td style="padding:6px 0;color:#64748b;width:90px;vertical-align:top;">${esc(k)}</td>
        <td style="padding:6px 0;color:#0f172a;font-weight:600;">${v}</td>
      </tr>`).join('')}
    </table>
    <div style="margin-top:18px;font-size:12px;color:#94a3b8;text-transform:uppercase;letter-spacing:.06em;font-weight:700;">Message</div>
    ${msgBlock}
    <div style="margin-top:24px;padding-top:16px;border-top:1px solid #e2e8f0;font-size:12px;color:#94a3b8;">
      Reply directly to this email — replies go to <strong>${esc(email)}</strong>.
    </div>
  </div>
</body></html>`;
}

function renderText({ name, email, business, phone, message }) {
  return [
    `New demo request from ${name}`,
    '',
    `Email:    ${email}`,
    business && `Business: ${business}`,
    phone && `Phone:    ${phone}`,
    '',
    'Message:',
    message || '(no message provided)',
  ].filter(Boolean).join('\n');
}

async function safeText(resp) {
  try { return await resp.text(); } catch { return `status ${resp.status}`; }
}
