import { sendSafariBookingEmails, sendInquiryEmails } from './emailService';
import { SafariBookingSubmission, SafariInquirySubmission } from './emailTemplates';

export default async function handler(req: any, res: any) {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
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
      system: 'MOS MOS Safaris Dual Email System',
      timestamp: new Date().toISOString(),
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method Not Allowed. Use POST.' });
  }

  let body = req.body || {};
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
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
      type === 'booking' ||
      type === 'consultation' ||
      type === 'safari_booking' ||
      Boolean(payload.safariPackage || payload.service || payload.destination || payload.travelDates || payload.guestsCount);

    if (isBooking) {
      const bookingData: SafariBookingSubmission = {
        fullName,
        email,
        phone: (payload.phone || payload.customerPhone || '').trim(),
        country: payload.country || payload.departureCountry,
        destination: payload.destination || payload.destinationCountry,
        safariPackage: payload.safariPackage || payload.service || payload.category || payload.packageTitle || 'Tailored Safari Expedition',
        travelDates: payload.travelDates || payload.preferredDate || payload.departureDate || 'Flexible',
        guestsCount: payload.guestsCount || payload.travelers || payload.travelersCount || '2 Travelers',
        notes: payload.notes || payload.message || payload.specialRequests || '',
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
        subject: payload.subject || 'Safari Inquiry & Expedition Advice',
        message: payload.message || payload.notes || '',
        sourcePage: payload.sourcePage || 'Contact Page',
        reference: payload.reference,
        createdAt: payload.createdAt || new Date().toISOString(),
      };

      const result = await sendInquiryEmails(inquiryData);
      return res.status(200).json(result);
    }
  } catch (err: any) {
    console.error('[Vercel API /api/submit-form Error]:', err);
    return res.status(500).json({
      success: false,
      error: 'We were unable to submit your request at this time. Please try again.',
      details: err?.message || 'Serverless execution error',
    });
  }
}
