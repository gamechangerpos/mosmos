// Vercel Serverless API Route: POST /api/submit-form
// Completely self-contained dual email dispatch engine for MOS MOS Safaris
// Automatically sends:
// 1. Owner/Admin: Full client details, customer message/notes, and action prompt to be in touch.
// 2. Client: Professional luxury confirmation with official logo, 24-hr working day response commitment, phone, and submission overview.

import nodemailer from 'nodemailer';

// SMTP Configuration (Spacemail)
const SMTP_HOST = process.env.SMTP_HOST || 'mail.spacemail.com';
const SMTP_PORT = Number(process.env.SMTP_PORT) || 465;
const SMTP_USER = process.env.SMTP_USER || 'inquiries@mosmossafaris.com';

// Ensure genuine Spacemail password is used even if old Gmail app passwords linger in environment
const DEFAULT_SPACEMAIL_PASS = 'Umoja2450@';
let resolvedPass = DEFAULT_SPACEMAIL_PASS;
if (process.env.SMTP_PASS && process.env.SMTP_PASS !== 'cnxjnlgfbpgiwdva') {
  resolvedPass = process.env.SMTP_PASS;
} else if (process.env.SMTP_PASSWORD && process.env.SMTP_PASSWORD !== 'cnxjnlgfbpgiwdva') {
  resolvedPass = process.env.SMTP_PASSWORD;
}
const SMTP_PASS = resolvedPass;
const SENDER_NAME = 'MOS MOS Safaris';
const LOGO_URL = 'https://mosmossafaris.com/mossmos-safaris-logo.png';

interface SubmissionPayload {
  fullName: string;
  email: string;
  phone: string;
  country?: string;
  destination?: string;
  safariPackage?: string;
  travelDates?: string;
  guestsCount?: string;
  notes?: string;
  subject?: string;
  message?: string;
  sourcePage?: string;
  reference?: string;
  createdAt?: string;
}

interface SiteBranding {
  brandName: string;
  primaryPhoneUganda: string;
  secondaryPhoneUganda: string;
  whatsappNumber: string;
  primaryEmail: string;
  notificationEmail: string;
  physicalAddress: string;
  workingHours: string;
}

const DEFAULT_BRANDING: SiteBranding = {
  brandName: 'MOS MOS Safaris',
  primaryPhoneUganda: '+256 792 397 899',
  secondaryPhoneUganda: '+254 798 277 447',
  whatsappNumber: '+256 782 844 193',
  primaryEmail: 'inquiries@mosmossafaris.com',
  notificationEmail: 'inquiries@mosmossafaris.com',
  physicalAddress: 'Kampala & Entebbe, Uganda · Nairobi, Kenya',
  workingHours: 'Monday - Saturday: 7:00 AM - 9:00 PM (EAT)',
};

function escapeHtml(str: string): string {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

async function getDynamicBranding(): Promise<SiteBranding> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2500);
    const url = 'https://firestore.googleapis.com/v1/projects/mosmos-61ca4/databases/(default)/documents/siteSettings/general';
    const resp = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    if (resp.ok) {
      const data = await resp.json();
      const fields = data.fields || {};
      const extract = (key: string, defVal: string) => fields[key]?.stringValue?.trim() || defVal;

      const adminNotification = extract('notificationEmail', '');
      const adminPrimary = extract('primaryEmail', '');
      const notificationEmail = adminNotification || adminPrimary || DEFAULT_BRANDING.notificationEmail;

      return {
        brandName: extract('businessName', extract('brandName', DEFAULT_BRANDING.brandName)),
        primaryPhoneUganda: extract('primaryPhoneUganda', DEFAULT_BRANDING.primaryPhoneUganda),
        secondaryPhoneUganda: extract('secondaryPhoneUganda', DEFAULT_BRANDING.secondaryPhoneUganda),
        whatsappNumber: extract('whatsappNumber', DEFAULT_BRANDING.whatsappNumber),
        primaryEmail: adminPrimary || notificationEmail,
        notificationEmail,
        physicalAddress: extract('physicalAddress', DEFAULT_BRANDING.physicalAddress),
        workingHours: extract('workingHours', DEFAULT_BRANDING.workingHours),
      };
    }
  } catch {
    // Non-blocking fallback
  }
  return DEFAULT_BRANDING;
}

function createTransporter() {
  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_PORT === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
    tls: {
      rejectUnauthorized: false,
    },
  });
}

