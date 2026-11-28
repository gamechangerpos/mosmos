/**
 * Luxury East African Safari Email Templates
 * Designed for MOS MOS Safaris
 * Primary Dispatch: inquiries@mosmossafaris.com
 */

export interface SafariBookingSubmission {
  fullName: string;
  email: string;
  phone: string;
  country?: string;
  destination?: string;
  safariPackage?: string;
  travelDates?: string;
  guestsCount?: string;
  notes?: string;
  sourcePage?: string;
  reference?: string;
  createdAt?: string;
}

export interface SafariInquirySubmission {
  fullName: string;
  email: string;
  phone: string;
  country?: string;
  subject: string;
  message: string;
  sourcePage?: string;
  reference?: string;
  createdAt?: string;
}

export interface SiteBranding {
  brandName?: string;
  leadDirector?: string;
  primaryPhoneUganda?: string;
  secondaryPhoneUganda?: string;
  whatsappNumber?: string;
  primaryEmail?: string;
  notificationEmail?: string;
  secondaryAdminEmail?: string;
  physicalAddress?: string;
  workingHours?: string;
}

function escapeHtml(str: string): string {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * 1. Admin Alert Email for Safari Bookings & Expedition Consultations
 */
export function generateAdminSafariBookingEmail(
  data: SafariBookingSubmission,
  branding: SiteBranding
): { subject: string; bodyHtml: string; bodyText: string } {
  const brand = branding.brandName || 'MOS MOS Safaris';
  const submissionTime = data.createdAt || new Date().toISOString();
  const formattedDate =
    new Date(submissionTime).toLocaleString('en-US', {
      timeZone: 'Africa/Kampala',
      dateStyle: 'full',
      timeStyle: 'medium',
    }) + ' (EAT)';
  
  const reference = data.reference || `MMS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const destination = data.destination || 'East Africa (Uganda / Rwanda / Kenya / Tanzania)';
  const safariPackage = data.safariPackage || 'Tailored Safari Expedition';
  const travelDates = data.travelDates || 'Flexible';
  const guestsCount = data.guestsCount || '2 Travelers';

  const subject = `[NEW SAFARI BOOKING] ${data.fullName} - ${safariPackage} [${reference}]`;

  const bodyHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(subject)}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F7F4ED; color: #20221F; margin: 0; padding: 24px; }
    .container { max-width: 650px; margin: 0 auto; background: #FFFFFF; border-radius: 8px; border: 1px solid #D9D0C2; overflow: hidden; box-shadow: 0 4px 16px rgba(32, 34, 31, 0.08); }
    .header { background: #162E26; color: #F7F4ED; padding: 28px; border-bottom: 4px solid #B69A68; }
    .header h1 { margin: 0 0 6px 0; font-family: Georgia, serif; font-size: 22px; font-weight: 700; color: #F7F4ED; letter-spacing: 0.05em; text-transform: uppercase; }
    .header p { margin: 0; font-size: 13px; color: #B69A68; letter-spacing: 0.1em; text-transform: uppercase; font-weight: 600; }
    .badge { display: inline-block; padding: 5px 14px; background: #FEF3C7; color: #92400E; font-size: 12px; font-weight: 700; border-radius: 9999px; margin-bottom: 16px; text-transform: uppercase; letter-spacing: 0.05em; }
    .content { padding: 28px; }
    .lead-box { background: #FAF9F6; border: 1px solid #E6E1D8; border-radius: 6px; padding: 18px; margin-bottom: 24px; }
    .lead-box h3 { margin: 0 0 14px 0; font-size: 14px; color: #162E26; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #E6E1D8; padding-bottom: 8px; font-weight: 700; }
    .field-table { width: 100%; border-collapse: collapse; }
    .field-table td { padding: 8px 10px; font-size: 13px; vertical-align: top; border-bottom: 1px solid #F1EFEA; }
    .field-table td.label { width: 35%; font-weight: 600; color: #78634B; background: #F7F4ED; text-transform: uppercase; font-size: 11px; letter-spacing: 0.04em; }
    .field-table td.value { width: 65%; font-weight: 500; color: #20221F; }
    .notes-box { background: #FFFBEB; border-left: 4px solid #B69A68; padding: 14px; border-radius: 4px; margin-top: 10px; font-size: 13px; color: #78350F; white-space: pre-wrap; line-height: 1.6; }
    .actions { margin-top: 24px; padding: 20px; background: #FAF9F6; border-radius: 6px; text-align: center; border: 1px solid #E6E1D8; }
    .btn { display: inline-block; padding: 10px 20px; background: #162E26; color: #FFFFFF !important; text-decoration: none; border-radius: 4px; font-size: 13px; font-weight: 600; margin: 4px; }
    .footer { background: #162E26; color: #A3B8B0; padding: 18px 28px; font-size: 11px; text-align: center; line-height: 1.6; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${escapeHtml(brand)}</h1>
      <p>Operations &amp; Expedition Booking Notification</p>
    </div>
    <div class="content">
      <div class="badge">&#127757; New Safari Expedition Booking</div>
      <h2 style="margin: 0 0 8px 0; font-size: 18px; color: #162E26;">Safari Booking &amp; Itinerary Request</h2>
      <p style="font-size: 13px; color: #78634B; margin: 0 0 20px 0;">A guest has submitted an expedition inquiry through the website. Reference: <strong>${escapeHtml(reference)}</strong></p>

      <div class="lead-box">
        <h3>Client Profile &amp; Contact</h3>
        <table class="field-table">
          <tr>
            <td class="label">Full Name:</td>
            <td class="value"><strong>${escapeHtml(data.fullName)}</strong></td>
          </tr>
          <tr>
            <td class="label">Email Address:</td>
            <td class="value"><a href="mailto:${escapeHtml(data.email)}" style="color: #162E26; font-weight: 600;">${escapeHtml(data.email)}</a></td>
          </tr>
          <tr>
            <td class="label">Phone / WhatsApp:</td>
            <td class="value"><a href="tel:${escapeHtml(data.phone)}" style="color: #162E26; font-weight: 600;">${escapeHtml(data.phone)}</a></td>
          </tr>
          <tr>
            <td class="label">Departure Country:</td>
            <td class="value">${escapeHtml(data.country || 'Not provided')}</td>
          </tr>
          <tr>
            <td class="label">Source Page:</td>
            <td class="value">${escapeHtml(data.sourcePage || 'Safari Booking Form')}</td>
          </tr>
          <tr>
            <td class="label">Timestamp:</td>
            <td class="value">${escapeHtml(formattedDate)}</td>
          </tr>
        </table>
      </div>

      <div class="lead-box">
        <h3>Expedition Specifications</h3>
        <table class="field-table">
          <tr>
            <td class="label">Reference:</td>
            <td class="value"><strong style="color: #B69A68; font-family: monospace;">${escapeHtml(reference)}</strong></td>
          </tr>
          <tr>
            <td class="label">Safari Package:</td>
            <td class="value"><strong style="color: #B69A68;">${escapeHtml(safariPackage)}</strong></td>
          </tr>
          <tr>
            <td class="label">Primary Destination:</td>
            <td class="value"><strong>${escapeHtml(destination)}</strong></td>
          </tr>
          <tr>
            <td class="label">Requested Travel Dates:</td>
            <td class="value">${escapeHtml(travelDates)}</td>
          </tr>
          <tr>
            <td class="label">Party / Group Size:</td>
            <td class="value">${escapeHtml(guestsCount)}</td>
          </tr>
        </table>

        ${data.notes ? `
          <div style="margin-top: 14px;">
            <div style="font-size: 11px; font-weight: 700; color: #78634B; text-transform: uppercase;">Guest Notes &amp; Special Requirements:</div>
            <div class="notes-box">${escapeHtml(data.notes)}</div>
          </div>
        ` : ''}
      </div>

      <div class="actions">
        <p style="margin: 0 0 12px 0; font-size: 13px; font-weight: 600; color: #162E26;">Operational Quick Actions:</p>
        <a href="mailto:${escapeHtml(data.email)}?subject=Your%20Safari%20Expedition%20Proposal%20%5B${encodeURIComponent(reference)}%5D" class="btn">&#9993; Reply to Guest Email</a>
        <a href="tel:${escapeHtml(data.phone)}" class="btn" style="background: #10B981;">&#128222; Call Guest</a>
        <a href="https://wa.me/${escapeHtml(data.phone.replace(/[^0-9]/g, ''))}" class="btn" style="background: #25D366;" target="_blank">&#128172; WhatsApp Message</a>
      </div>
    </div>
    <div class="footer">
      <p style="margin: 0 0 4px 0;">This is an automated operational dispatch from the MOS MOS Safaris Intake Engine.</p>
      <p style="margin: 0;">Recipient dynamically routed based on Admin Dashboard site settings.</p>
    </div>
  </div>
</body>
</html>
`;

  const bodyText = `
NEW SAFARI EXPEDITION BOOKING RECEIVED
==================================================
Website: ${brand}
Reference: ${reference}
Received: ${formattedDate}

GUEST PROFILE:
- Full Name: ${data.fullName}
- Email: ${data.email}
- Phone: ${data.phone}
- Country of Origin: ${data.country || 'Not provided'}
- Source: ${data.sourcePage || 'Website'}

EXPEDITION DETAILS:
- Safari Package: ${safariPackage}
- Destination: ${destination}
- Travel Dates: ${travelDates}
- Group Size: ${guestsCount}

${data.notes ? `GUEST NOTES:\n${data.notes}\n` : ''}
==================================================
Click Reply to respond directly to ${data.fullName} at ${data.email} or call ${data.phone}.
`;

  return { subject, bodyHtml, bodyText };
}

/**
 * 2. User Confirmation Email for Safari Bookings & Expedition Consultations
 */
export function generateUserSafariBookingConfirmationEmail(
  data: SafariBookingSubmission,
  branding: SiteBranding
): { subject: string; bodyHtml: string; bodyText: string } {
  const brand = branding.brandName || 'MOS MOS Safaris';
  const phoneUganda = branding.primaryPhoneUganda || '+256 782 844 193';
  const whatsapp = branding.whatsappNumber || '+256 782 844 193';
  const address = branding.physicalAddress || 'Kampala & Entebbe, Uganda · Nairobi, Kenya';
  const contactEmail = branding.notificationEmail || branding.primaryEmail || 'inquiries@mosmossafaris.com';
  const reference = data.reference || `MMS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

  const safariPackage = data.safariPackage || 'Tailored Safari Expedition';
  const destination = data.destination || 'East Africa';
  const travelDates = data.travelDates || 'Flexible';
  const guestsCount = data.guestsCount || '2 Travelers';

  const subject = `[Confirmation] Your Safari Expedition Request - ${brand} [${reference}]`;

  const bodyHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(subject)}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F7F4ED; color: #20221F; margin: 0; padding: 24px; }
    .card { max-width: 620px; margin: 0 auto; background: #FFFFFF; border-radius: 8px; border: 1px solid #D9D0C2; overflow: hidden; box-shadow: 0 4px 16px rgba(32, 34, 31, 0.08); }
    .header { background: #162E26; color: #F7F4ED; padding: 32px 28px; text-align: left; border-bottom: 4px solid #B69A68; }
    .header h1 { margin: 0; font-family: Georgia, serif; font-size: 22px; font-weight: normal; color: #F7F4ED; letter-spacing: 0.1em; text-transform: uppercase; }
    .header p { margin: 6px 0 0 0; font-size: 11px; color: #B69A68; letter-spacing: 0.2em; text-transform: uppercase; font-weight: 700; }
    .content { padding: 32px 28px; line-height: 1.6; }
    .badge { display: inline-block; padding: 5px 14px; background: #FEF3C7; color: #92400E; font-size: 12px; font-weight: 700; border-radius: 9999px; margin-bottom: 18px; text-transform: uppercase; }
    .notice-box { background: #FEF3C7; border: 1px solid #FDE68A; border-left: 4px solid #B69A68; border-radius: 6px; padding: 14px 16px; margin: 18px 0; }
    .notice-highlight { font-size: 14px; font-weight: 700; color: #78350F; margin: 0 0 4px 0; }
    .notice-text { font-size: 13px; color: #92400E; margin: 0; line-height: 1.5; }
    .info-box { background: #FAF9F6; border-radius: 6px; padding: 18px; margin: 20px 0; border: 1px solid #E6E1D8; border-left: 4px solid #162E26; }
    .info-row { display: flex; margin-bottom: 10px; font-size: 13px; }
    .info-label { font-weight: 600; width: 140px; color: #78634B; flex-shrink: 0; text-transform: uppercase; font-size: 11px; }
    .info-value { font-weight: 500; color: #20221F; }
    .checklist { background: #F7F4ED; border: 1px dashed #D9D0C2; border-radius: 6px; padding: 18px; margin: 20px 0; }
    .checklist h4 { margin: 0 0 10px 0; font-size: 12px; color: #162E26; text-transform: uppercase; letter-spacing: 0.5px; }
    .checklist ul { margin: 0; padding-left: 18px; font-size: 13px; color: #524738; line-height: 1.6; }
    .contact-box { background: #FAF9F6; border-radius: 6px; padding: 16px; margin: 20px 0; font-size: 12px; color: #40382E; border: 1px solid #E6E1D8; }
    .footer { background: #162E26; color: #A3B8B0; padding: 20px 28px; font-size: 11px; text-align: center; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <h1>${escapeHtml(brand)}</h1>
      <p>Luxury African Safaris &amp; Bespoke Expeditions</p>
    </div>
    <div class="content">
      <div class="badge">&#10003; Expedition Request Received</div>
      <h2 style="margin-top: 0; font-size: 18px; color: #162E26; font-family: Georgia, serif;">Jambo ${escapeHtml(data.fullName)},</h2>
      <p style="font-size: 14px; line-height: 1.6; color: #334155;">
        Thank you for choosing <strong>${escapeHtml(brand)}</strong> for your African wilderness journey.
        Your expedition request has been successfully registered under Reference <strong>${escapeHtml(reference)}</strong>.
      </p>

      <!-- Response Time Commitment -->
      <div class="notice-box">
        <div class="notice-highlight">&#9200; Response Commitment: Within 24 Hours</div>
        <div class="notice-text">
          Our senior expedition designers are reviewing your itinerary preferences. You will receive a bespoke travel proposal, lodge recommendations, and safari logistics within <strong>24 hours</strong>.
        </div>
      </div>

      <div class="info-box">
        <div style="font-weight: 700; font-size: 12px; color: #162E26; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 0.5px;">Your Expedition Overview:</div>
        <div class="info-row"><span class="info-label">Reference:</span> <span class="info-value"><strong style="color: #B69A68; font-family: monospace;">${escapeHtml(reference)}</strong></span></div>
        <div class="info-row"><span class="info-label">Safari Experience:</span> <span class="info-value"><strong style="color: #B69A68;">${escapeHtml(safariPackage)}</strong></span></div>
        <div class="info-row"><span class="info-label">Destination:</span> <span class="info-value">${escapeHtml(destination)}</span></div>
        <div class="info-row"><span class="info-label">Travel Window:</span> <span class="info-value"><strong>${escapeHtml(travelDates)}</strong></span></div>
        <div class="info-row"><span class="info-label">Travelers:</span> <span class="info-value">${escapeHtml(guestsCount)}</span></div>
        <div class="info-row"><span class="info-label">Contact Phone:</span> <span class="info-value">${escapeHtml(data.phone)}</span></div>
        ${data.notes ? `<div class="info-row"><span class="info-label">Your Notes:</span> <span class="info-value">${escapeHtml(data.notes)}</span></div>` : ''}
      </div>

      <div class="checklist">
        <h4>Recommended Preparation for East Africa:</h4>
        <ul>
          <li><strong>Passport Validity:</strong> Ensure your passport has at least 6 months validity from departure date and 2 blank pages.</li>
          <li><strong>Visa Requirements:</strong> East Africa Tourist Visa (covering Uganda, Rwanda, Kenya) or individual national e-visas.</li>
          <li><strong>Health &amp; Vaccinations:</strong> Yellow Fever Vaccination certificate is mandatory; consult your doctor on malaria prophylaxis.</li>
          <li><strong>Safari Apparel:</strong> Neutral tones (khaki, beige, olive), wide-brim hat, lightweight layers, and binoculars.</li>
        </ul>
      </div>

      <div class="contact-box">
        <strong>Direct Concierge Assistance:</strong><br/>
        For immediate adjustments or flight itinerary updates, reply directly to this email or contact our operational desk:<br/>
        <strong>Email:</strong> <a href="mailto:${escapeHtml(contactEmail)}" style="color: #B69A68; font-weight: 600;">${escapeHtml(contactEmail)}</a><br/>
        <strong>Direct Phone / WhatsApp:</strong> <strong>${escapeHtml(phoneUganda)}</strong> / <strong>${escapeHtml(whatsapp)}</strong><br/>
        <strong>Expedition Desks:</strong> ${escapeHtml(address)}
      </div>

      <p style="font-size: 13px; color: #78634B; line-height: 1.5; margin-top: 20px;">
        We look forward to curating an unforgettable African wildlife adventure for you.
      </p>
    </div>
    <div class="footer">
      <p style="margin: 0 0 4px 0;"><strong>${escapeHtml(brand)}</strong></p>
      <p style="margin: 0;">Official Wildlife Authority Partner &middot; Uganda &middot; Kenya &middot; Tanzania &middot; Rwanda</p>
      <p style="margin: 4px 0 0 0;">&copy; ${new Date().getFullYear()} ${escapeHtml(brand)}. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
`;

  const bodyText = `
EXPEDITION REQUEST CONFIRMATION
==================================================
Dear ${data.fullName},

Thank you for choosing ${brand}.
Your safari expedition request has been received under Reference: ${reference}.

RESPONSE COMMITMENT:
We will get back to you within 24 hours with a personalized itinerary proposal and safari consultation details.

EXPEDITION SUMMARY:
- Reference: ${reference}
- Safari Package: ${safariPackage}
- Destination: ${destination}
- Travel Window: ${travelDates}
- Party Size: ${guestsCount}
- Phone: ${data.phone}
${data.notes ? `- Notes: ${data.notes}\n` : ''}
EAST AFRICA TRAVEL PREPARATION CHECKLIST:
1. Valid Passport (minimum 6 months validity)
2. East Africa Tourist Visa / National e-Visa
3. Yellow Fever Vaccination Certificate (mandatory)
4. Comprehensive Travel & Evacuation Insurance
5. Neutral safari wardrobe and binoculars

CONCIERGE DESK:
- Email: ${contactEmail}
- Phone / WhatsApp: ${phoneUganda}
- Desks: ${address}

Warm regards,
The Expedition Team
${brand}
`;

  return { subject, bodyHtml, bodyText };
}

/**
 * 3. Admin Alert Email for General Inquiries
 */
export function generateAdminInquiryEmail(
  data: SafariInquirySubmission,
  branding: SiteBranding
): { subject: string; bodyHtml: string; bodyText: string } {
  const brand = branding.brandName || 'MOS MOS Safaris';
  const submissionTime = data.createdAt || new Date().toISOString();
  const formattedDate =
    new Date(submissionTime).toLocaleString('en-US', {
      timeZone: 'Africa/Kampala',
      dateStyle: 'full',
      timeStyle: 'medium',
    }) + ' (EAT)';

  const reference = data.reference || `INQ-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const subject = `[NEW INQUIRY] ${data.fullName} - ${data.subject} [${reference}]`;

  const bodyHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(subject)}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F7F4ED; color: #20221F; margin: 0; padding: 24px; }
    .container { max-width: 650px; margin: 0 auto; background: #FFFFFF; border-radius: 8px; border: 1px solid #D9D0C2; overflow: hidden; box-shadow: 0 4px 16px rgba(32, 34, 31, 0.08); }
    .header { background: #162E26; color: #F7F4ED; padding: 28px; border-bottom: 4px solid #B69A68; }
    .header h1 { margin: 0 0 6px 0; font-family: Georgia, serif; font-size: 22px; font-weight: 700; color: #F7F4ED; text-transform: uppercase; }
    .header p { margin: 0; font-size: 13px; color: #B69A68; text-transform: uppercase; font-weight: 600; letter-spacing: 0.1em; }
    .badge { display: inline-block; padding: 5px 14px; background: #E0E7FF; color: #3730A3; font-size: 12px; font-weight: 700; border-radius: 9999px; margin-bottom: 16px; text-transform: uppercase; }
    .content { padding: 28px; }
    .lead-box { background: #FAF9F6; border: 1px solid #E6E1D8; border-radius: 6px; padding: 18px; margin-bottom: 24px; }
    .lead-box h3 { margin: 0 0 14px 0; font-size: 14px; color: #162E26; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #E6E1D8; padding-bottom: 8px; font-weight: 700; }
    .field-table { width: 100%; border-collapse: collapse; }
    .field-table td { padding: 8px 10px; font-size: 13px; vertical-align: top; border-bottom: 1px solid #F1EFEA; }
    .field-table td.label { width: 35%; font-weight: 600; color: #78634B; background: #F7F4ED; text-transform: uppercase; font-size: 11px; }
    .field-table td.value { width: 65%; font-weight: 500; color: #20221F; }
    .message-box { background: #FAF9F6; border: 1px solid #D9D0C2; border-left: 4px solid #162E26; padding: 16px; border-radius: 4px; margin-top: 10px; font-size: 13px; line-height: 1.6; color: #20221F; white-space: pre-wrap; }
    .actions { margin-top: 24px; padding: 20px; background: #FAF9F6; border-radius: 6px; text-align: center; border: 1px solid #E6E1D8; }
    .btn { display: inline-block; padding: 10px 20px; background: #162E26; color: #FFFFFF !important; text-decoration: none; border-radius: 4px; font-size: 13px; font-weight: 600; margin: 4px; }
    .footer { background: #162E26; color: #A3B8B0; padding: 18px 28px; font-size: 11px; text-align: center; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${escapeHtml(brand)}</h1>
      <p>Operations &bull; General Guest Inquiry</p>
    </div>
    <div class="content">
      <div class="badge">&#128172; New Guest Inquiry</div>
      <h2 style="margin: 0 0 8px 0; font-size: 18px; color: #162E26;">New Guest Inquiry Received</h2>
      <p style="font-size: 13px; color: #78634B; margin: 0 0 20px 0;">A visitor has submitted a question through the contact form. Reference: <strong>${escapeHtml(reference)}</strong></p>

      <div class="lead-box">
        <h3>Contact Profile</h3>
        <table class="field-table">
          <tr>
            <td class="label">Full Name:</td>
            <td class="value"><strong>${escapeHtml(data.fullName)}</strong></td>
          </tr>
          <tr>
            <td class="label">Email Address:</td>
            <td class="value"><a href="mailto:${escapeHtml(data.email)}" style="color: #162E26; font-weight: 600;">${escapeHtml(data.email)}</a></td>
          </tr>
          <tr>
            <td class="label">Phone / WhatsApp:</td>
            <td class="value"><a href="tel:${escapeHtml(data.phone)}" style="color: #162E26; font-weight: 600;">${escapeHtml(data.phone)}</a></td>
          </tr>
          <tr>
            <td class="label">Origin Country:</td>
            <td class="value">${escapeHtml(data.country || 'Not specified')}</td>
          </tr>
          <tr>
            <td class="label">Source Page:</td>
            <td class="value">${escapeHtml(data.sourcePage || 'Contact Page')}</td>
          </tr>
          <tr>
            <td class="label">Timestamp:</td>
            <td class="value">${escapeHtml(formattedDate)}</td>
          </tr>
        </table>
      </div>

      <div class="lead-box">
        <h3>Inquiry Message</h3>
        <table class="field-table">
          <tr>
            <td class="label">Subject:</td>
            <td class="value"><strong style="color: #B69A68;">${escapeHtml(data.subject)}</strong></td>
          </tr>
        </table>
        <div style="margin-top: 14px;">
          <div style="font-size: 11px; font-weight: 700; color: #78634B; text-transform: uppercase;">Message Content:</div>
          <div class="message-box">${escapeHtml(data.message)}</div>
        </div>
      </div>

      <div class="actions">
        <p style="margin: 0 0 12px 0; font-size: 13px; font-weight: 600; color: #162E26;">Operational Direct Quick Actions:</p>
        <a href="mailto:${escapeHtml(data.email)}?subject=Re:%20${encodeURIComponent(data.subject)}" class="btn">&#9993; Reply to User Email</a>
        <a href="tel:${escapeHtml(data.phone)}" class="btn" style="background: #10B981;">&#128222; Call Guest</a>
      </div>
    </div>
    <div class="footer">
      <p style="margin: 0 0 4px 0;">This is an automated operational notification dispatched by the MOS MOS Safaris Intake Engine.</p>
    </div>
  </div>
</body>
</html>
`;

  const bodyText = `
NEW INQUIRY RECEIVED
==================================================
Website: ${brand}
Reference: ${reference}
Received: ${formattedDate}

CONTACT INFORMATION:
- Full Name: ${data.fullName}
- Email: ${data.email}
- Phone: ${data.phone}
- Source: ${data.sourcePage || 'Contact Page'}

INQUIRY DETAILS:
- Subject: ${data.subject}

MESSAGE:
${data.message}
==================================================
Reply directly to the client at: ${data.email} or call ${data.phone}.
`;

  return { subject, bodyHtml, bodyText };
}

/**
 * 4. User Confirmation Email for General Inquiries
 */
export function generateUserInquiryConfirmationEmail(
  data: SafariInquirySubmission,
  branding: SiteBranding
): { subject: string; bodyHtml: string; bodyText: string } {
  const brand = branding.brandName || 'MOS MOS Safaris';
  const phoneUganda = branding.primaryPhoneUganda || '+256 782 844 193';
  const address = branding.physicalAddress || 'Kampala & Entebbe, Uganda · Nairobi, Kenya';
  const contactEmail = branding.notificationEmail || branding.primaryEmail || 'inquiries@mosmossafaris.com';
  const reference = data.reference || `INQ-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

  const subject = `[Confirmation] We Have Received Your Message - ${brand} [${reference}]`;

  const bodyHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(subject)}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F7F4ED; color: #20221F; margin: 0; padding: 24px; }
    .card { max-width: 620px; margin: 0 auto; background: #FFFFFF; border-radius: 8px; border: 1px solid #D9D0C2; overflow: hidden; box-shadow: 0 4px 16px rgba(32, 34, 31, 0.08); }
    .header { background: #162E26; color: #F7F4ED; padding: 28px; text-align: left; border-bottom: 4px solid #B69A68; }
    .header h1 { margin: 0; font-size: 20px; font-weight: 700; color: #F7F4ED; font-family: Georgia, serif; text-transform: uppercase; }
    .header p { margin: 6px 0 0 0; font-size: 11px; color: #B69A68; letter-spacing: 0.2em; text-transform: uppercase; font-weight: 700; }
    .content { padding: 28px; }
    .badge { display: inline-block; padding: 5px 14px; background: #ECFDF5; color: #065F46; font-size: 12px; font-weight: 700; border-radius: 9999px; margin-bottom: 18px; }
    .notice-box { background: #FEF3C7; border: 1px solid #FDE68A; border-left: 4px solid #B69A68; border-radius: 6px; padding: 14px 16px; margin: 18px 0; }
    .notice-highlight { font-size: 14px; font-weight: 700; color: #78350F; margin: 0 0 4px 0; }
    .notice-text { font-size: 13px; color: #92400E; margin: 0; line-height: 1.5; }
    .info-box { background: #FAF9F6; border-radius: 6px; padding: 18px; margin: 20px 0; border: 1px solid #E6E1D8; border-left: 4px solid #162E26; }
    .info-row { display: flex; margin-bottom: 10px; font-size: 13px; }
    .info-label { font-weight: 600; width: 120px; color: #78634B; flex-shrink: 0; text-transform: uppercase; font-size: 11px; }
    .info-value { font-weight: 500; color: #20221F; }
    .message-box { background: #F7F4ED; border-radius: 4px; padding: 14px; margin-top: 10px; font-size: 13px; line-height: 1.6; color: #20221F; white-space: pre-wrap; }
    .footer { background: #162E26; color: #A3B8B0; padding: 20px 28px; font-size: 11px; text-align: center; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <h1>${escapeHtml(brand)}</h1>
      <p>Guest Communications &bull; Inquiry Confirmation</p>
    </div>
    <div class="content">
      <div class="badge">&#10003; Message Received</div>
      <h2 style="margin-top: 0; font-size: 18px; color: #162E26; font-family: Georgia, serif;">Dear ${escapeHtml(data.fullName)},</h2>
      <p style="font-size: 14px; line-height: 1.6; color: #334155;">
        Thank you for contacting <strong>${escapeHtml(brand)}</strong>.
        We have received your submission regarding <strong>"${escapeHtml(data.subject)}"</strong>.
      </p>

      <div class="notice-box">
        <div class="notice-highlight">&#9200; Response Commitment: Within 24 Hours</div>
        <div class="notice-text">
          Our safari operations team is reviewing your inquiry and will respond directly to this email within <strong>24 hours</strong>.
        </div>
      </div>

      <div class="info-box">
        <div style="font-weight: 700; font-size: 12px; color: #162E26; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 0.5px;">Summary of Your Submission:</div>
        <div class="info-row"><span class="info-label">Reference:</span> <span class="info-value"><strong style="color: #B69A68; font-family: monospace;">${escapeHtml(reference)}</strong></span></div>
        <div class="info-row"><span class="info-label">Subject:</span> <span class="info-value"><strong style="color: #B69A68;">${escapeHtml(data.subject)}</strong></span></div>
        <div class="info-row"><span class="info-label">Your Name:</span> <span class="info-value">${escapeHtml(data.fullName)}</span></div>
        <div class="info-row"><span class="info-label">Your Email:</span> <span class="info-value">${escapeHtml(data.email)}</span></div>
        <div class="info-row"><span class="info-label">Your Phone:</span> <span class="info-value">${escapeHtml(data.phone)}</span></div>
      </div>

      <div style="font-weight: 700; font-size: 12px; color: #162E26; margin: 16px 0 6px; text-transform: uppercase; letter-spacing: 0.5px;">Your Message:</div>
      <div class="message-box">${escapeHtml(data.message)}</div>

      <p style="font-size: 12px; color: #78634B; line-height: 1.5; margin-top: 20px;">
        For urgent safari inquiries or safari date alterations, please reach our desk at
        <a href="mailto:${escapeHtml(contactEmail)}" style="color: #162E26; font-weight: 600;">${escapeHtml(contactEmail)}</a>
        or call <strong>${escapeHtml(phoneUganda)}</strong>.
      </p>
    </div>
    <div class="footer">
      <p style="margin: 0 0 4px 0;"><strong>${escapeHtml(brand)}</strong></p>
      <p style="margin: 0;">${escapeHtml(address)}</p>
    </div>
  </div>
</body>
</html>
`;

  const bodyText = `
CONFIRMATION: INQUIRY RECEIVED
==================================================
Website: ${brand}
Reference: ${reference}

Dear ${data.fullName},

Thank you for contacting ${brand}. We have received your inquiry regarding "${data.subject}".

RESPONSE COMMITMENT:
We will get back to you within 24 hours.

YOUR MESSAGE SUMMARY:
- Reference: ${reference}
- Subject: ${data.subject}
- Full Name: ${data.fullName}
- Email: ${data.email}
- Phone: ${data.phone}

Message:
${data.message}

CONTACT DESK:
- Official Email: ${contactEmail}
- Phone: ${phoneUganda}
- Desks: ${address}

Warm regards,
Client Support & Safari Operations Team
${brand}
`;

  return { subject, bodyHtml, bodyText };
}
