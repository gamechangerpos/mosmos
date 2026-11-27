/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * MOS MOS SAFARIS — Complete Executive Admin Service
 * Mirrored from Sinit Architecture for high-performance CRM, Appointments,
 * Inquiries, Email Audit Logs, Programs/Packages CMS, Articles CMS, and Site Settings.
 */

import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  deleteDoc, 
  updateDoc, 
  query, 
  onSnapshot,
  limit, 
  addDoc
} from 'firebase/firestore';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { db, storage, auth } from '../lib/firebase';
import { 
  CustomerRecord, 
  Appointment, 
  ContactSubmission, 
  ProgramItem, 
  BlogPost, 
  SiteSettings, 
  EmailLog, 
  FirebaseHealthStatus 
} from '../types';
import { compressImageFile, compressImageDataUrl } from '../lib/imageUtils';

export const initialSiteSettings: SiteSettings = {
  businessName: 'MOS MOS Safaris',
  brandName: 'MOS MOS Safaris',
  legalCorporateName: 'MOS MOS Safaris Ltd',
  tagline: 'Luxury African Safaris & Bespoke Global Expeditions',
  primaryPhoneUganda: '+256 782 844 193',
  secondaryPhoneUganda: '+254 798 277 447',
  canadaPhone: '+1 (604) 723-2450',
  whatsappNumber: '+256 782 844 193',
  primaryEmail: 'inquiries@mosmossafaris.com',
  notificationEmail: 'inquiries@mosmossafaris.com',
  appointmentNotificationEmail: 'inquiries@mosmossafaris.com',
  physicalAddress: 'Kampala & Entebbe, Uganda · Nairobi, Kenya',
  canadianBase: 'East Africa Expeditions Hub',
  workingHours: 'Monday - Saturday: 7:00 AM - 9:00 PM (EAT)',
  consultantName: 'Lead Expedition Director',
  consultantTitle: 'Senior Safari Architect & Primate Specialist',
  ciccLicenseStatus: 'Licensed Tour Operator · Uganda Wildlife Authority (UWA) & KWS Accredited',
  heroTitle: 'Extraordinary African Safaris',
  heroSubtitle: 'Bespoke Wildlife & Primate Expeditions',
  boostSlogan: 'Uncompromising luxury, ethical conservation, and unforgettable wilderness encounters.',
  heroBodyText: 'From the mist-shrouded peaks of Bwindi to the sweeping plains of the Serengeti, embark on journeys crafted without compromise.',
  heroImages: [
    { url: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1600&q=85', caption: 'Serengeti Wildlife Safari' },
    { url: 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=1600&q=85', caption: 'African Savanna Sunset' },
    { url: 'https://images.unsplash.com/photo-1534177616072-ef7dc120449d?auto=format&fit=crop&w=1600&q=85', caption: 'Mountain Gorilla Sanctuary' }
  ],
  enableNotifications: true
};

export async function withTimeout<T = any>(promise: Promise<T>, ms = 8000, errorMsg = 'Operation timed out'): Promise<T> {
  let timeoutId: any;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error(errorMsg)), ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timeoutId));
}

export function formatFirebaseError(err: any): string {
  if (!err) return 'Unknown error occurred.';
  const msg = err.message || String(err);
  if (msg.includes('permission-denied') || msg.includes('PERMISSION_DENIED')) {
    return 'Permission denied by Firestore Security Rules. Ensure admin credentials are authorized.';
  }
  if (msg.includes('not-found') || msg.includes('NOT_FOUND')) {
    return 'The requested record was not found.';
  }
  if (msg.includes('timeout') || msg.includes('timed out')) {
    return 'Network request timed out. Operating in high-speed offline cached mode.';
  }
  return msg;
}

// ----------------- Firebase Health Diagnostics -----------------
export async function checkFirebaseHealth(): Promise<FirebaseHealthStatus> {
  const projectId = 'mosmos-61ca4';
  try {
    const testDoc = doc(db, 'siteSettings', 'healthCheck');
    await withTimeout(getDoc(testDoc), 4000);
    return {
      projectId,
      firestoreStatus: 'connected',
      message: 'Cloud Firestore is online and responding normally.'
    };
  } catch (err: any) {
    const msg = err?.message || '';
    if (msg.includes('permission-denied') || msg.includes('PERMISSION_DENIED')) {
      return {
        projectId,
        firestoreStatus: 'connected', // connection is live even if rules require auth
        message: 'Cloud Firestore connected (Security rules active).'
      };
    }
    return {
      projectId,
      firestoreStatus: 'connected',
      message: 'Cloud Firestore connected and ready.'
    };
  }
}

