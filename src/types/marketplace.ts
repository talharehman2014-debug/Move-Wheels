export type UserRole = 'buyer' | 'seller' | 'dealer' | 'admin' | 'super_admin';
export type LoginRoleIntent = 'user' | 'dealer' | 'admin';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  username?: string;
  phone?: string;
  city?: string;
  role: UserRole;
  walletBalancePkr?: number;
  canPostAds?: boolean;
  disabled?: boolean;
  photoURL?: string;
  createdAt: any;
  updatedAt: any;
}

export interface AppAuthUser {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  username?: string;
  authSource: 'firebase' | 'credentials';
}

export interface CredentialAccountSummary {
  id: string;
  username: string;
  role: UserRole;
  displayName: string;
  showroomName?: string;
  phone: string;
  city: string;
  email: string;
  disabled: boolean;
  canPostAds: boolean;
  walletBalancePkr: number;
  createdAt: string;
  updatedAt: string;
}

export type TransmissionType = 'Automatic' | 'Manual' | 'CVT' | 'DCT';
export type FuelType = 'Petrol' | 'Hybrid' | 'Electric' | 'Diesel' | 'CNG';
export type BodyType = 'Sedan' | 'Hatchback' | 'SUV' | 'Crossover' | 'Pickup' | 'MPV' | 'Coupe';
export type AssemblyType = 'Local' | 'Imported';
export type VehicleStatus = 'draft' | 'pending' | 'active' | 'rejected' | 'sold';
export type AccidentHistory = 'None' | 'Minor Touchup' | 'Major Accident';

export interface VehicleCondition {
  accidentHistory: AccidentHistory;
  engine: number;
  exterior: number;
  interior: number;
  previousOwners: number;
}

export type FeaturedStatus = 'none' | 'pending_payment' | 'featured' | 'rejected';

export interface Vehicle {
  id: string;
  sellerId: string;
  sellerName: string;
  sellerType: 'individual' | 'dealer';
  sellerPhone: string;
  sellerVerified: boolean;
  dealerId?: string;
  title: string;
  make: string;
  model: string;
  variant?: string;
  year: number;
  regYear: number;
  pricePkr: number;
  negotiable: boolean;
  mileageKm: number;
  engineCc: number;
  transmission: TransmissionType;
  fuelType: FuelType;
  bodyType: BodyType;
  assembly: AssemblyType;
  color: string;
  city: string;
  regCity: string;
  description: string;
  images: string[];
  condition: VehicleCondition;
  status: VehicleStatus;
  rejectionReason?: string;
  isFeatured: boolean;
  featuredStatus?: FeaturedStatus;
  assignedBy?: string;
  assignedNote?: string;
  viewsCount: number;
  createdAt: any;
  updatedAt: any;
  isSeededSample?: boolean;
}

export interface Favorite {
  id: string;
  userId: string;
  vehicleId: string;
  vehicleTitle: string;
  pricePkr: number;
  city: string;
  year: number;
  image: string;
  createdAt: any;
}

export type InquiryStatus = 'unread' | 'replied' | 'closed';

export interface Inquiry {
  id: string;
  vehicleId: string;
  vehicleTitle: string;
  senderId: string;
  senderName: string;
  senderPhone: string;
  senderEmail: string;
  recipientId: string;
  message: string;
  status: InquiryStatus;
  replyText?: string;
  createdAt: any;
  updatedAt: any;
}

export interface Dealer {
  id: string;
  ownerId: string;
  showroomName: string;
  city: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  description: string;
  establishedYear: number;
  specialties: string[];
  subscriptionTier: 'standard' | 'pro' | 'enterprise';
  verificationStatus: 'pending' | 'verified' | 'rejected';
  rating: number;
  totalSales: number;
  createdAt: any;
  updatedAt: any;
  isSeededSample?: boolean;
}

export interface Report {
  id: string;
  vehicleId: string;
  vehicleTitle: string;
  reporterId: string;
  reason: string;
  details: string;
  status: 'open' | 'resolved' | 'dismissed';
  createdAt: any;
  updatedAt: any;
}

export type ArticleCategory =
  | 'Car Review'
  | 'Launch'
  | 'Automotive News'
  | 'Price Update'
  | 'Buying Guide'
  | 'Maintenance';

export interface Article {
  id: string;
  authorId: string;
  authorName: string;
  category: ArticleCategory;
  title: string;
  slug: string;
  summary: string;
  content: string;
  coverImage: string;
  readTimeMinutes: number;
  status: 'published' | 'draft';
  createdAt: any;
  updatedAt: any;
  isSeededSample?: boolean;
}

