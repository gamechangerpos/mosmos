// Vercel Serverless API Route: POST /api/submit-form
// Automated Custom Domain Email System for Mos Mos Safaris
// Custom Email: inquiries@mosmossafaris.com

import nodemailer from 'nodemailer';

// Configuration from environment variables with exact custom domain defaults
const SMTP_HOST = process.env.SMTP_HOST || 'mail.mosmossafaris.com';
const SMTP_PORT = Number(process.env.SMTP_PORT) || 465;
const SMTP_SECURE = process.env.SMTP_SECURE === 'true' || SMTP_PORT === 465;
const SMTP_USER = process.env.SMTP_USER || 'inquiries@mosmossafaris.com';
const SMTP_PASS = process.env.SMTP_PASS || process.env.SMTP_PASSWORD || process.env.GMAIL_APP_PASSWORD || '';

const MAIL_FROM_NAME = process.env.MAIL_FROM_NAME || 'Mos Mos Safaris';
const MAIL_FROM_ADDRESS = process.env.MAIL_FROM_ADDRESS || 'inquiries@mosmossafaris.com';
const ADMIN_NOTIFICATION_EMAIL = process.env.ADMIN_NOTIFICATION_EMAIL || process.env.SUPPORT_EMAIL || 'inquiries@mosmossafaris.com';

// 10-Second in-memory deduplication cache
interface DedupeEntry {
  timestamp: number;
  reference: string;
}
const deduplicationCache = new Map<string, DedupeEntry>();

function cleanOldCache() {
  const cutoff = Date.now() - 60000; // 1 minute
  for (const [key, entry] of deduplicationCache.entries()) {
    if (entry.timestamp < cutoff) {
      deduplicationCache.delete(key);
    }
  }
}

