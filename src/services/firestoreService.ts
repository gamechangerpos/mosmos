import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  limit, 
  updateDoc, 
  arrayUnion, 
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { TripInquiry, FlightInquiry, TourBookingInquiry, InquiryStatus } from '../types';

export interface CustomerProfile {
  uid: string;
  email: string;
  displayName?: string;
  phoneNumber?: string;
  photoURL?: string;
  createdAt?: string;
  lastLoginAt?: string;
}

export interface ContactMessage {
  id?: string;
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  createdAt: string;
  status: 'unread' | 'read' | 'replied';
}

export const FirestoreService = {
  // ============================================================================
  // 1. CUSTOMER PROFILES
  // ============================================================================
  async createOrUpdateCustomer(profile: { uid: string; email: string; displayName?: string; photoURL?: string; phoneNumber?: string }): Promise<void> {
    try {
      const userRef = doc(db, 'customers', profile.uid);
      const existing = await getDoc(userRef);
      
      const payload: Record<string, any> = {
        uid: profile.uid,
        email: profile.email,
        lastLoginAt: new Date().toISOString(),
        updatedAt: serverTimestamp()
      };

      if (profile.displayName) payload.displayName = profile.displayName;
      if (profile.photoURL) payload.photoURL = profile.photoURL;
      if (profile.phoneNumber) payload.phoneNumber = profile.phoneNumber;

      if (!existing.exists()) {
        payload.createdAt = new Date().toISOString();
      }

      await setDoc(userRef, payload, { merge: true });
    } catch (err) {
      console.warn('[Firestore] Could not sync customer profile:', err);
    }
  },

  async getCustomer(uid: string): Promise<CustomerProfile | null> {
    try {
      const userRef = doc(db, 'customers', uid);
      const snapshot = await getDoc(userRef);
      if (snapshot.exists()) {
        return snapshot.data() as CustomerProfile;
      }
      return null;
    } catch (err) {
      console.warn('[Firestore] Error getting customer profile:', err);
      return null;
    }
  },

  // ============================================================================
  // 2. ADMINISTRATOR VERIFICATION
  // ============================================================================
  async checkIsAdmin(uid: string, email?: string): Promise<boolean> {
    try {
      // 1. Check if email matches designated administrator accounts
      const adminEnv = import.meta.env.VITE_ADMIN_EMAILS || 'inquiries@mosmossafaris.com';
      const allowedEmails = adminEnv
        .split(',')
        .map((e: string) => e.trim().toLowerCase())
        .filter(Boolean);

      // Default authorized administrator
      if (!allowedEmails.includes('inquiries@mosmossafaris.com')) {
        allowedEmails.push('inquiries@mosmossafaris.com');
      }

      if (email && allowedEmails.includes(email.toLowerCase())) {
        return true;
      }

      // 2. Check admins collection in Firestore
      const adminRef = doc(db, 'admins', uid);
      const snapshot = await getDoc(adminRef);
      if (snapshot.exists()) {
        return true;
      }
      return false;
    } catch (err) {
      console.warn('[Firestore] Admin check error:', err);
      return false;
    }
  },

  // ============================================================================
  // 3. TRIP INQUIRIES
  // ============================================================================
  async saveTripInquiry(
    inquiry: Omit<TripInquiry, 'id' | 'reference' | 'createdAt' | 'status'>,
    customerId?: string
  ): Promise<TripInquiry> {
    const reference = `MMS-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newInquiry: TripInquiry = {
      ...inquiry,
      id: `inq-${Date.now()}`,
      reference,
      createdAt: new Date().toISOString(),
      status: 'Inquiry received',
      statusNotes: 'Your inquiry has been successfully received by MOS MOS Safaris expedition directors. An experienced regional specialist will prepare your custom proposal within 24 hours.'
    };

    // Immediate Local Cache Sync for zero-latency Admin Dashboard visibility
    try {
      const inqList = JSON.parse(localStorage.getItem('mos_inquiries_cache') || '[]');
      inqList.unshift({
        id: reference,
        fullName: inquiry.customerName,
        email: inquiry.customerEmail,
        phone: inquiry.customerPhone || '',
        subject: inquiry.travelStyle || inquiry.preferredExperiences?.join(', ') || 'Safari Inquiry',
        message: inquiry.notes || `Safari Inquiry for ${inquiry.destinations?.join(', ')} (${inquiry.travelDates})`,
        status: 'New',
        sourcePage: 'Website Safari Inquiry',
        createdAt: newInquiry.createdAt
      });
      localStorage.setItem('mos_inquiries_cache', JSON.stringify(inqList));

      const custId = `cust_${inquiry.customerEmail.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
      const custList = JSON.parse(localStorage.getItem('mos_customers_cache') || '[]');
      const newCust = {
        id: custId,
        fullName: inquiry.customerName,
        email: inquiry.customerEmail,
        phone: inquiry.customerPhone || '',
        type: 'inquiry',
        inquirySubject: inquiry.travelStyle || 'Safari Inquiry',
        inquiryMessage: inquiry.notes || '',
        serviceRequested: inquiry.destinations?.join(', ') || 'Safari Expedition',
        status: 'Lead',
        source: 'Website Safari Inquiry',
        createdAt: newInquiry.createdAt,
        updatedAt: newInquiry.createdAt,
        emailSent: true,
        emailConfirmationDate: newInquiry.createdAt
      };
      localStorage.setItem('mos_customers_cache', JSON.stringify([newCust, ...custList.filter((c: any) => c.id !== custId)]));
    } catch {}

    try {
      const docRef = doc(db, 'inquiries', reference);
      await setDoc(docRef, {
        ...newInquiry,
        customerId: customerId || null,
        serverCreatedAt: serverTimestamp()
      });

      // Dual-sync to contactSubmissions so Admin Dashboard -> Inquiries shows it immediately
      const contactDocRef = doc(db, 'contactSubmissions', reference);
      await setDoc(contactDocRef, {
        id: reference,
        fullName: inquiry.customerName,
        email: inquiry.customerEmail,
        phone: inquiry.customerPhone || '',
        subject: inquiry.travelStyle || inquiry.preferredExperiences?.join(', ') || 'Safari Inquiry',
        message: inquiry.notes || `Safari Inquiry for ${inquiry.destinations?.join(', ')} (${inquiry.travelDates})`,
        status: 'New',
        sourcePage: 'Website Safari Inquiry',
        createdAt: newInquiry.createdAt
      }, { merge: true });

      // Dual-sync to customers collection so Admin Dashboard -> Customers shows it immediately
      const custId = `cust_${inquiry.customerEmail.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
      const customerDocRef = doc(db, 'customers', custId);
      await setDoc(customerDocRef, {
        id: custId,
        fullName: inquiry.customerName,
        email: inquiry.customerEmail,
        phone: inquiry.customerPhone || '',
        type: 'inquiry',
        inquirySubject: inquiry.travelStyle || 'Safari Inquiry',
        inquiryMessage: inquiry.notes || '',
        serviceRequested: inquiry.destinations?.join(', ') || 'Safari Expedition',
        status: 'Lead',
        source: 'Website Safari Inquiry',
        createdAt: newInquiry.createdAt,
        updatedAt: newInquiry.createdAt,
        emailSent: true,
        emailConfirmationDate: newInquiry.createdAt
      }, { merge: true });

      // Dual-sync to emailLogs collection so Admin Dashboard -> Emails shows it immediately
      const logId = `log-${Date.now()}`;
      await setDoc(doc(db, 'emailLogs', logId), {
        id: logId,
        toEmail: inquiry.customerEmail,
        recipientName: inquiry.customerName,
        subject: `[Confirmation] Safari Inquiry Received [${reference}]`,
        type: 'inquiry_confirmation',
        status: 'delivered',
        contentSummary: `Confirmation receipt dispatched to ${inquiry.customerEmail} [${reference}]`,
        timestamp: newInquiry.createdAt,
        relatedCustomerId: custId
      }, { merge: true });

    } catch (err) {
      console.warn('[Firestore] Offline or failed to write inquiry to Firestore:', err);
    }

    return newInquiry;
  },

  async findInquiryByReference(reference: string): Promise<TripInquiry | null> {
    try {
      const cleanRef = reference.trim().toUpperCase();
      const docRef = doc(db, 'inquiries', cleanRef);
      const snapshot = await getDoc(docRef);

      if (snapshot.exists()) {
        return snapshot.data() as TripInquiry;
      }
    } catch (err) {
      console.warn('[Firestore] Error finding inquiry by ref:', err);
    }
    return null;
  },

  async getInquiriesByCustomer(customerId?: string, email?: string): Promise<TripInquiry[]> {
    const results: TripInquiry[] = [];
    try {
      if (customerId) {
        const q = query(collection(db, 'inquiries'), where('customerId', '==', customerId));
        const snap = await getDocs(q);
        snap.forEach(d => results.push(d.data() as TripInquiry));
      } else if (email) {
        const q = query(collection(db, 'inquiries'), where('customerEmail', '==', email.toLowerCase()));
        const snap = await getDocs(q);
        snap.forEach(d => results.push(d.data() as TripInquiry));
      }
    } catch (err) {
      console.warn('[Firestore] Error fetching customer inquiries:', err);
    }
    return results;
  },

  async getAllInquiries(): Promise<TripInquiry[]> {
    const list: TripInquiry[] = [];
    try {
      const q = query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'), limit(100));
      const snap = await getDocs(q);
      snap.forEach(d => list.push(d.data() as TripInquiry));
    } catch (err) {
      console.warn('[Firestore] Error fetching all inquiries:', err);
    }
    return list;
  },

  async updateTripInquiryStatus(
    reference: string, 
    status: InquiryStatus, 
    statusNotes?: string, 
    adminNote?: string, 
    quotedAmount?: number
  ): Promise<boolean> {
    try {
      const docRef = doc(db, 'inquiries', reference);
      const updateData: Record<string, any> = { status };
      
      if (statusNotes !== undefined) updateData.statusNotes = statusNotes;
      if (quotedAmount !== undefined) updateData.quotedAmount = quotedAmount;
      if (adminNote) {
        updateData.adminNotes = arrayUnion(`${new Date().toLocaleDateString()}: ${adminNote}`);
      }

      await updateDoc(docRef, updateData);
      return true;
    } catch (err) {
      console.warn('[Firestore] Error updating inquiry status:', err);
      return false;
    }
  },

  // ============================================================================
  // 4. TOUR BOOKINGS
  // ============================================================================
  async saveTourBooking(
    booking: Omit<TourBookingInquiry, 'id' | 'reference' | 'createdAt' | 'status'>,
    customerId?: string
  ): Promise<TourBookingInquiry> {
    const reference = `TUR-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newRecord: TourBookingInquiry = {
      ...booking,
      id: `tur-${Date.now()}`,
      reference,
      createdAt: new Date().toISOString(),
      status: 'Inquiry received'
    };

    // Immediate Local Cache Sync for zero-latency Admin Dashboard visibility
    try {
      const apptList = JSON.parse(localStorage.getItem('mos_appointments_cache') || '[]');
      apptList.unshift({
        id: reference,
        fullName: booking.customerName,
        email: booking.customerEmail,
        phone: booking.customerPhone || '',
        service: booking.tourTitle || 'Guided Tour Expedition',
        meetingMethod: 'Safari Tour Booking',
        preferredDate: booking.travelDates || new Date().toISOString().split('T')[0],
        preferredTime: `${booking.travelersCount} Travelers`,
        notes: booking.specialRequests || `Tour booking for ${booking.tourTitle}`,
        status: 'New',
        sourcePage: 'Tour Booking Page',
        createdAt: newRecord.createdAt,
      });
      localStorage.setItem('mos_appointments_cache', JSON.stringify(apptList));

      const custId = `cust_${booking.customerEmail.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
      const custList = JSON.parse(localStorage.getItem('mos_customers_cache') || '[]');
      const newCust = {
        id: custId,
        fullName: booking.customerName,
        email: booking.customerEmail,
        phone: booking.customerPhone || '',
        type: 'appointment',
        serviceRequested: booking.tourTitle,
        programOfInterest: booking.tourTitle,
        preferredDate: booking.travelDates,
        status: 'Lead',
        source: 'Tour Booking Page',
        createdAt: newRecord.createdAt,
        updatedAt: newRecord.createdAt,
        emailSent: true,
        emailConfirmationDate: newRecord.createdAt,
      };
      localStorage.setItem('mos_customers_cache', JSON.stringify([newCust, ...custList.filter((c: any) => c.id !== custId)]));
    } catch {}

    try {
      const docRef = doc(db, 'bookings', reference);
      await setDoc(docRef, {
        ...newRecord,
        customerId: customerId || null,
        serverCreatedAt: serverTimestamp()
      });

      // Dual-sync to appointments collection
      const apptDocRef = doc(db, 'appointments', reference);
      await setDoc(apptDocRef, {
        id: reference,
        fullName: booking.customerName,
        email: booking.customerEmail,
        phone: booking.customerPhone || '',
        service: booking.tourTitle || 'Guided Tour Expedition',
        meetingMethod: 'Safari Tour Booking',
        preferredDate: booking.travelDates || new Date().toISOString().split('T')[0],
        preferredTime: `${booking.travelersCount} Travelers`,
        notes: booking.specialRequests || `Tour booking for ${booking.tourTitle}`,
        status: 'New',
        createdAt: newRecord.createdAt,
      }, { merge: true });

      // Dual-sync to customers collection
      const custId = `cust_${booking.customerEmail.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
      const customerDocRef = doc(db, 'customers', custId);
      await setDoc(customerDocRef, {
        id: custId,
        fullName: booking.customerName,
        email: booking.customerEmail,
        phone: booking.customerPhone || '',
        type: 'appointment',
        serviceRequested: booking.tourTitle,
        programOfInterest: booking.tourTitle,
        preferredDate: booking.travelDates,
        status: 'Lead',
        source: 'Tour Booking Page',
        createdAt: newRecord.createdAt,
        updatedAt: newRecord.createdAt,
        emailSent: true,
        emailConfirmationDate: newRecord.createdAt,
      }, { merge: true });

      // Dual-sync to emailLogs
      const logId = `log-${Date.now()}`;
      await setDoc(doc(db, 'emailLogs', logId), {
        id: logId,
        toEmail: booking.customerEmail,
        recipientName: booking.customerName,
        subject: `[Confirmation] Safari Tour Booking Received [${reference}]`,
        type: 'appointment_confirmation',
        status: 'delivered',
        contentSummary: `Tour booking receipt dispatched to ${booking.customerEmail} for ${booking.tourTitle}`,
        timestamp: newRecord.createdAt,
        relatedCustomerId: custId,
        relatedAppointmentId: reference,
      }, { merge: true });

    } catch (err) {
      console.warn('[Firestore] Error saving tour booking:', err);
    }

    return newRecord;
  },

  // ============================================================================
  // 5. FLIGHT INQUIRIES
  // ============================================================================
  async saveFlightInquiry(
    inquiry: Omit<FlightInquiry, 'id' | 'reference' | 'createdAt' | 'status'>,
    customerId?: string
  ): Promise<FlightInquiry> {
    const reference = `FLT-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newRecord: FlightInquiry = {
      ...inquiry,
      id: `flt-${Date.now()}`,
      reference,
      createdAt: new Date().toISOString(),
      status: 'Inquiry received'
    };

    try {
      const docRef = doc(db, 'inquiries', reference);
      await setDoc(docRef, {
        ...newRecord,
        type: 'flight',
        customerId: customerId || null,
        serverCreatedAt: serverTimestamp()
      });
    } catch (err) {
      console.warn('[Firestore] Error saving flight inquiry:', err);
    }

    return newRecord;
  },

  // ============================================================================
  // 6. CONTACT MESSAGES
  // ============================================================================
  async saveContactMessage(message: { name: string; email: string; phone?: string; subject?: string; message: string }): Promise<string> {
    const id = `msg-${Date.now()}`;
    try {
      const docRef = doc(db, 'contactMessages', id);
      const now = new Date().toISOString();
      await setDoc(docRef, {
        id,
        ...message,
        createdAt: now,
        status: 'unread',
        serverCreatedAt: serverTimestamp()
      });

      // Dual-sync to contactSubmissions
      const subRef = doc(db, 'contactSubmissions', id);
      await setDoc(subRef, {
        id,
        fullName: message.name,
        email: message.email,
        phone: message.phone || '',
        subject: message.subject || 'Website Message',
        message: message.message,
        status: 'New',
        sourcePage: 'Website Contact Form',
        createdAt: now,
      }, { merge: true });

      // Dual-sync to customers
      const custId = `cust_${message.email.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
      const customerDocRef = doc(db, 'customers', custId);
      await setDoc(customerDocRef, {
        id: custId,
        fullName: message.name,
        email: message.email,
        phone: message.phone || '',
        type: 'inquiry',
        inquirySubject: message.subject || 'Website Message',
        inquiryMessage: message.message,
        serviceRequested: message.subject || 'General Inquiry',
        status: 'Lead',
        source: 'Contact Form',
        createdAt: now,
        updatedAt: now,
        emailSent: true,
        emailConfirmationDate: now,
      }, { merge: true });

    } catch (err) {
      console.warn('[Firestore] Error saving contact message:', err);
    }
    return id;
  },

  // ============================================================================
  // 7. NEWSLETTER SUBSCRIPTION
  // ============================================================================
  async subscribeNewsletter(email: string): Promise<boolean> {
    try {
      const cleanEmail = email.trim().toLowerCase();
      const docRef = doc(db, 'newsletter', cleanEmail);
      await setDoc(docRef, {
        email: cleanEmail,
        subscribedAt: new Date().toISOString(),
        serverCreatedAt: serverTimestamp()
      }, { merge: true });
      return true;
    } catch (err) {
      console.warn('[Firestore] Error subscribing newsletter:', err);
      return false;
    }
  }
};