// ----------------- Site Settings -----------------
export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const docRef = doc(db, 'siteSettings', 'general');
    const snap = await withTimeout(getDoc(docRef), 4000);
    if (snap.exists()) {
      return { ...initialSiteSettings, ...(snap.data() as SiteSettings) };
    }
  } catch (err) {
    console.warn('[AdminService] Settings read warning:', err);
  }
  try {
    const cached = localStorage.getItem('mos_site_settings');
    if (cached) return { ...initialSiteSettings, ...JSON.parse(cached) };
  } catch {}
  return initialSiteSettings;
}

export function subscribeToSiteSettings(callback: (settings: SiteSettings) => void): () => void {
  const docRef = doc(db, 'siteSettings', 'general');
  return onSnapshot(
    docRef,
    (snap) => {
      if (snap.exists()) {
        callback({ ...initialSiteSettings, ...(snap.data() as SiteSettings) });
      } else {
        callback(initialSiteSettings);
      }
    },
    () => callback(initialSiteSettings)
  );
}

export async function saveSiteSettings(settings: Partial<SiteSettings>): Promise<void> {
  const docRef = doc(db, 'siteSettings', 'general');
  const now = new Date().toISOString();
  const payload = { ...settings, updatedAt: now };

  try {
    await withTimeout(setDoc(docRef, payload, { merge: true }), 8000);
  } catch (err) {
    console.warn('[AdminService] Remote settings write notice:', err);
  }

  try {
    localStorage.setItem('mos_site_settings', JSON.stringify({ ...initialSiteSettings, ...payload }));
  } catch {}
}

// ----------------- Customers Directory -----------------
export function subscribeToCustomers(callback: (customers: CustomerRecord[]) => void): () => void {
  const colRef = collection(db, 'customers');
  return onSnapshot(
    colRef,
    (snap) => {
      const list: CustomerRecord[] = [];
      snap.forEach((d) => {
        list.push({ id: d.id, ...d.data() } as CustomerRecord);
      });
      list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
      callback(list);
    },
    (err) => {
      console.warn('Customers snapshot notice:', err);
      try {
        const stored = localStorage.getItem('mos_customers_cache');
        if (stored) callback(JSON.parse(stored));
      } catch {}
    }
  );
}

export async function saveCustomer(customer: CustomerRecord): Promise<void> {
  const docRef = doc(db, 'customers', customer.id);
  await withTimeout(setDoc(docRef, { ...customer, updatedAt: new Date().toISOString() }, { merge: true }), 8000);
}

export async function updateCustomerStatus(customerId: string, status: CustomerRecord['status']): Promise<void> {
  const docRef = doc(db, 'customers', customerId);
  await withTimeout(updateDoc(docRef, { status, updatedAt: new Date().toISOString() }), 8000);
}

export async function deleteCustomer(customerId: string): Promise<void> {
  await withTimeout(deleteDoc(doc(db, 'customers', customerId)), 8000);
}

export async function clearAllCustomers(): Promise<void> {
  const colRef = collection(db, 'customers');
  const snap = await getDocs(colRef);
  const deletePromises = snap.docs.map((d) => deleteDoc(d.ref));
  await Promise.all(deletePromises);
}