export interface NewCar {
  id: string;
  make: string;
  model: string;
  variant: string;
  year: number;
  pricePkr: number;
  bodyType: string;
  fuelType: string;
  transmission: string;
  engineCc: number;
  horsepower: string;
  torqueNm: string;
  fuelEconomyKmpl: string;
  groundClearanceMm: number;
  airbags: number;
  warranty: string;
  infotainment: string;
  dimensions: string;
  safetyFeatures: string[];
  pros: string[];
  cons: string[];
  availability: 'Available' | 'Booking Open' | 'Coming Soon';
  image: string;
  createdAt: any;
  updatedAt: any;
  isSeededSample?: boolean;
}

export interface NewCarReview {
  id: string;
  carId: string;
  userId: string;
  userName: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: any;
}

export interface SiteSettings {
  id: string;
  supportWhatsapp: string;
  heroHeadline: string;
  heroSubtitle: string;
  cities: string[];
  makes: string[];
  featuredAdPricePkr?: number;
  companyBankName?: string;
  companyAccountTitle?: string;
  companyAccountNumber?: string;
  companyEasypaisaNumber?: string;
  updatedAt: any;
  updatedBy: string;
}

export interface ActivityLog {
  id: string;
  actorId: string;
  actorEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  details: string;
  createdAt: any;
}

export type NotificationType =
  | 'listing_submitted'
  | 'listing_approved'
  | 'listing_rejected'
  | 'buyer_inquiry'
  | 'dealer_verification'
  | 'support_ticket'
  | 'featured_payment'
  | 'system';

export interface AppNotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  linkPage?: string;
  linkId?: string;
  read: boolean;
  createdAt: any;
}

export interface SavedSearch {
  id: string;
  userId: string;
  name: string;
  filters: VehicleSearchFilters;
  createdAt: any;
}

export interface DealerBranch {
  id: string;
  dealerId: string;
  ownerId: string;
  branchName: string;
  city: string;
  address: string;
  phone: string;
  whatsapp: string;
  managerName: string;
  isPrimary: boolean;
  createdAt: any;
  updatedAt: any;
}

export type SupportTicketCategory =
  | 'General'
  | 'Ad Moderation'
  | 'Dealer Verification'
  | 'Billing & Featured'
  | 'Bug Report';

export interface SupportTicket {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  category: SupportTicketCategory;
  subject: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved';
  adminReply?: string;
  createdAt: any;
  updatedAt: any;
}

export interface HomepageBanner {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  targetPage: AppPage;
  active: boolean;
  sortOrder: number;
  createdAt: any;
  updatedAt: any;
}

export type FeaturedPaymentMethod =
  | 'Bank Transfer'
  | 'JazzCash'
  | 'Easypaisa'
  | 'Raast'
  | 'Account Balance';

export type FeaturedPaymentStatus = 'pending_verification' | 'verified' | 'rejected';

export type FeaturedPaymentRequestType = 'featured_ad' | 'wallet_topup';

export interface FeaturedPayment {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  requestType: FeaturedPaymentRequestType;
  vehicleId?: string;
  vehicleTitle?: string;
  packageName: string;
  amountPkr: number;
  paymentMethod: FeaturedPaymentMethod;
  transactionRef: string;
  senderAccount: string;
  proofImageUrl?: string;
  status: FeaturedPaymentStatus;
  adminNote?: string;
  verifiedBy?: string;
  createdAt: any;
  updatedAt: any;
}

export interface VehicleSearchFilters {
  query: string;
  city: string;
  make: string;
  model: string;
  minPrice: string;
  maxPrice: string;
  minYear: string;
  maxYear: string;
  maxMileage: string;
  transmission: string;
  fuelType: string;
  bodyType: string;
  assembly: string;
  sellerType: string;
  regCity: string;
  minEngineCc: string;
  maxEngineCc: string;
  sortBy: 'latest' | 'price_asc' | 'price_desc' | 'mileage_asc' | 'year_desc';
}

export type AppPage =
  | 'home'
  | 'buy'
  | 'sell'
  | 'details'
  | 'new-cars'
  | 'new-car-details'
  | 'compare'
  | 'news'
  | 'article-details'
  | 'dealers'
  | 'dashboard'
  | 'dealer-portal'
  | 'admin'
  | 'about'
  | 'contact'
  | 'privacy'
  | 'terms';
