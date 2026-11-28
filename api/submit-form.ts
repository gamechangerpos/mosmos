// Vercel Serverless API Route: POST /api/submit-form
// Dual Email Dispatch System for MOS MOS Safaris
// Primary: inquiries@mosmossafaris.com (Spacemail SMTP)
// Dedicated Sender: inquiries@mosmossafaris.com (Spacemail SMTP)
// Architecture: Ported from Sinit Immigration dual-dispatch pattern

import { sendSafariBookingEmails, sendInquiryEmails } from '../server/emailService';
import type { SafariBookingSubmission, SafariInquirySubmission } from '../server/emailTemplates';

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
      system: 'MOS MOS Safaris Dual Email Dispatch',
      smtpPrimary: 'mail.spacemail.com',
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

  // Anti-spam Honeypot Check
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

  try {
    const isBooking =
      type === 'booking' || type === 'consultation' || type === 'safari_booking' ||
      Boolean(payload.safariPackage || payload.service || payload.destination || payload.travelDates || payload.guestsCount);

    if (isBooking) {
      const bookingData: SafariBookingSubmission = {
        fullName,
        email,
        phone: (payload.phone || payload.customerPhone || payload.phoneWhatsApp || '').trim(),
        country: payload.country || payload.departureCountry,
        destination: payload.destination || payload.destinationCountry || payload.destinationCity,
        safariPackage: payload.safariPackage || payload.service || payload.category || payload.tripType || payload.travelStyle || payload.packageTitle || 'Tailored Safari Expedition',
        travelDates: payload.travelDates || payload.preferredDate || payload.departureDate || 'Flexible',
        guestsCount: payload.guestsCount || payload.travelers || payload.travelersCount || '2 Travelers',
        notes: payload.notes || payload.message || payload.additionalDetails || payload.specialRequests || '',
        sourcePage: payload.sourcePage || 'Safari Planning Form',
        reference: payload.reference,
        createdAt: payload.createdAt || new Date().toISOString(),
      };

      const result = await sendSafariBookingEmails(bookingData);
      return res.status(200).json(result);
    } else {
      const inquiryData: SafariInquirySubmission = {
        fullName,
        email,
        phone: (payload.phone || payload.customerPhone || '').trim(),
        country: payload.country,
        subject: payload.subject || payload.safariPackage || 'Safari Inquiry',
        message: payload.message || payload.notes || '',
        sourcePage: payload.sourcePage || 'Contact Page',
        reference: payload.reference,
        createdAt: payload.createdAt || new Date().toISOString(),
      };

      const result = await sendInquiryEmails(inquiryData);
      return res.status(200).json(result);
    }
  } catch (err: any) {
    console.error('[api/submit-form] Unexpected error:', err);
    return res.status(500).json({
      success: false,
      error: 'We were unable to submit your request at this time. Please try again.',
      details: err?.message,
    });
  }
}