// ----------------------------------------------------------------------------
// 1. Owner / Admin Notification Email
// ----------------------------------------------------------------------------
function generateOwnerEmail(data: SubmissionPayload, branding: SiteBranding, isBooking: boolean) {
  const brand = branding.brandName;
  const ref = data.reference || `MMS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const itemTitle = data.safariPackage || data.subject || (isBooking ? 'Safari Expedition Booking' : 'Safari Inquiry');
  const destination = data.destination || 'East Africa';
  const travelDates = data.travelDates || 'Flexible';
  const guests = data.guestsCount || 'Not specified';
  const notesOrMessage = data.notes || data.message || 'No additional notes provided.';
  const cleanPhone = (data.phone || '').replace(/[^0-9]/g, '');

  const formattedDate = new Date().toLocaleString('en-US', {
    timeZone: 'Africa/Kampala',
    dateStyle: 'full',
    timeStyle: 'medium',
  }) + ' (EAT)';

  const subject = `[NEW ${isBooking ? 'BOOKING' : 'INQUIRY'}] ${data.fullName} - ${itemTitle} [${ref}]`;

  const bodyHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(subject)}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F7F4ED; color: #20221F; margin: 0; padding: 20px; }
    .card { max-width: 650px; margin: 0 auto; background: #FFFFFF; border-radius: 8px; border: 1px solid #D9D0C2; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.06); }
    .header { background: #162E26; color: #F7F4ED; padding: 24px 28px; border-bottom: 4px solid #B69A68; }
    .header h1 { margin: 0 0 4px 0; font-family: Georgia, serif; font-size: 22px; color: #F7F4ED; letter-spacing: 0.05em; text-transform: uppercase; }
    .header p { margin: 0; font-size: 12px; color: #B69A68; letter-spacing: 0.1em; text-transform: uppercase; font-weight: 600; }
    .content { padding: 28px; }
    .alert-box { background: #FEF3C7; border: 1px solid #FDE68A; border-left: 5px solid #B69A68; border-radius: 6px; padding: 16px 18px; margin-bottom: 24px; }
    .alert-title { font-size: 15px; font-weight: 700; color: #92400E; margin: 0 0 6px 0; }
    .alert-text { font-size: 13px; color: #78350F; margin: 0; line-height: 1.5; }
    .section-box { background: #FAF9F6; border: 1px solid #E6E1D8; border-radius: 6px; padding: 18px; margin-bottom: 20px; }
    .section-title { margin: 0 0 12px 0; font-size: 13px; color: #162E26; text-transform: uppercase; letter-spacing: 0.5px; font-weight: 700; border-bottom: 1px solid #E6E1D8; padding-bottom: 6px; }
    .field-table { width: 100%; border-collapse: collapse; }
    .field-table td { padding: 8px 10px; font-size: 13px; vertical-align: top; border-bottom: 1px solid #F1EFEA; }
    .field-table td.label { width: 34%; font-weight: 600; color: #78634B; background: #F7F4ED; text-transform: uppercase; font-size: 11px; }
    .field-table td.value { width: 66%; font-weight: 500; color: #20221F; }
    .quote-box { background: #FFFBEB; border-left: 4px solid #B69A68; padding: 14px 16px; border-radius: 4px; margin-top: 10px; font-size: 13px; color: #78350F; white-space: pre-wrap; line-height: 1.6; font-style: italic; }
    .actions { margin-top: 24px; padding: 18px; background: #FAF9F6; border-radius: 6px; text-align: center; border: 1px solid #E6E1D8; }
    .btn { display: inline-block; padding: 10px 18px; color: #FFFFFF !important; text-decoration: none; border-radius: 4px; font-size: 13px; font-weight: 600; margin: 4px; }
    .btn-dark { background: #162E26; }
    .btn-green { background: #059669; }
    .btn-wa { background: #25D366; }
    .footer { background: #162E26; color: #A3B8B0; padding: 16px 28px; font-size: 11px; text-align: center; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <h1>${escapeHtml(brand)}</h1>
      <p>Operations &bull; New Booking &amp; Client Intake Dispatch</p>
    </div>
    <div class="content">
      <!-- Operational Prompt for Owner -->
      <div class="alert-box">
        <div class="alert-title">&#128276; ACTION REQUIRED: New Client Submission</div>
        <div class="alert-text">
          A client, <strong>${escapeHtml(data.fullName)}</strong>, has submitted a ${isBooking ? 'safari booking' : 'travel inquiry'}.<br/>
          <strong>The customer said this and wants this: please review all requested details below and be in touch with them as soon as possible.</strong>
        </div>
      </div>

      <!-- Client Profile -->
      <div class="section-box">
        <div class="section-title">Client Contact Dossier</div>
        <table class="field-table">
          <tr>
            <td class="label">Client Name:</td>
            <td class="value"><strong>${escapeHtml(data.fullName)}</strong></td>
          </tr>
          <tr>
            <td class="label">Email Address:</td>
            <td class="value"><a href="mailto:${escapeHtml(data.email)}" style="color: #162E26; font-weight: 700;">${escapeHtml(data.email)}</a></td>
          </tr>
          <tr>
            <td class="label">Telephone / WhatsApp:</td>
            <td class="value"><a href="tel:${escapeHtml(data.phone)}" style="color: #162E26; font-weight: 700;">${escapeHtml(data.phone || 'Not provided')}</a></td>
          </tr>
          <tr>
            <td class="label">Country of Origin:</td>
            <td class="value">${escapeHtml(data.country || 'Not specified')}</td>
          </tr>
          <tr>
            <td class="label">Intake Reference:</td>
            <td class="value"><strong style="color: #B69A68; font-family: monospace;">${escapeHtml(ref)}</strong></td>
          </tr>
          <tr>
            <td class="label">Source Webpage:</td>
            <td class="value">${escapeHtml(data.sourcePage || 'MOS MOS Website')}</td>
          </tr>
          <tr>
            <td class="label">Submitted At:</td>
            <td class="value">${escapeHtml(formattedDate)}</td>
          </tr>
        </table>
      </div>

      <!-- What the Client Wants -->
      <div class="section-box">
        <div class="section-title">Expedition Requirements &amp; Client Request</div>
        <table class="field-table">
          <tr>
            <td class="label">Package / Subject:</td>
            <td class="value"><strong style="color: #B69A68; font-size: 14px;">${escapeHtml(itemTitle)}</strong></td>
          </tr>
          <tr>
            <td class="label">Destination(s):</td>
            <td class="value"><strong>${escapeHtml(destination)}</strong></td>
          </tr>
          <tr>
            <td class="label">Requested Dates:</td>
            <td class="value"><strong>${escapeHtml(travelDates)}</strong></td>
          </tr>
          <tr>
            <td class="label">Travelers / Guests:</td>
            <td class="value">${escapeHtml(guests)}</td>
          </tr>
        </table>

        <div style="margin-top: 16px;">
          <div style="font-size: 11px; font-weight: 700; color: #78634B; text-transform: uppercase;">Customer Statement &amp; Special Notes:</div>
          <div class="quote-box">"${escapeHtml(notesOrMessage)}"</div>
        </div>
      </div>

      <!-- Quick Action Buttons -->
      <div class="actions">
        <div style="font-size: 13px; font-weight: 700; color: #162E26; margin-bottom: 10px;">Immediate Contact Actions:</div>
        <a href="mailto:${escapeHtml(data.email)}?subject=Your%20MOS%20MOS%20Safaris%20Expedition%20Proposal%20%5B${encodeURIComponent(ref)}%5D" class="btn btn-dark">&#9993; Reply via Email</a>
        ${data.phone ? `<a href="tel:${escapeHtml(data.phone)}" class="btn btn-green">&#128222; Call Client</a>` : ''}
        ${cleanPhone ? `<a href="https://wa.me/${escapeHtml(cleanPhone)}" class="btn btn-wa" target="_blank">&#128172; Chat on WhatsApp</a>` : ''}
      </div>
    </div>
    <div class="footer">
      <p style="margin: 0 0 4px 0;">Dispatched automatically by MOS MOS Safaris Operations Engine.</p>
      <p style="margin: 0;">Hit "Reply" in your email client to reply directly to ${escapeHtml(data.fullName)} (${escapeHtml(data.email)}).</p>
    </div>
  </div>
</body>
</html>
`;

  const bodyText = `
NEW CLIENT INTAKE RECEIVED
==================================================
Website: ${brand}
Reference: ${ref}
Date: ${formattedDate}

ACTION REQUIRED:
A client, ${data.fullName}, has submitted an inquiry/booking.
The customer said this and wants this: please review the details below and be in touch with them as soon as possible.

CLIENT DOSSIER:
- Full Name: ${data.fullName}
- Email: ${data.email}
- Phone: ${data.phone || 'Not provided'}
- Country: ${data.country || 'Not specified'}
- Reference: ${ref}
- Source: ${data.sourcePage || 'Website'}

CLIENT REQUEST:
- Package / Subject: ${itemTitle}
- Destination: ${destination}
- Travel Dates: ${travelDates}
- Party Size: ${guests}
- Notes/Message:
${notesOrMessage}

==================================================
Click Reply to respond directly to ${data.fullName} at ${data.email}.
`;

  return { subject, bodyHtml, bodyText, reference: ref };
}

// ----------------------------------------------------------------------------
// 2. Client Confirmation Email
// ----------------------------------------------------------------------------
function generateClientEmail(data: SubmissionPayload, branding: SiteBranding, isBooking: boolean) {
  const brand = branding.brandName;
  const ref = data.reference || `MMS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const itemTitle = data.safariPackage || data.subject || (isBooking ? 'Safari Expedition Booking' : 'Safari Inquiry');
  const destination = data.destination || 'East Africa';
  const travelDates = data.travelDates || 'Flexible';
  const guests = data.guestsCount || '2 Travelers';
  const notesOrMessage = data.notes || data.message || '';
  const phone = branding.primaryPhoneUganda;
  const whatsapp = branding.whatsappNumber;
  const address = branding.physicalAddress;
  const contactEmail = branding.notificationEmail || 'inquiries@mosmossafaris.com';

  const subject = `[Confirmation] Thank You for Your Safari Request - ${brand} [${ref}]`;

  const bodyHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(subject)}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F7F4ED; color: #20221F; margin: 0; padding: 20px; }
    .card { max-width: 620px; margin: 0 auto; background: #FFFFFF; border-radius: 8px; border: 1px solid #D9D0C2; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.06); }
    .brand-header { background: #162E26; padding: 28px 24px; text-align: center; border-bottom: 4px solid #B69A68; }
    .brand-logo { max-width: 170px; height: auto; margin-bottom: 8px; display: inline-block; }
    .brand-subtitle { font-size: 11px; color: #B69A68; letter-spacing: 0.2em; text-transform: uppercase; font-weight: 700; margin: 0; }
    .content { padding: 32px 28px; line-height: 1.6; }
    .badge { display: inline-block; padding: 5px 14px; background: #FEF3C7; color: #92400E; font-size: 11px; font-weight: 700; border-radius: 9999px; margin-bottom: 18px; text-transform: uppercase; letter-spacing: 0.05em; }
    .greeting { font-family: Georgia, serif; font-size: 20px; color: #162E26; margin: 0 0 14px 0; }
    .intro-text { font-size: 14px; color: #334155; line-height: 1.6; margin: 0 0 18px 0; }
    .commitment-card { background: #FEF3C7; border: 1px solid #FDE68A; border-left: 5px solid #B69A68; border-radius: 6px; padding: 16px 18px; margin: 20px 0; }
    .commitment-title { font-size: 14px; font-weight: 700; color: #78350F; margin: 0 0 6px 0; }
    .commitment-body { font-size: 13px; color: #92400E; margin: 0; line-height: 1.5; }
    .summary-box { background: #FAF9F6; border-radius: 6px; padding: 18px; margin: 20px 0; border: 1px solid #E6E1D8; border-left: 4px solid #162E26; }
    .summary-title { font-weight: 700; font-size: 12px; color: #162E26; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 0.5px; }
    .info-row { display: flex; margin-bottom: 9px; font-size: 13px; }
    .info-label { font-weight: 600; width: 140px; color: #78634B; flex-shrink: 0; text-transform: uppercase; font-size: 11px; }
    .info-value { font-weight: 500; color: #20221F; }
    .contact-card { background: #F7F4ED; border: 1px dashed #D9D0C2; border-radius: 6px; padding: 18px; margin: 22px 0; }
    .contact-title { font-size: 12px; font-weight: 700; color: #162E26; text-transform: uppercase; margin: 0 0 10px 0; letter-spacing: 0.5px; }
    .contact-line { font-size: 13px; color: #40382E; margin-bottom: 6px; line-height: 1.5; }
    .prep-box { background: #FAF9F6; border-radius: 6px; padding: 16px 18px; margin: 20px 0; border: 1px solid #E6E1D8; }
    .prep-title { font-size: 12px; font-weight: 700; color: #162E26; text-transform: uppercase; margin: 0 0 8px 0; }
    .prep-list { margin: 0; padding-left: 18px; font-size: 12px; color: #524738; line-height: 1.6; }
    .footer { background: #162E26; color: #A3B8B0; padding: 22px 28px; font-size: 11px; text-align: center; }
  </style>
</head>
<body>
  <div class="card">
    <!-- Luxury Header with Logo -->
    <div class="brand-header">
      <img src="${LOGO_URL}" alt="${escapeHtml(brand)}" class="brand-logo" />
      <p class="brand-subtitle">Luxury African Safaris &bull; Bespoke Expeditions</p>
    </div>

    <div class="content">
      <div class="badge">&#10003; Inquiry Received</div>
      <h2 class="greeting">Jambo ${escapeHtml(data.fullName)},</h2>
      
      <p class="intro-text">
        Thank you for contacting <strong>${escapeHtml(brand)}</strong>. We are thrilled to assist you in designing an extraordinary African journey.
      </p>

      <!-- Exact 24-hr Working Day Commitment -->
      <div class="commitment-card">
        <div class="commitment-title">&#9200; Response Commitment: Within 24 Hours of Working Days</div>
        <div class="commitment-body">
          Our team will reach out to you within <strong>24 hours of working days</strong>. Thank you for your patience while our Lead Safari Architects review your preferences and craft a tailored expedition proposal.
        </div>
      </div>

      <!-- Summary of Client Submission -->
      <div class="summary-box">
        <div class="summary-title">Summary of Your Request:</div>
        <div class="info-row"><span class="info-label">Reference Number:</span> <span class="info-value"><strong style="color: #B69A68; font-family: monospace;">${escapeHtml(ref)}</strong></span></div>
        <div class="info-row"><span class="info-label">Experience / Package:</span> <span class="info-value"><strong style="color: #B69A68;">${escapeHtml(itemTitle)}</strong></span></div>
        <div class="info-row"><span class="info-label">Destination:</span> <span class="info-value">${escapeHtml(destination)}</span></div>
        <div class="info-row"><span class="info-label">Travel Dates:</span> <span class="info-value"><strong>${escapeHtml(travelDates)}</strong></span></div>
        <div class="info-row"><span class="info-label">Travelers / Guests:</span> <span class="info-value">${escapeHtml(guests)}</span></div>
        <div class="info-row"><span class="info-label">Your Phone:</span> <span class="info-value">${escapeHtml(data.phone || 'Not provided')}</span></div>
        ${notesOrMessage ? `<div class="info-row"><span class="info-label">Your Message:</span> <span class="info-value" style="font-style: italic;">"${escapeHtml(notesOrMessage)}"</span></div>` : ''}
      </div>

      <!-- Essential East Africa Checklist -->
      <div class="prep-box">
        <div class="prep-title">Expedition Preparation Checklist:</div>
        <ul class="prep-list">
          <li><strong>Passport:</strong> Minimum 6 months validity from departure and at least 2 blank pages.</li>
          <li><strong>Visas:</strong> East Africa Tourist Visa (covering Uganda, Rwanda, Kenya) or national e-visas.</li>
          <li><strong>Health:</strong> Yellow Fever Vaccination certificate is mandatory; consult your physician regarding malaria prevention.</li>
          <li><strong>Wardrobe:</strong> Neutral tones (khaki, olive, tan), lightweight layers, wide-brim hat, and binoculars.</li>
        </ul>
      </div>

      <!-- Official Contact Details -->
      <div class="contact-card">
        <div class="contact-title">Direct Expedition Concierge Contact:</div>
        <div class="contact-line"><strong>Primary Phone:</strong> <a href="tel:${escapeHtml(phone)}" style="color: #162E26; font-weight: 700;">${escapeHtml(phone)}</a></div>
        <div class="contact-line"><strong>WhatsApp Desk:</strong> <a href="https://wa.me/${escapeHtml(whatsapp.replace(/[^0-9]/g, ''))}" style="color: #059669; font-weight: 700;" target="_blank">${escapeHtml(whatsapp)}</a></div>
        <div class="contact-line"><strong>Official Email:</strong> <a href="mailto:${escapeHtml(contactEmail)}" style="color: #B69A68; font-weight: 700;">${escapeHtml(contactEmail)}</a></div>
        <div class="contact-line"><strong>Expedition Hubs:</strong> ${escapeHtml(address)}</div>
        <div class="contact-line"><strong>Working Hours:</strong> ${escapeHtml(branding.workingHours)}</div>
      </div>

      <p style="font-size: 13px; color: #78634B; line-height: 1.5; margin-top: 16px;">
        Should you wish to update your dates or share further travel inspiration, simply reply directly to this email. We look forward to welcoming you to the wilderness.
      </p>
    </div>

    <div class="footer">
      <p style="margin: 0 0 4px 0;"><strong>${escapeHtml(brand)}</strong></p>
      <p style="margin: 0;">Uganda Wildlife Authority (UWA) &amp; Kenya Wildlife Service (KWS) Accredited Partner</p>
      <p style="margin: 4px 0 0 0;">&copy; ${new Date().getFullYear()} ${escapeHtml(brand)}. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
`;

  const bodyText = `
CONFIRMATION: YOUR SAFARI REQUEST RECEIVED
==================================================
Dear ${data.fullName},

Thank you for choosing ${brand}.
We have received your safari request under Reference: ${ref}.

OUR COMMITMENT TO YOU:
Our team will reach out to you within 24 hours of working days. Thank you for your patience!

YOUR REQUEST SUMMARY:
- Reference Number: ${ref}
- Safari Experience: ${itemTitle}
- Destination: ${destination}
- Travel Window: ${travelDates}
- Party Size: ${guests}
- Contact Phone: ${data.phone}
${notesOrMessage ? `- Your Notes/Message: ${notesOrMessage}\n` : ''}

DIRECT CONTACT DETAILS:
- Phone: ${phone}
- WhatsApp: ${whatsapp}
- Email: ${contactEmail}
- Office: ${address}
- Hours: ${branding.workingHours}

Warm regards,
Expedition Concierge Team
${brand}
`;

  return { subject, bodyHtml, bodyText, reference: ref };
}

// ----------------------------------------------------------------------------
// Audit Log Helper (Firestore REST API)
// ----------------------------------------------------------------------------
async function recordAuditLog(log: {
  id: string;
  toEmail: string;
  recipientName: string;
  subject: string;
  type: string;
  status: string;
  contentSummary: string;
  timestamp: string;
  messageId?: string;
  bodyHtml?: string;
}) {
  try {
    const url = `https://firestore.googleapis.com/v1/projects/mosmos-61ca4/databases/(default)/documents/emailLogs?documentId=${encodeURIComponent(log.id)}`;
    await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fields: {
          id: { stringValue: log.id },
          toEmail: { stringValue: log.toEmail },
          recipientName: { stringValue: log.recipientName },
          subject: { stringValue: log.subject },
          type: { stringValue: log.type },
          status: { stringValue: log.status },
          contentSummary: { stringValue: log.contentSummary },
          timestamp: { stringValue: log.timestamp },
          messageId: { stringValue: log.messageId || '' },
          bodyHtml: { stringValue: log.bodyHtml || '' },
        },
      }),
    });
  } catch {
    // Non-fatal
  }
}

// ----------------------------------------------------------------------------
// Main Serverless Handler
// ----------------------------------------------------------------------------
export default async function handler(req: any, res: any) {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method === 'GET') {
    return res.status(200).json({
      status: 'healthy',
      runtime: 'Vercel Serverless Function (Node.js)',
      system: 'MOS MOS Safaris Dual Email Dispatch Engine',
      smtpPrimary: SMTP_HOST,
      sender: SMTP_USER,
      timestamp: new Date().toISOString(),
    });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ success: false, error: 'Method Not Allowed. Use POST.' });
  }

  let body = req.body || {};
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = {}; }
  }

  // Honeypot anti-spam check
  if (body.website_url_hp || body.honeypot) {
    return res.status(200).json({
      success: true,
      reference: `MMS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      message: 'Inquiry received successfully.',
    });
  }

  const type = (body.type || '').toLowerCase();
  const payload = body.data || body;

  const email = (payload.email || payload.customerEmail || '').trim();
  const fullName = (payload.fullName || payload.name || payload.customerName || '').trim();

  if (!email || !email.includes('@') || !fullName) {
    return res.status(400).json({
      success: false,
      error: 'Valid full name and email address are required.',
    });
  }

  const isBooking =
    type === 'booking' || type === 'consultation' || type === 'safari_booking' ||
    Boolean(payload.safariPackage || payload.service || payload.destination || payload.travelDates || payload.guestsCount);

  const reference = payload.reference || `MMS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const submissionData: SubmissionPayload = {
    fullName,
    email,
    phone: (payload.phone || payload.customerPhone || payload.phoneWhatsApp || '').trim(),
    country: payload.country || payload.departureCountry,
    destination: payload.destination || payload.destinationCountry || payload.destinationCity,
    safariPackage: payload.safariPackage || payload.service || payload.category || payload.tripType || payload.travelStyle || payload.packageTitle || 'Tailored Safari Expedition',
    travelDates: payload.travelDates || payload.preferredDate || payload.departureDate || 'Flexible',
    guestsCount: payload.guestsCount || payload.travelers || payload.travelersCount || '2 Travelers',
    notes: payload.notes || payload.message || payload.additionalDetails || payload.specialRequests || '',
    subject: payload.subject || payload.safariPackage || 'Safari Inquiry',
    message: payload.message || payload.notes || '',
    sourcePage: payload.sourcePage || (isBooking ? 'Safari Planning Form' : 'Contact Page'),
    reference,
    createdAt: payload.createdAt || new Date().toISOString(),
  };

  try {
    const branding = await getDynamicBranding();
    const adminEmail = branding.notificationEmail || branding.primaryEmail || SMTP_USER;
    const clientEmail = submissionData.email;

    const ownerEmailContent = generateOwnerEmail(submissionData, branding, isBooking);
    const clientEmailContent = generateClientEmail(submissionData, branding, isBooking);

    const transporter = createTransporter();

    // 1. Admin Email: Sent to owner, replyTo set to client so owner can reply directly
    const ownerMailOptions = {
      from: `"${SENDER_NAME}" <${SMTP_USER}>`,
      to: adminEmail,
      replyTo: clientEmail,
      subject: ownerEmailContent.subject,
      text: ownerEmailContent.bodyText,
      html: ownerEmailContent.bodyHtml,
    };

    // 2. Client Email: Sent to client, replyTo set to owner desk
    const clientMailOptions = {
      from: `"${SENDER_NAME}" <${SMTP_USER}>`,
      to: clientEmail,
      replyTo: adminEmail,
      subject: clientEmailContent.subject,
      text: clientEmailContent.bodyText,
      html: clientEmailContent.bodyHtml,
    };

    console.log(`[Dual Email Dispatch] Sending emails for ref ${reference} -> Owner: ${adminEmail}, Client: ${clientEmail}`);

    const [adminResult, clientResult] = await Promise.all([
      transporter.sendMail(ownerMailOptions),
      transporter.sendMail(clientMailOptions),
    ]);

    console.log(`[Dual Email Dispatch] Both delivered! Owner MsgID: ${adminResult.messageId}, Client MsgID: ${clientResult.messageId}`);

    // Audit Logs in Firestore
    const now = new Date().toISOString();
    const adminLogId = `log_adm_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const clientLogId = `log_cli_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

    Promise.allSettled([
      recordAuditLog({
        id: adminLogId,
        toEmail: adminEmail,
        recipientName: 'MOS MOS Operations Desk',
        subject: ownerEmailContent.subject,
        type: 'owner_notification',
        status: 'delivered',
        contentSummary: `New ${isBooking ? 'booking' : 'inquiry'} from ${fullName} [${reference}]`,
        timestamp: now,
        messageId: adminResult.messageId,
        bodyHtml: ownerEmailContent.bodyHtml,
      }),
      recordAuditLog({
        id: clientLogId,
        toEmail: clientEmail,
        recipientName: fullName,
        subject: clientEmailContent.subject,
        type: 'client_confirmation',
        status: 'delivered',
        contentSummary: `Confirmation with 24-hr working day commitment sent to ${fullName} [${reference}]`,
        timestamp: now,
        messageId: clientResult.messageId,
        bodyHtml: clientEmailContent.bodyHtml,
      }),
    ]).catch(() => {});

    return res.status(200).json({
      success: true,
      reference,
      message: 'Your safari request has been received successfully. A confirmation has been sent to your email.',
      ownerRecipient: adminEmail,
      clientRecipient: clientEmail,
      ownerMessageId: adminResult.messageId,
      clientMessageId: clientResult.messageId,
      timestamp: now,
    });
  } catch (err: any) {
    console.error('[Dual Email Dispatch Error]:', err);
    return res.status(500).json({
      success: false,
      error: 'We were unable to complete automated email dispatch at this time.',
      details: err?.message,
    });
  }
}
