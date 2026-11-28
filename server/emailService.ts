import nodemailer from 'nodemailer';
import {
  SafariBookingSubmission,
  SafariInquirySubmission,
  SiteBranding,
  generateAdminSafariBookingEmail,
  generateAdminInquiryEmail,
  generateUserSafariBookingConfirmationEmail,
  generateUserInquiryConfirmationEmail,
} from './emailTemplates';

const FIRESTORE_PROJECT_ID = 'mosmos-61ca4';
const SETTINGS_DOC_URL = `https://firestore.googleapis.com/v1/projects/${FIRESTORE_PROJECT_ID}/databases/(default)/documents/siteSettings/general`;
const EMAIL_LOGS_COL_URL = `https://firestore.googleapis.com/v1/projects/${FIRESTORE_PROJECT_ID}/databases/(default)/documents/emailLogs`;

// Primary Custom Domain SMTP Configuration (Spacemail)
const PRIMARY_SMTP_HOST = process.env.SMTP_HOST || 'mail.spacemail.com';
const PRIMARY_SMTP_PORT = Number(process.env.SMTP_PORT) || 465;
const PRIMARY_SMTP_USER = process.env.SMTP_USER || 'inquiries@mosmossafaris.com';
const PRIMARY_SMTP_PASS = process.env.SMTP_PASS || process.env.SMTP_PASSWORD || 'Umoja2450@';

// Secondary Fallback SMTP Configuration (Gmail)
const FALLBACK_SMTP_USER = 'gamechangerpos@gmail.com';
const FALLBACK_SMTP_PASS = 'cnxjnlgfbpgiwdva';

const SENDER_NAME = 'MOS MOS Safaris';

/**
 * Dynamically fetch current site settings and notificationEmail from Firestore.
 * This guarantees that whenever the administrator updates contact emails in the Admin Page,
 * all subsequent form submissions dynamically route to the new recipient.
 */
export async function getDynamicSiteBranding(): Promise<SiteBranding> {
  const fallbackBranding: SiteBranding = {
    brandName: 'MOS MOS Safaris',
    leadDirector: 'Expedition Concierge Desk',
    primaryPhoneUganda: '+256 782 844 193',
    secondaryPhoneUganda: '+256 700 123 456',
    whatsappNumber: '+256 782 844 193',
    primaryEmail: 'inquiries@mosmossafaris.com',
    notificationEmail: 'inquiries@mosmossafaris.com',
    secondaryAdminEmail: 'gamechangerpos@gmail.com',
    physicalAddress: 'Kampala & Entebbe, Uganda · Nairobi, Kenya',
    workingHours: 'Monday - Saturday: 7:00 AM - 9:00 PM (EAT)',
  };

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    const cacheBusterUrl = `${SETTINGS_DOC_URL}?t=${Date.now()}`;
    const resp = await fetch(cacheBusterUrl, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
      },
    });
    clearTimeout(timeoutId);

    if (!resp.ok) {
      console.warn(`[EmailService] Failed to fetch Firestore settings: HTTP ${resp.status}`);
      return fallbackBranding;
    }

    const data = await resp.json();
    const fields = data.fields || {};

    const extractString = (key: string, defVal: string) => {
      return fields[key]?.stringValue?.trim() || defVal;
    };

    const adminConfiguredNotificationEmail = extractString('notificationEmail', '');
    const adminConfiguredPrimaryEmail = extractString('primaryEmail', '');
    const notificationEmail =
      adminConfiguredNotificationEmail || adminConfiguredPrimaryEmail || fallbackBranding.notificationEmail!;
    const primaryEmail = adminConfiguredPrimaryEmail || notificationEmail;

    const branding: SiteBranding = {
      brandName: extractString('businessName', extractString('brandName', fallbackBranding.brandName!)),
      leadDirector: extractString('leadDirector', fallbackBranding.leadDirector!),
      primaryPhoneUganda: extractString('primaryPhoneUganda', extractString('phone', fallbackBranding.primaryPhoneUganda!)),
      secondaryPhoneUganda: extractString('secondaryPhoneUganda', fallbackBranding.secondaryPhoneUganda!),
      whatsappNumber: extractString('whatsappNumber', fallbackBranding.whatsappNumber!),
      primaryEmail,
      notificationEmail,
      secondaryAdminEmail: fallbackBranding.secondaryAdminEmail,
      physicalAddress: extractString('physicalAddress', extractString('address', fallbackBranding.physicalAddress!)),
      workingHours: extractString('workingHours', fallbackBranding.workingHours!),
    };

    console.log(`[EmailService] Dynamic Notification Email resolved: "${branding.notificationEmail}"`);
    return branding;
  } catch (err: any) {
    console.warn('[EmailService] Error fetching dynamic settings from Firestore, using fallback:', err.message);
    return fallbackBranding;
  }
}

/**
 * Creates Nodemailer Transporter with Spacemail Primary and Gmail Fallback
 */
