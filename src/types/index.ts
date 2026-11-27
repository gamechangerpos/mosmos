export type TripType = 
  | 'wildlife-safari'
  | 'gorilla-trekking'
  | 'wildlife-photography'
  | 'great-migration'
  | 'beach-holiday'
  | 'cultural-experience'
  | 'luxury-lodge'
  | 'family-safari'
  | 'multi-country'
  | 'custom-itinerary';

export type DestinationRegion = 'East Africa' | 'Southern Africa' | 'Middle East' | 'Asia' | 'North Africa';

export type ContentPublicationStatus = 'Published' | 'Draft' | 'Unpublished';

export interface GalleryMediaItem {
  id: string;
  title: string;
  caption?: string;
  url: string;
  thumbnailUrl?: string;
  targetType: 'destination' | 'package' | 'tour' | 'stay' | 'general';
  targetId?: string;
  targetName?: string;
  createdAt: string;
  order?: number;
}

export interface Destination {
  id: string;
  slug: string;
  name: string;
  country: string;
  region: DestinationRegion;
  location?: string;
  tagline: string;
  heroImage: string;
  gallery: string[];
  description: string;
  fullDescription?: string;
  keyAttractions: {
    name: string;
    description: string;
    image: string;
  }[];
  recommendedExperiences: string[];
  highlights?: string[];
  bestTimeToVisit: string;
  climate: string;
  currency: string;
  visaInfo: string;
  wildlifeHighlights: string[];
  featured?: boolean;
  status?: ContentPublicationStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface TourItineraryDay {
  day: number;
  title: string;
  description: string;
  accommodation?: string;
  meals?: string;
}

export interface SafariTour {
  id: string;
  slug: string;
  title: string;
  destination: string;
  destinationSlug: string;
  durationDays: number;
  indicativePrice?: number;
  priceNote?: string;
  heroImage: string;
  summary: string;
  highlights: string[];
  itinerary: TourItineraryDay[];
  inclusions: string[];
  exclusions: string[];
  physicalRating: 'Easy' | 'Moderate' | 'Challenging';
  maxGroupSize: number;
  featured?: boolean;
  status?: ContentPublicationStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface TravelPackage {
  id: string;
  slug: string;
  title: string;
  country?: string;
  destination?: string;
  destinations: string[];
  location?: string;
  duration: string;
  daysCount?: number;
  nightsCount?: number;
  heroImage: string;
  gallery?: string[];
  overview: string;
  fullDescription?: string;
  highlights: string[];
  inclusions: string[];
  exclusions: string[];
  itinerary?: TourItineraryDay[];
  indicativePrice?: number;
  currency?: string;
  priceType?: string;
  priceNote?: string;
  category: string;
  featured?: boolean;
  status?: ContentPublicationStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface Accommodation {
  id: string;
  slug: string;
  name: string;
  type: 'Safari Lodge' | 'Luxury Tented Camp' | 'Boutique Hotel' | 'Eco Retreat' | 'Beach Resort' | 'Desert Haven';
  destination: string;
  destinationSlug: string;
  location: string;
  heroImage: string;
  gallery: string[];
  description: string;
  amenities: string[];
  capacityNote: string;
  checkInTime: string;
  checkOutTime: string;
  indicativePricePerNight?: number;
  priceNote?: string;
}

export type InquiryStatus = 
  | 'PENDING_REVIEW'
  | 'UNDER_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'AWAITING_PAYMENT'
  | 'CONFIRMED'
  | 'CANCELLED'
  | 'COMPLETED'
  | 'Inquiry received'
  | 'Under review'
  | 'Quotation prepared'
  | 'Deposit pending'
  | 'Awaiting supplier confirmation'
  | 'Awaiting customer approval'
  | 'Awaiting payment'
  | 'Confirmed'
  | 'Completed'
  | 'Cancelled';

export interface BusinessSettings {
  businessName: string;
  supportEmail: string;
  adminEmail: string;
  phone: string;
  address: string;
  websiteUrl: string;
  inquiryNotificationsEnabled: boolean;
  bookingNotificationsEnabled: boolean;
  statusNotificationsEnabled: boolean;
  customerConfirmationsEnabled: boolean;
  providerType: 'formsubmit' | 'emailjs' | 'firestore_queue' | 'resend' | 'smtp';
  emailJsServiceId?: string;
  emailJsTemplateId?: string;
  emailJsPublicKey?: string;
  resendApiKey?: string;
  updatedAt?: string;
}

export interface NotificationLog {
  id: string;
  timestamp: string;
  recipient: string;
  subject: string;
  type: 'customer_inquiry' | 'support_inquiry' | 'customer_booking' | 'support_booking' | 'status_update' | 'test';
  reference: string;
  status: 'DELIVERED' | 'SENT_TO_PROVIDER' | 'QUEUED' | 'FAILED';
  errorMessage?: string;
  provider?: string;
}

export interface AnalyticsEvent {
  id: string;
  eventType: 'page_view' | 'destination_view' | 'tour_view' | 'inquiry_submitted' | 'booking_submitted' | 'login' | 'signup';
  page: string;
  path: string;
  timestamp: string;
  sessionId: string;
  device: 'desktop' | 'mobile' | 'tablet';
  referrer: string;
  metadata?: Record<string, any>;
}

export interface TripInquiry {
  id: string;
  reference: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerId?: string;
  preferredContact: 'email' | 'phone' | 'whatsapp';
  destinations: string[];
  packageName?: string;
  country?: string;
  travelDates: string;
  durationDays?: number;
  adultsCount: number;
  childrenCount: number;
  budgetRange: string;
  travelStyle: string;
  preferredExperiences: string[];
  accommodationType: string;
  notes?: string;
  status: InquiryStatus;
  journeyStage?: JourneyStage;
  journeyUpdates?: StageUpdateLog[];
  assignedConsultant?: {
    name: string;
    email: string;
    phone?: string;
    role?: string;
    avatar?: string;
  };
  documents?: TravelDocument[];
  paymentStatus?: 'Deposit Pending' | 'Deposit Paid' | 'Paid in Full' | 'Invoice Issued' | 'Complimentary';
  statusNotes?: string;
  adminNotes?: string[];
  assignedAdmin?: string;
  quotedAmount?: number;
}

export interface FlightInquiry {
  id: string;
  reference: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  departureCity: string;
  arrivalCity: string;
  departureDate: string;
  returnDate?: string;
  tripType: 'round-trip' | 'one-way' | 'multi-city';
  passengersCount: number;
  cabinClass: 'Economy' | 'Premium Economy' | 'Business' | 'First';
  preferredAirline?: string;
  flexibleDates: boolean;
  notes?: string;
  status: InquiryStatus;
  quotedAmount?: number;
}

export interface TourBookingInquiry {
  id: string;
  reference: string;
  createdAt: string;
  tourId: string;
  tourTitle: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  preferredDate: string;
  travelersCount: number;
  specialRequests?: string;
  status: InquiryStatus;
  totalEstimatedPrice?: number;
}

export interface TravelGuide {
  id: string;
  slug: string;
  title: string;
  category: string;
  readTime: string;
  publishDate: string;
  author: string;
  heroImage: string;
  excerpt: string;
  content: string[];
  tags: string[];
}

export interface FAQItem {
  id: string;
  category: 'Safaris & Wildlife' | 'Gorilla Permits' | 'Visas & Health' | 'Booking & Payments' | 'What to Pack';
  question: string;
  answer: string;
}

// ============================================================================
// CLIENT PORTAL & JOURNEY TRACKING TYPES (MASTER PROMPT SPECIFICATION)
// ============================================================================

export type JourneyStage =
  | 'Inquiry received'
  | 'Inquiry under review'
  | 'Travel planning'
  | 'Proposal sent'
  | 'Awaiting customer decision'
  | 'Booking confirmed'
  | 'Travel preparation'
  | 'Trip in progress'
  | 'Trip completed'
  | 'Cancelled';

export interface StageUpdateLog {
  stage: JourneyStage;
  timestamp: string;
  notes?: string;
  updatedBy?: string;
}

export interface TravelDocument {
  id: string;
  name: string;
  type: 'Itinerary PDF' | 'Voucher' | 'Permit' | 'Packing List' | 'Invoice';
  url: string;
  uploadedAt: string;
}

export interface CustomerPreferences {
  dietaryRequirements: string;
  mobilityRequirements: string;
  preferredTravelStyles: string[];
  preferredAccommodations: string[];
  pastSafariExperience: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  passportExpiryDate?: string;
  notes?: string;
  updatedAt?: string;
}

export interface SupportMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: 'customer' | 'admin' | 'consultant';
  message: string;
  createdAt: string;
  read: boolean;
}

export interface SupportConversation {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  bookingReference?: string;
  subject: string;
  status: 'open' | 'pending_admin' | 'resolved';
  lastMessageAt: string;
  lastMessageSnippet: string;
  unreadForAdminCount: number;
  unreadForCustomerCount: number;
}

export interface WishlistItem {
  id: string;
  customerId: string;
  itemType: 'package' | 'destination' | 'tour' | 'stay';
  itemId: string;
  slug: string;
  title: string;
  heroImage: string;
  location?: string;
  priceNote?: string;
  addedAt: string;
}

export interface TravelMemory {
  id: string;
  customerId: string;
  destination: string;
  country: string;
  year: number;
  travelDates: string;
  notes: string;
  photos: string[];
  createdAt: string;
}

export type LoyaltyTier = 'Bronze' | 'Silver' | 'Gold' | 'Elite';

export interface LoyaltyProfile {
  customerId: string;
  tier: LoyaltyTier;
  points: number;
  completedTripsCount: number;
  referralCode: string;
  referralsCount: number;
  referralRewardsEarned: number;
  createdAt: string;
}

export interface GroupTripInvitation {
  email: string;
  invitedAt: string;
  status: 'invited' | 'accepted' | 'declined';
}

export interface GroupTrip {
  id: string;
  creatorId: string;
  creatorName: string;
  tripTitle: string;
  destination: string;
  travelDates: string;
  groupNotes?: string;
  invitations: GroupTripInvitation[];
  createdAt: string;
}

// ============================================================================
// GALLERY, REVIEWS & MARKETING TYPES
// ============================================================================

export interface GalleryStory {
  id: string;
  slug: string;
  title: string;
  caption: string;
  story: string;
  coverImage: string;
  images: string[];
  destination: string;
  country: string;
  category: 'Wildlife' | 'Safari' | 'Gorilla Trekking' | 'Beach' | 'Cultural' | 'Luxury Lodges' | 'Aerial';
  year: number;
  photographer?: string;
  relatedPackageSlug?: string;
  featured?: boolean;
  createdAt: string;
}

export interface CustomerReview {
  id: string;
  targetType: 'package' | 'destination' | 'tour' | 'stay' | 'general';
  targetSlug?: string;
  targetTitle?: string;
  rating: number; // 1-5
  authorName: string;
  authorLocation?: string;
  tripType: string;
  travelDate: string;
  title: string;
  comment: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  name?: string;
  interestTags: string[];
  subscribedAt: string;
  status: 'active' | 'unsubscribed';
  unsubscribedAt?: string;
}

export interface MarketingCampaign {
  id: string;
  title: string;
  subject: string;
  previewText: string;
  bodyHtml: string;
  targetTags: string[];
  sentAt?: string;
  recipientCount?: number;
  status: 'draft' | 'sent';
  createdAt: string;
}

// ============================================================================
// REGIONAL TRANSPORTATION & CUSTOM TRIP PLANNING TYPES
// ============================================================================

export type TransportMode = 
  | 'bus' 
  | 'train' 
  | 'private_car' 
  | 'private_driver' 
  | 'rental_car' 
  | 'tourist_van' 
  | 'safari_cruiser' 
  | 'domestic_flight' 
  | 'ferry_boat' 
  | 'airport_transfer' 
  | 'no_preference';

export type TransportInquiryStatus =
  | 'New'
  | 'Under Review'
  | 'Preparing Quotation'
  | 'Quotation Sent'
  | 'Awaiting Customer Response'
  | 'Confirmed'
  | 'Completed'
  | 'Cancelled';

export interface TransportOperator {
  id: string;
  name: string;
  transportType: 'bus' | 'train' | 'ferry' | 'flight' | 'private-transfer';
  countries: string[];
  logoUrl?: string;
  websiteUrl?: string;
  bookingUrl?: string;
  description: string;
  verified: boolean;
  lastChecked: string;
  sourceReference?: string;
  published: boolean;
}

export interface TransportRoute {
  id: string;
  origin: string;
  destination: string;
  originCountry: string;
  destinationCountry: string;
  routeType: 'cross-border' | 'domestic' | 'safari-transfer' | 'rail' | 'ferry' | 'flight';
  operatorId?: string;
  operatorName: string;
  transportType: string;
  typicalDuration: string;
  description: string;
  verified: boolean;
  lastChecked: string;
  crossBorderRequirements?: string[];
  recommendedFor?: string[];
  published: boolean;
}

export interface TransportInquiry {
  id: string;
  reference: string;
  createdAt: string;
  inquiryType: 'transport_only' | 'custom_trip' | 'hotel_arrangement';
  // Journey Details
  departureCountry: string;
  departureCity: string;
  destinationCountry: string;
  destinationCity: string;
  departureDate: string;
  returnDate?: string;
  isReturnJourney: boolean;
  flexibleDates: boolean;
  travelersCount: number;
  adultsCount: number;
  childrenCount: number;
  luggageNotes?: string;
  additionalDetails?: string;
  // Preferred Transportation
  preferredTransportModes: string[];
  preferredOperator?: string;
  // Travel Preferences
  travelPreferences: string[]; // 'budget-friendly', 'comfortable', 'private', 'luxury', 'family-friendly', 'group', 'adventure'
  // Confidential Private Budget
  privateBudget: {
    estimatedAmount: string;
    currency: string;
    budgetType: 'per_person' | 'group_total';
    includesAccommodation: boolean;
    includesTransport: boolean;
    includesMeals: boolean;
    includesActivities: boolean;
    notes?: string;
  };
  // Accommodation Arrangements (Optional)
  accommodationRequired: boolean;
  hotelCategory?: 'budget' | 'comfortable-midrange' | 'luxury-hotel' | 'safari-lodge' | 'beach-resort' | 'family-apartment' | 'recommend-for-me';
  roomCount?: number;
  // Custom Trip Planning (Optional)
  activitiesAndInterests?: string[]; // 'beach_holiday', 'wildlife_safari', 'culture', 'city_tour', 'adventure'
  // Contact Details
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  countryOfResidence?: string;
  preferredContactMethod: 'email' | 'phone' | 'whatsapp';
  notes?: string;
  // Status & Admin
  status: TransportInquiryStatus;
  assignedConsultant?: string;
  privateAdminNotes?: string[];
  privateQuotationDetails?: {
    preparedBy?: string;
    proposedOptions?: string;
    quotedAmount?: number;
    quotedCurrency?: string;
    sentAt?: string;
  };
}

// ============================================================================
// SINIT EXECUTIVE CRM & ADMIN TYPES (ADAPTED FOR MOS MOS SAFARIS)
// ============================================================================

export interface SiteSettings {
  id?: string;
  businessName: string;
  brandName: string;
  legalCorporateName: string;
  tagline: string;
  primaryPhoneUganda: string;
  secondaryPhoneUganda?: string;
  canadaPhone?: string;
  whatsappNumber: string;
  primaryEmail: string;
  notificationEmail: string;
  appointmentNotificationEmail?: string;
  physicalAddress: string;
  canadianBase?: string;
  workingHours: string;
  consultantName: string;
  consultantTitle: string;
  ciccLicenseStatus?: string;
  heroTitle?: string;
  heroSubtitle?: string;
  heroBodyText?: string;
  boostSlogan?: string;
  heroImages?: { url: string; caption?: string }[];
  socialFacebookUrl?: string;
  socialInstagramUrl?: string;
  socialLinkedInUrl?: string;
  mapEmbedQuery?: string;
  enableNotifications?: boolean;
  updatedAt?: string;
}

export type ProgramCategory = 'safari' | 'primate' | 'expedition' | 'flight' | 'transport' | 'luxury' | 'other';

export interface ProgramItem {
  id: string;
  category: ProgramCategory | string;
  type: 'permanent' | 'temporary' | string;
  name: string;
  shortDescription: string;
  fullDescription: string;
  eligibility: string[];
  requirements: string[];
  documents?: string[];
  imageUrl?: string;
  isPopular?: boolean;
  active: boolean;
  order?: number;
  updatedAt?: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  author: string;
  category: string;
  tags: string[];
  featuredImage?: string;
  status: 'published' | 'draft';
  publishedAt?: string;
  homepageDurationHours?: number;
  featuredOnHomepage?: boolean;
  readingTimeMinutes?: number;
  seoTitle?: string;
  seoDescription?: string;
  updatedAt?: string;
}

export type AppointmentService = 
  | 'Safari Planning Consultation'
  | 'Primate & Gorilla Permit Advisory'
  | 'Bespoke Private Itinerary Design'
  | 'Group Expedition Consultation'
  | 'Flight & Bush Charter Assistance';

export type MeetingMethod = 
  | 'In person (Kampala / Entebbe Desk)'
  | 'WhatsApp Call'
  | 'Phone Call'
  | 'Zoom'
  | 'Google Meet'
  | 'Microsoft Teams';

export type AppointmentStatus = 'New' | 'new' | 'Contacted' | 'Confirmed' | 'confirmed' | 'Completed' | 'completed' | 'Cancelled' | 'cancelled';

export interface Appointment {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  countryCode?: string;
  timeZone?: string;
  citizenship?: string;
  currentVisaStatus?: string;
  service: AppointmentService | string;
  meetingMethod: MeetingMethod | string;
  preferredDate: string;
  preferredTime: string;
  notes?: string;
  status: AppointmentStatus;
  createdAt: string;
  sourcePage?: string;
}

export type SubmissionStatus = 'New' | 'new' | 'Read' | 'Contacted' | 'responded' | 'Closed' | 'archived';

export interface ContactSubmission {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  countryCode?: string;
  citizenship?: string;
  currentVisaStatus?: string;
  subject: string;
  message: string;
  status: SubmissionStatus;
  createdAt: string;
  sourcePage?: string;
}

export type CustomerType = 'appointment' | 'inquiry' | 'registered' | 'consultation' | 'safari_booking';
export type CustomerStatus = 'Lead' | 'Active' | 'Pending Review' | 'In Progress' | 'Retained' | 'Completed' | 'Archived';

export interface CustomerRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  type: CustomerType;
  programOfInterest?: string;
  preferredDate?: string;
  preferredTime?: string;
  meetingMethod?: string;
  serviceRequested?: string;
  status: CustomerStatus;
  notes?: string;
  source: string;
  createdAt: string;
  updatedAt?: string;
  lastContactedAt?: string;
  emailSent?: boolean;
  emailConfirmationDate?: string;
  inquirySubject?: string;
  inquiryMessage?: string;
  details?: Record<string, any>;
}

export interface EmailLog {
  id: string;
  toEmail: string;
  recipientName: string;
  subject: string;
  type: 'appointment_confirmation' | 'inquiry_confirmation' | 'status_update' | 'custom' | string;
  status: 'sent' | 'queued' | 'delivered';
  contentSummary: string;
  bodyHtml?: string;
  timestamp: string;
  relatedCustomerId?: string;
  relatedAppointmentId?: string;
}

export interface FirebaseHealthStatus {
  projectId: string;
  firestoreStatus: 'connected' | 'not-created' | 'permission-denied' | 'unreachable';
  message: string;
}