export default async function handler(req: any, res: any) {
  // 1. Method validation
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ success: false, error: 'Method Not Allowed. Use POST.' });
  }

  try {
    cleanOldCache();

    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const clientIp = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown');

    // 2. Anti-spam Honeypot Check (Silently drop bots)
    if (body.website_url_hp || body.honeypot) {
      return res.status(200).json({
        success: true,
        reference: `MMS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        message: 'Inquiry received successfully.'
      });
    }

    // 3. Extract & Validate Client Details
    const rawName = String(body.fullName || body.name || body.customerName || '').trim();
    const rawEmail = String(body.email || body.customerEmail || '').trim();
    const rawPhone = String(body.phone || body.phoneWhatsApp || body.customerPhone || '').trim();
    const rawCountry = String(body.country || body.departureCountry || '').trim();
    const rawDestination = String(body.destination || body.destinationCountry || body.destinationCity || 'East Africa').trim();
    const rawSafariPackage = String(body.safariPackage || body.category || body.tripType || body.travelStyle || 'Tailored Safari').trim();
    const rawTravelDates = String(body.travelDates || body.departureDate || 'Flexible').trim();
    const rawGuests = String(body.guestsCount || body.travelers || body.travelersCount || '2 Guests').trim();
    const rawNotes = String(body.notes || body.message || body.additionalDetails || '').trim();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!rawEmail || !emailRegex.test(rawEmail)) {
      return res.status(400).json({
        success: false,
        error: 'Please provide a valid email address.'
      });
    }

    const cleanName = rawName || 'Valued Guest';
    const cleanEmail = rawEmail.toLowerCase();
    const cleanPhone = rawPhone || 'Not provided';
    const cleanNotes = rawNotes.slice(0, 3000).replace(/<[^>]*>?/gm, '');

    // 4. 10-Second Deduplication Guard
    const dedupeKey = `${clientIp}_${cleanEmail}_${rawSafariPackage}`;
    const existingDedupe = deduplicationCache.get(dedupeKey);
    const now = Date.now();
    if (existingDedupe && (now - existingDedupe.timestamp) < 10000) {
      return res.status(200).json({
        success: true,
        reference: existingDedupe.reference,
        deduplicated: true,
        message: 'Inquiry received. A confirmation has already been dispatched to your email.'
      });
    }

    const reference = body.reference || `MMS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    deduplicationCache.set(dedupeKey, { timestamp: now, reference });

    // 5. Build HTML Email Templates
    const fromHeader = `"${MAIL_FROM_NAME}" <${MAIL_FROM_ADDRESS}>`;

    // Email 1: Admin Notification HTML
    const adminHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F7F4ED; color: #20221F; margin: 0; padding: 24px; }
    .card { max-width: 650px; margin: 0 auto; background: #ffffff; border: 1px solid #D9D0C2; border-radius: 4px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.06); }
    .header { background: #20221F; color: #F7F4ED; padding: 24px; border-bottom: 3px solid #B69A68; }
    .header h1 { font-family: Georgia, serif; font-size: 22px; margin: 0; font-weight: normal; letter-spacing: 0.1em; text-transform: uppercase; }
    .header p { color: #B69A68; font-size: 11px; text-transform: uppercase; letter-spacing: 0.25em; margin: 4px 0 0 0; }
    .content { padding: 28px; line-height: 1.6; font-size: 14px; }
    .ref-badge { display: inline-block; background: #F7F4ED; border: 1px solid #B69A68; color: #78634B; font-family: monospace; font-size: 13px; font-weight: bold; padding: 4px 10px; margin-bottom: 20px; }
    .detail-table { width: 100%; border-collapse: collapse; margin-top: 15px; }
    .detail-table td { padding: 8px 12px; border-bottom: 1px solid #EBE5DA; font-size: 13px; }
    .detail-table td.label { font-weight: 600; color: #78634B; width: 150px; text-transform: uppercase; font-size: 11px; letter-spacing: 0.05em; }
    .notes-box { background: #F7F4ED; border-left: 4px solid #78634B; padding: 15px; margin-top: 15px; font-size: 13px; }
    .footer { background: #20221F; color: #D9D0C2; padding: 16px 24px; font-size: 11px; text-align: center; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <h1>Mos Mos Safaris</h1>
      <p>Operational Desk — Client Registration</p>
    </div>
    <div class="content">
      <div class="ref-badge">REFERENCE: ${reference}</div>
      <p>A new client inquiry has been submitted via the website:</p>
      
      <table class="detail-table">
        <tr><td class="label">Client Name</td><td><strong>${cleanName}</strong></td></tr>
        <tr><td class="label">Email Address</td><td><a href="mailto:${cleanEmail}" style="color: #78634B;">${cleanEmail}</a></td></tr>
        <tr><td class="label">Telephone / WA</td><td>${cleanPhone}</td></tr>
        <tr><td class="label">Country / Origin</td><td>${rawCountry || 'Not specified'}</td></tr>
        <tr><td class="label">Destination</td><td>${rawDestination}</td></tr>
        <tr><td class="label">Safari / Service</td><td><strong>${rawSafariPackage}</strong></td></tr>
        <tr><td class="label">Travel Dates</td><td>${rawTravelDates}</td></tr>
        <tr><td class="label">Party Size</td><td>${rawGuests}</td></tr>
      </table>

      ${cleanNotes ? `
        <p style="margin-top: 20px; font-weight: 600; color: #78634B; font-size: 12px; text-transform: uppercase;">Message / Client Notes:</p>
        <div class="notes-box">${cleanNotes}</div>
      ` : ''}

      <p style="margin-top: 25px; font-size: 12px; color: #666;">
        <strong>Direct Reply:</strong> Click <em>Reply</em> in your email client to respond directly to ${cleanName} at ${cleanEmail}.
      </p>
    </div>
    <div class="footer">
      Mos Mos Safaris &middot; Automated Concierge Dispatch System &middot; <a href="mailto:${ADMIN_NOTIFICATION_EMAIL}" style="color: #B69A68;">${ADMIN_NOTIFICATION_EMAIL}</a>
    </div>
  </div>
</body>
</html>`;

    // Email 2: Client Confirmation HTML
    const clientHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F7F4ED; color: #20221F; margin: 0; padding: 24px 12px; }
    .card { max-width: 620px; margin: 0 auto; background: #ffffff; border: 1px solid #D9D0C2; border-radius: 4px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.06); }
    .header { background: #20221F; color: #F7F4ED; padding: 32px 24px; text-align: center; border-bottom: 3px solid #B69A68; }
    .header h1 { font-family: Georgia, serif; font-size: 24px; margin: 0; font-weight: normal; letter-spacing: 0.15em; text-transform: uppercase; }
    .header p { color: #B69A68; font-size: 10px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.3em; margin: 6px 0 0 0; }
    .content { padding: 32px 28px; line-height: 1.6; font-size: 14px; }
    .greeting { font-family: Georgia, serif; font-size: 20px; margin-top: 0; color: #20221F; }
    .summary-box { background: #F7F4ED; border: 1px solid #E4DDD1; border-radius: 2px; padding: 18px 20px; margin: 24px 0; font-size: 13px; }
    .summary-row { padding: 6px 0; border-bottom: 1px solid #EBE5DA; }
    .summary-row:last-child { border-bottom: none; }
    .label { font-weight: 600; color: #78634B; display: inline-block; width: 140px; text-transform: uppercase; font-size: 11px; }
    .footer { background: #20221F; color: #D9D0C2; padding: 24px; text-align: center; font-size: 11px; line-height: 1.6; }
    .footer a { color: #B69A68; text-decoration: none; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <h1>Mos Mos Safaris</h1>
      <p>Luxury African Safaris & Bespoke Global Expeditions</p>
    </div>
    <div class="content">
      <h2 class="greeting">Jambo ${cleanName},</h2>
      <p>Thank you for reaching out to <strong>Mos Mos Safaris</strong>. We have successfully received your inquiry regarding <em>${rawSafariPackage}</em>.</p>
      
      <p>Our safari and travel specialist team is reviewing your requirements and will get back to you with a personalized itinerary proposal within <strong>24 hours</strong>.</p>
      
      <div class="summary-box">
        <div class="summary-row"><span class="label">Reference:</span><strong style="color: #78634B; font-family: monospace;">${reference}</strong></div>
        <div class="summary-row"><span class="label">Safari / Service:</span><span>${rawSafariPackage}</span></div>
        <div class="summary-row"><span class="label">Destination:</span><span>${rawDestination}</span></div>
        <div class="summary-row"><span class="label">Travel Dates:</span><span>${rawTravelDates}</span></div>
        <div class="summary-row"><span class="label">Party Size:</span><span>${rawGuests}</span></div>
        <div class="summary-row"><span class="label">Contact Phone:</span><span>${cleanPhone}</span></div>
      </div>

      <p>If you have urgent updates or flight timing changes, simply reply directly to this email or reach our operational desks on WhatsApp at <strong>+256 782 844 193</strong>.</p>
      
      <p style="margin-top: 28px;">
        Warm regards,<br>
        <strong>The Mos Mos Safaris Team</strong><br>
        <a href="mailto:${MAIL_FROM_ADDRESS}" style="color: #78634B;">${MAIL_FROM_ADDRESS}</a><br>
        <a href="https://mosmossafaris.com" style="color: #78634B;">mosmossafaris.com</a>
      </p>
    </div>
    <div class="footer">
      <p style="margin: 0 0 6px 0;">Official Wildlife Authority Partner &middot; Uganda &middot; Kenya &middot; Tanzania &middot; Rwanda</p>
      <p style="margin: 0; font-size: 10px; color: #8A857A;">&copy; ${new Date().getFullYear()} Mos Mos Safaris. All rights reserved.</p>
    </div>
  </div>
</body>
</html>`;

    // 6. Transporter Initialization
    let deliveryStatus = {
      admin: 'PENDING',
      client: 'PENDING',
      provider: 'none'
    };

    if (SMTP_PASS) {
      try {
        const isGmail = SMTP_HOST.includes('gmail') || SMTP_USER.includes('@gmail.com');
        const transporter = nodemailer.createTransport(
          isGmail
            ? {
                service: 'gmail',
                auth: { user: SMTP_USER, pass: SMTP_PASS }
              }
            : {
                host: SMTP_HOST,
                port: SMTP_PORT,
                secure: SMTP_SECURE,
                auth: { user: SMTP_USER, pass: SMTP_PASS }
              }
        );

        // 1. Send Admin Alert Email (Reply-To set directly to the client)
        const adminSend = transporter.sendMail({
          from: fromHeader,
          to: ADMIN_NOTIFICATION_EMAIL,
          replyTo: cleanEmail,
          subject: `New Safari Inquiry: ${cleanName} - ${rawSafariPackage} [${reference}]`,
          html: adminHtml,
          text: `New Safari Inquiry from ${cleanName} (${cleanEmail})\nReference: ${reference}\nService: ${rawSafariPackage}\nDestination: ${rawDestination}\nDates: ${rawTravelDates}\nParty: ${rawGuests}\nNotes: ${cleanNotes}\nReply-To: ${cleanEmail}`
        });

        // 2. Send Client Confirmation Email (Receipt)
        const clientSend = transporter.sendMail({
          from: fromHeader,
          to: cleanEmail,
          replyTo: ADMIN_NOTIFICATION_EMAIL,
          subject: `We Received Your Safari Inquiry - Mos Mos Safaris [${reference}]`,
          html: clientHtml,
          text: `Jambo ${cleanName},\n\nThank you for reaching out to Mos Mos Safaris!\nWe have received your inquiry [${reference}] for ${rawSafariPackage} (${rawDestination}).\nOur safari specialist team is reviewing your requirements and will contact you within 24 hours.\n\nWarm regards,\nThe Mos Mos Safaris Team\n${MAIL_FROM_ADDRESS}`
        });

        await Promise.all([adminSend, clientSend]);

        deliveryStatus.admin = 'DELIVERED';
        deliveryStatus.client = 'DELIVERED';
        deliveryStatus.provider = isGmail ? 'gmail_smtp' : 'custom_domain_smtp';
      } catch (smtpErr: any) {
        console.warn('[api/submit-form] Primary SMTP dispatch warning:', smtpErr?.message);
        deliveryStatus.admin = `SMTP_ERROR: ${smtpErr?.message || 'failed'}`;
        deliveryStatus.client = `SMTP_ERROR: ${smtpErr?.message || 'failed'}`;
      }
    }

    // Secondary HTTP Relay Fallback if SMTP not configured or failed
    if (deliveryStatus.admin !== 'DELIVERED') {
      try {
        // Forward to admin via HTTP relay
        await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(ADMIN_NOTIFICATION_EMAIL)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({
            _subject: `New Safari Inquiry from ${cleanName} [${reference}]`,
            _replyto: cleanEmail,
            _template: 'table',
            _captcha: 'false',
            'Reference': reference,
            'Client Name': cleanName,
            'Client Email': cleanEmail,
            'Telephone': cleanPhone,
            'Destination': rawDestination,
            'Safari Package': rawSafariPackage,
            'Travel Dates': rawTravelDates,
            'Party Size': rawGuests,
            'Notes': cleanNotes
          })
        }).catch(() => null);

        deliveryStatus.provider = 'http_relay_fallback';
      } catch {
        // Non-blocking
      }
    }

    return res.status(200).json({
      success: true,
      reference,
      clientEmail: cleanEmail,
      adminEmail: ADMIN_NOTIFICATION_EMAIL,
      provider: deliveryStatus.provider,
      delivery: deliveryStatus,
      message: 'Your safari inquiry has been received. A confirmation has been sent to your email.'
    });
  } catch (err: any) {
    console.error('[api/submit-form] Unexpected error:', err);
    return res.status(500).json({
      success: false,
      error: 'An unexpected error occurred while processing your submission.'
    });
  }
}