export function createTransporter(useFallback = false) {
  if (useFallback) {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: FALLBACK_SMTP_USER,
        pass: FALLBACK_SMTP_PASS,
      },
    });
  }

  // Spacemail Custom Domain Primary
  return nodemailer.createTransport({
    host: PRIMARY_SMTP_HOST,
    port: PRIMARY_SMTP_PORT,
    secure: PRIMARY_SMTP_PORT === 465,
    auth: {
      user: PRIMARY_SMTP_USER,
      pass: PRIMARY_SMTP_PASS,
    },
    tls: {
      rejectUnauthorized: false, // Prevents self-signed / sub-cert handshake failures
    },
  });
}

/**
 * Save record to Firestore emailLogs via REST API for instant real-time admin auditing
 */
async function recordEmailLog(log: {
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
    const firestoreBody = {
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
    };

    await fetch(`${EMAIL_LOGS_COL_URL}?documentId=${encodeURIComponent(log.id)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(firestoreBody),
    }).catch(() => {});
  } catch (err) {
    console.warn('[EmailService] Failed to record email log in Firestore (non-fatal):', err);
  }
}

/**
 * Send Safari Booking & Expedition Consultation Emails (Dual Dispatch: Admin + User)
 */
export async function sendSafariBookingEmails(data: SafariBookingSubmission) {
  const branding = await getDynamicSiteBranding();
  const adminEmail = branding.notificationEmail || PRIMARY_SMTP_USER;
  const secondaryAdmin = branding.secondaryAdminEmail || 'gamechangerpos@gmail.com';
  const userEmail = data.email.trim();
  const now = new Date().toISOString();
  const reference = data.reference || `MMS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  data.reference = reference;

  const adminEmailContent = generateAdminSafariBookingEmail(data, branding);
  const userEmailContent = generateUserSafariBookingConfirmationEmail(data, branding);

  console.log(`[EmailService] Preparing to send safari booking emails. Admin: "${adminEmail}", User: "${userEmail}"`);

  // Target both main admin and secondary notification email
  const adminRecipients = Array.from(new Set([adminEmail, secondaryAdmin].filter(Boolean))).join(', ');

  const adminMailOptions = {
    from: `"${SENDER_NAME}" <${PRIMARY_SMTP_USER}>`,
    to: adminRecipients,
    replyTo: userEmail, // Allows admin to click Reply directly to client
    subject: adminEmailContent.subject,
    text: adminEmailContent.bodyText,
    html: adminEmailContent.bodyHtml,
  };

  const userMailOptions = {
    from: `"${SENDER_NAME}" <${PRIMARY_SMTP_USER}>`,
    to: userEmail,
    replyTo: adminEmail, // Allows client to reply directly to notification desk
    subject: userEmailContent.subject,
    text: userEmailContent.bodyText,
    html: userEmailContent.bodyHtml,
  };

  let adminResult: any;
  let userResult: any;

  try {
    const transporter = createTransporter(false);
    [adminResult, userResult] = await Promise.all([
      transporter.sendMail(adminMailOptions),
      transporter.sendMail(userMailOptions),
    ]);
    console.log(`[EmailService] Safari booking emails delivered via Spacemail! Admin MsgID: ${adminResult.messageId}, User MsgID: ${userResult.messageId}`);
  } catch (spacemailErr: any) {
    console.warn('[EmailService] Spacemail dispatch notice, engaging Gmail fallback:', spacemailErr?.message);
    const fallbackTransporter = createTransporter(true);
    const fallbackAdminMail = { ...adminMailOptions, from: `"${SENDER_NAME}" <${FALLBACK_SMTP_USER}>` };
    const fallbackUserMail = { ...userMailOptions, from: `"${SENDER_NAME}" <${FALLBACK_SMTP_USER}>` };

    [adminResult, userResult] = await Promise.all([
      fallbackTransporter.sendMail(fallbackAdminMail),
      fallbackTransporter.sendMail(fallbackUserMail),
    ]);
    console.log(`[EmailService] Safari booking emails delivered via Gmail fallback! Admin MsgID: ${adminResult.messageId}, User MsgID: ${userResult.messageId}`);
  }

  // Audit Logs in Firestore
  const adminLogId = `log_adm_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const userLogId = `log_usr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

  await Promise.allSettled([
    recordEmailLog({
      id: adminLogId,
      toEmail: adminEmail,
      recipientName: 'Operations Administrator',
      subject: adminEmailContent.subject,
      type: 'admin_booking_notification',
      status: 'delivered',
      contentSummary: `New safari booking from ${data.fullName} for ${data.safariPackage || 'Expedition'} [${reference}]`,
      timestamp: now,
      messageId: adminResult?.messageId,
      bodyHtml: adminEmailContent.bodyHtml,
    }),
    recordEmailLog({
      id: userLogId,
      toEmail: userEmail,
      recipientName: data.fullName,
      subject: userEmailContent.subject,
      type: 'user_booking_confirmation',
      status: 'delivered',
      contentSummary: `Confirmation sent to ${data.fullName} with 24-hr proposal commitment [${reference}]`,
      timestamp: now,
      messageId: userResult?.messageId,
      bodyHtml: userEmailContent.bodyHtml,
    }),
  ]);

  return {
    success: true,
    reference,
    message: 'Your safari expedition request has been received successfully. A confirmation has been sent to your email.',
    adminNotificationRecipient: adminEmail,
    userConfirmationRecipient: userEmail,
    adminMessageId: adminResult?.messageId,
    userMessageId: userResult?.messageId,
    timestamp: now,
  };
}

/**
 * Send Safari Inquiry Emails (Dual Dispatch: Admin + User)
 */
export async function sendInquiryEmails(data: SafariInquirySubmission) {
  const branding = await getDynamicSiteBranding();
  const adminEmail = branding.notificationEmail || PRIMARY_SMTP_USER;
  const secondaryAdmin = branding.secondaryAdminEmail || 'gamechangerpos@gmail.com';
  const userEmail = data.email.trim();
  const now = new Date().toISOString();
  const reference = data.reference || `INQ-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  data.reference = reference;

  const adminEmailContent = generateAdminInquiryEmail(data, branding);
  const userEmailContent = generateUserInquiryConfirmationEmail(data, branding);

  console.log(`[EmailService] Preparing to send inquiry emails. Admin: "${adminEmail}", User: "${userEmail}"`);

  const adminRecipients = Array.from(new Set([adminEmail, secondaryAdmin].filter(Boolean))).join(', ');

  const adminMailOptions = {
    from: `"${SENDER_NAME}" <${PRIMARY_SMTP_USER}>`,
    to: adminRecipients,
    replyTo: userEmail,
    subject: adminEmailContent.subject,
    text: adminEmailContent.bodyText,
    html: adminEmailContent.bodyHtml,
  };

  const userMailOptions = {
    from: `"${SENDER_NAME}" <${PRIMARY_SMTP_USER}>`,
    to: userEmail,
    replyTo: adminEmail,
    subject: userEmailContent.subject,
    text: userEmailContent.bodyText,
    html: userEmailContent.bodyHtml,
  };

  let adminResult: any;
  let userResult: any;

  try {
    const transporter = createTransporter(false);
    [adminResult, userResult] = await Promise.all([
      transporter.sendMail(adminMailOptions),
      transporter.sendMail(userMailOptions),
    ]);
    console.log(`[EmailService] Inquiry emails delivered via Spacemail! Admin MsgID: ${adminResult.messageId}, User MsgID: ${userResult.messageId}`);
  } catch (spacemailErr: any) {
    console.warn('[EmailService] Spacemail dispatch notice, engaging Gmail fallback:', spacemailErr?.message);
    const fallbackTransporter = createTransporter(true);
    const fallbackAdminMail = { ...adminMailOptions, from: `"${SENDER_NAME}" <${FALLBACK_SMTP_USER}>` };
    const fallbackUserMail = { ...userMailOptions, from: `"${SENDER_NAME}" <${FALLBACK_SMTP_USER}>` };

    [adminResult, userResult] = await Promise.all([
      fallbackTransporter.sendMail(fallbackAdminMail),
      fallbackTransporter.sendMail(fallbackUserMail),
    ]);
    console.log(`[EmailService] Inquiry emails delivered via Gmail fallback! Admin MsgID: ${adminResult.messageId}, User MsgID: ${userResult.messageId}`);
  }

  // Audit Logs in Firestore
  const adminLogId = `log_adm_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const userLogId = `log_usr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

  await Promise.allSettled([
    recordEmailLog({
      id: adminLogId,
      toEmail: adminEmail,
      recipientName: 'Operations Administrator',
      subject: adminEmailContent.subject,
      type: 'admin_inquiry_notification',
      status: 'delivered',
      contentSummary: `New inquiry from ${data.fullName}: ${data.subject} [${reference}]`,
      timestamp: now,
      messageId: adminResult?.messageId,
      bodyHtml: adminEmailContent.bodyHtml,
    }),
    recordEmailLog({
      id: userLogId,
      toEmail: userEmail,
      recipientName: data.fullName,
      subject: userEmailContent.subject,
      type: 'user_inquiry_confirmation',
      status: 'delivered',
      contentSummary: `Confirmation sent to ${data.fullName} with 24-hr response commitment [${reference}]`,
      timestamp: now,
      messageId: userResult?.messageId,
      bodyHtml: userEmailContent.bodyHtml,
    }),
  ]);

  return {
    success: true,
    reference,
    message: 'Your inquiry has been received successfully. A confirmation has been sent to your email.',
    adminNotificationRecipient: adminEmail,
    userConfirmationRecipient: userEmail,
    adminMessageId: adminResult?.messageId,
    userMessageId: userResult?.messageId,
    timestamp: now,
  };
}
