import { Router, Request, Response } from 'express';
import { sendSafariBookingEmails, sendInquiryEmails } from './emailService';
import { SafariBookingSubmission, SafariInquirySubmission } from './emailTemplates';

const router = Router();

// Short-term in-memory cache to prevent duplicate email dispatches (5 second window)
const recentSubmissions = new Map<string, { timestamp: number; response: any }>();

function cleanupRecentSubmissions() {
  const now = Date.now();
  for (const [key, val] of recentSubmissions.entries()) {
    if (now - val.timestamp > 10000) {
      recentSubmissions.delete(key);
    }
  }
}

/**
 * Health check endpoint: GET /api/health
 */
router.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    system: 'MOS MOS Safaris Dual Email Submission API',
    smtpHost: 'mail.spacemail.com',
    primarySender: 'inquiries@mosmossafaris.com',
    timestamp: new Date().toISOString(),
  });
});

/**
 * Main form submission endpoint: POST /api/submit-form
 * Handles both Safari Bookings / Trip Consultations and General Inquiries
 */
router.post('/submit-form', async (req: Request, res: Response) => {
  cleanupRecentSubmissions();

  try {
    const body = req.body || {};
    const type: string = (body.type || '').toLowerCase();
    const payload = body.data || body;

    console.log(`[API /api/submit-form] Received request type: "${type}" from ${payload.email || payload.customerEmail || 'unknown'}`);

    const email = (payload.email || payload.customerEmail || '').trim();
    const fullName = (payload.fullName || payload.name || payload.customerName || '').trim();

    if (!email || !email.includes('@') || !email.includes('.')) {
      return res.status(400).json({
        success: false,
        error: 'A valid email address is required so we can send your safari proposal.',
      });
    }

    if (!fullName) {
      return res.status(400).json({
        success: false,
        error: 'Full name is required.',
      });
    }

    // Deduplication signature
    const signature = `${email}_${payload.safariPackage || payload.service || payload.subject || ''}_${payload.travelDates || payload.destination || ''}`;
    const dedupKey = `${type || 'submission'}_${signature}`;

    const cached = recentSubmissions.get(dedupKey);
    if (cached && Date.now() - cached.timestamp < 5000) {
      console.log(`[API] Duplicate submission detected within 5s for ${dedupKey}. Returning cached success.`);
      return res.json(cached.response);
    }

    // Determine whether this is a booking/consultation or general inquiry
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
      recentSubmissions.set(dedupKey, { timestamp: Date.now(), response: result });
      return res.json(result);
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
      recentSubmissions.set(dedupKey, { timestamp: Date.now(), response: result });
      return res.json(result);
    }
  } catch (err: any) {
    console.error('[API /api/submit-form Error]:', err);
    return res.status(500).json({
      success: false,
      error: 'We were unable to submit your request at this time. Please try again.',
      details: err?.message || 'Server error',
    });
  }
});

// Direct aliases so router handles requests whether mounted at root or at /api
router.post('/inquire', async (req: Request, res: Response) => {
  req.url = '/submit-form';
  return (router as any).handle(req, res);
});
router.post('/api/submit-form', async (req: Request, res: Response) => {
  req.url = '/submit-form';
  return (router as any).handle(req, res);
});
router.post('/api/inquire', async (req: Request, res: Response) => {
  req.url = '/submit-form';
  return (router as any).handle(req, res);
});
router.post('/', async (req: Request, res: Response) => {
  req.url = '/submit-form';
  return (router as any).handle(req, res);
});

export default router;