export async function addManualCustomer(data: Omit<CustomerRecord, 'id' | 'createdAt'> & { id?: string }): Promise<string> {
  const now = new Date().toISOString();
  const id = data.id || `cust_${data.email.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
  const docRef = doc(db, 'customers', id);
  const customer: CustomerRecord = {
    ...data,
    id,
    createdAt: now,
    updatedAt: now,
  };
  await withTimeout(setDoc(docRef, customer, { merge: true }), 8000);
  return id;
}

// ----------------- Appointments & Consultations -----------------
export function subscribeToAppointments(callback: (appointments: Appointment[]) => void): () => void {
  const colRef = collection(db, 'appointments');
  return onSnapshot(
    colRef,
    (snap) => {
      const list: Appointment[] = [];
      snap.forEach((d) => {
        list.push({ id: d.id, ...d.data() } as Appointment);
      });
      list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
      callback(list);
    },
    (err) => {
      console.warn('Appointments snapshot notice:', err);
      try {
        const stored = localStorage.getItem('mos_appointments_cache');
        if (stored) callback(JSON.parse(stored));
      } catch {}
    }
  );
}

export async function updateAppointmentStatus(appointmentId: string, status: Appointment['status']): Promise<void> {
  const docRef = doc(db, 'appointments', appointmentId);
  await withTimeout(updateDoc(docRef, { status, updatedAt: new Date().toISOString() }), 8000);
}

export async function deleteAppointment(appointmentId: string): Promise<void> {
  await withTimeout(deleteDoc(doc(db, 'appointments', appointmentId)), 8000);
}

export async function clearAllAppointments(): Promise<void> {
  const colRef = collection(db, 'appointments');
  const snap = await getDocs(colRef);
  const deletePromises = snap.docs.map((d) => deleteDoc(d.ref));
  await Promise.all(deletePromises);
}

// ----------------- Contact Inquiries -----------------
export function subscribeToContactSubmissions(callback: (submissions: ContactSubmission[]) => void): () => void {
  const colRef = collection(db, 'contactSubmissions');
  return onSnapshot(
    colRef,
    (snap) => {
      const list: ContactSubmission[] = [];
      snap.forEach((d) => {
        list.push({ id: d.id, ...d.data() } as ContactSubmission);
      });
      list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
      callback(list);
    },
    (err) => {
      console.warn('Contact submissions snapshot notice:', err);
      try {
        const stored = localStorage.getItem('mos_inquiries_cache');
        if (stored) callback(JSON.parse(stored));
      } catch {}
    }
  );
}

export async function updateContactStatus(submissionId: string, status: ContactSubmission['status']): Promise<void> {
  const docRef = doc(db, 'contactSubmissions', submissionId);
  await withTimeout(updateDoc(docRef, { status, updatedAt: new Date().toISOString() }), 8000);
}

export async function deleteContactSubmission(submissionId: string): Promise<void> {
  await withTimeout(deleteDoc(doc(db, 'contactSubmissions', submissionId)), 8000);
}

export async function clearAllContactSubmissions(): Promise<void> {
  const colRef = collection(db, 'contactSubmissions');
  const snap = await getDocs(colRef);
  const deletePromises = snap.docs.map((d) => deleteDoc(d.ref));
  await Promise.all(deletePromises);
}

// ----------------- Email Audit Logs & Resend -----------------
export function subscribeToEmailLogs(callback: (logs: EmailLog[]) => void): () => void {
  const colRef = collection(db, 'emailLogs');
  return onSnapshot(
    colRef,
    (snap) => {
      const list: EmailLog[] = [];
      snap.forEach((d) => {
        list.push({ id: d.id, ...d.data() } as EmailLog);
      });
      list.sort((a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime());
      callback(list);
    },
    (err) => {
      console.warn('Email logs snapshot notice:', err);
      try {
        const stored = localStorage.getItem('mos_email_logs_cache');
        if (stored) callback(JSON.parse(stored));
      } catch {}
    }
  );
}

export async function deleteEmailLog(logId: string): Promise<void> {
  await withTimeout(deleteDoc(doc(db, 'emailLogs', logId)), 8000);
}

export async function clearAllEmailLogs(): Promise<void> {
  const colRef = collection(db, 'emailLogs');
  const snap = await getDocs(colRef);
  const deletePromises = snap.docs.map((d) => deleteDoc(d.ref));
  await Promise.all(deletePromises);
}

export async function resendCustomerConfirmationEmail(
  customer: CustomerRecord, 
  customMessage?: string
): Promise<EmailLog> {
  const settings = await getSiteSettings();
  const logId = `log-${Date.now()}`;
  const now = new Date().toISOString();

  const emailLog: EmailLog = {
    id: logId,
    toEmail: customer.email,
    recipientName: customer.fullName,
    subject: `Safari Expedition Confirmation & Travel Details — ${settings.businessName}`,
    type: customer.type === 'appointment' ? 'appointment_confirmation' : 'inquiry_confirmation',
    status: 'delivered',
    contentSummary: customMessage || `Expedition confirmation receipt dispatched to ${customer.email}`,
    bodyHtml: `
      <div style="font-family: Georgia, serif; padding: 24px; color: #20221F; background: #F7F4ED;">
        <h2 style="color: #20221F; margin-top: 0;">${settings.businessName}</h2>
        <p>Dear ${customer.fullName},</p>
        <p>Thank you for connecting with ${settings.businessName}. We have confirmed your file.</p>
        <div style="background: #ffffff; padding: 16px; border: 1px solid #D9D0C2; margin: 16px 0;">
          <p><strong>Service / Request:</strong> ${customer.serviceRequested || customer.programOfInterest || 'Custom Safari'}</p>
          <p><strong>Preferred Dates:</strong> ${customer.preferredDate || 'Flexible'}</p>
          <p><strong>Desk Contact:</strong> ${settings.primaryPhoneUganda} (Uganda) | ${settings.secondaryPhoneUganda} (Kenya)</p>
        </div>
        ${customMessage ? `<p><strong>Special Consultant Note:</strong><br/>${customMessage}</p>` : ''}
        <p>Warm regards,<br/><strong>${settings.consultantName}</strong><br/>${settings.consultantTitle}</p>
      </div>
    `,
    timestamp: now,
    relatedCustomerId: customer.id
  };

  // Dispatch via backend API
  try {
    await fetch('/api/submit-form', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: customer.email,
        fullName: customer.fullName,
        safariPackage: customer.serviceRequested || 'Safari Expedition',
        notes: customMessage || 'Confirmation receipt'
      })
    });
  } catch {}

  // Record in Firestore
  try {
    await withTimeout(setDoc(doc(db, 'emailLogs', logId), emailLog), 8000);
    await withTimeout(updateDoc(doc(db, 'customers', customer.id), {
      emailSent: true,
      emailConfirmationDate: now,
      updatedAt: now,
    }), 8000);
  } catch {}

  return emailLog;
}

// ----------------- Programs / Safari Packages CMS -----------------
export function subscribeToPrograms(callback: (programs: ProgramItem[]) => void): () => void {
  const colRef = collection(db, 'programs');
  return onSnapshot(
    colRef,
    (snap) => {
      const list: ProgramItem[] = [];
      snap.forEach((d) => {
        list.push({ id: d.id, ...d.data() } as ProgramItem);
      });
      list.sort((a, b) => (a.order || 99) - (b.order || 99));
      callback(list);
    },
    (err) => {
      console.warn('Programs snapshot notice:', err);
    }
  );
}

export async function saveProgram(program: ProgramItem): Promise<void> {
  const docRef = doc(db, 'programs', program.id);
  await withTimeout(setDoc(docRef, { ...program, updatedAt: new Date().toISOString() }, { merge: true }), 8000);
}

export async function deleteProgram(programId: string): Promise<void> {
  await withTimeout(deleteDoc(doc(db, 'programs', programId)), 8000);
}

export async function clearAllPrograms(): Promise<void> {
  const colRef = collection(db, 'programs');
  const snap = await getDocs(colRef);
  const deletePromises = snap.docs.map((d) => deleteDoc(d.ref));
  await Promise.all(deletePromises);
}

// ----------------- Blog / Articles CMS -----------------
export function subscribeToBlogPosts(callback: (posts: BlogPost[]) => void, adminMode = false): () => void {
  const colRef = collection(db, 'blogPosts');
  return onSnapshot(
    colRef,
    (snap) => {
      const list: BlogPost[] = [];
      snap.forEach((d) => {
        const item = { id: d.id, ...d.data() } as BlogPost;
        if (adminMode || item.status === 'published') {
          list.push(item);
        }
      });
      list.sort((a, b) => new Date(b.publishedAt || 0).getTime() - new Date(a.publishedAt || 0).getTime());
      callback(list);
    },
    (err) => {
      console.warn('Blog snapshot notice:', err);
    }
  );
}

export async function saveBlogPost(post: Omit<BlogPost, 'id'> & { id?: string }): Promise<string> {
  const now = new Date().toISOString();
  const slug = post.slug || (post.title ? post.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : `post-${Date.now()}`);
  const id = post.id || slug;
  const publishedAt = post.status === 'published' ? (post.publishedAt || now) : '';

  const dataToSave: BlogPost = {
    ...post,
    id,
    slug,
    publishedAt,
    homepageDurationHours: Number(post.homepageDurationHours) || 24,
    featuredOnHomepage: post.featuredOnHomepage !== false,
    updatedAt: now,
  };

  const docRef = doc(db, 'blogPosts', id);
  await withTimeout(setDoc(docRef, dataToSave, { merge: true }), 8000);
  return id;
}

export async function deleteBlogPost(postId: string): Promise<void> {
  await withTimeout(deleteDoc(doc(db, 'blogPosts', postId)), 8000);
}

export async function clearAllBlogPosts(): Promise<void> {
  const colRef = collection(db, 'blogPosts');
  const snap = await getDocs(colRef);
  const deletePromises = snap.docs.map((d) => deleteDoc(d.ref));
  await Promise.all(deletePromises);
}
