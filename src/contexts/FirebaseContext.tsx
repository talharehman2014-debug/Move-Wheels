import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  User as FirebaseUser,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  ActivityLog,
  AppAuthUser,
  AppNotification,
  Article,
  CredentialAccountSummary,
  Dealer,
  DealerBranch,
  Favorite,
  FeaturedPayment,
  FeaturedPaymentMethod,
  FeaturedPaymentRequestType,
  HomepageBanner,
  Inquiry,
  LoginRoleIntent,
  NewCar,
  NewCarReview,
  NotificationType,
  Report,
  SavedSearch,
  SiteSettings,
  SupportTicket,
  SupportTicketCategory,
  UserProfile,
  UserRole,
  Vehicle,
  VehicleSearchFilters,
  VehicleStatus,
} from '../types/marketplace';
import {
  DEFAULT_SITE_SETTINGS,
  SEED_ARTICLES,
  SEED_DEALERS,
  SEED_NEW_CARS,
  SEED_VEHICLES,
} from '../data/pakistanCatalog';
import {
  AuthSetupStatus,
  createAdminAccountApi,
  deleteServerVehicleApi,
  dispatchEmailNotification,
  fetchAdminAccountsApi,
  fetchAdminServerPaymentsApi,
  fetchAuthSetupStatus,
  fetchCurrentSessionApi,
  fetchMyServerPaymentsApi,
  fetchServerMarketplaceState,
  forgotPasswordApi,
  loginAccountApi,
  patchServerVehicleApi,
  registerAccountApi,
  resetPasswordApi,
  saveServerVehicleApi,
  ServerMarketplaceState,
  setServerAuthTokenGetter,
  setupInitialAdminApi,
  submitServerPaymentApi,
  updateAdminAccountApi,
  verifyServerPaymentApi,
} from '../services/apiClient';
import { generateId, normalizePakistanPhone } from '../utils/formatters';

const BOOTSTRAP_ADMIN_EMAIL = 'talharehman2014@gmail.com';

interface FirebaseContextValue {
  user: AppAuthUser | null;
  userProfile: UserProfile | null;
  isAuthReady: boolean;
  isAdmin: boolean;
  isDealer: boolean;
  authLoading: boolean;
  authError: string | null;
  authSetupStatus: AuthSetupStatus;
  allLocalAccountsAdmin: CredentialAccountSummary[];
  vehicles: Vehicle[];
  myVehicles: Vehicle[];
  allVehiclesAdmin: Vehicle[];
  favorites: Favorite[];
  inquiries: Inquiry[];
  dealers: Dealer[];
  myDealer: Dealer | null;
  allDealersAdmin: Dealer[];
  articles: Article[];
  allArticlesAdmin: Article[];
  newCars: NewCar[];
  newCarReviews: NewCarReview[];
  reports: Report[];
  allUsersAdmin: UserProfile[];
  activityLogs: ActivityLog[];
  notifications: AppNotification[];
  savedSearches: SavedSearch[];
  dealerBranches: DealerBranch[];
  supportTickets: SupportTicket[];
  homepageBanners: HomepageBanner[];
  allHomepageBannersAdmin: HomepageBanner[];
  featuredPayments: FeaturedPayment[];
  allFeaturedPaymentsAdmin: FeaturedPayment[];
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  authModalMode: 'login' | 'register' | 'reset';
  setAuthModalMode: (mode: 'login' | 'register' | 'reset') => void;
  loginIntent: LoginRoleIntent | null;
  setLoginIntent: (intent: LoginRoleIntent | null) => void;
  siteSettings: SiteSettings;
  dataLoading: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithRole: (intent: LoginRoleIntent) => Promise<void>;
  registerWithCredentials: (payload: {
    username: string;
    password: string;
    accountType: 'user' | 'dealer';
    displayName: string;
    showroomName?: string;
    phone: string;
    city: string;
    email?: string;
  }) => Promise<{ emailDelivered?: boolean; emailMode?: string }>;
  loginWithCredentials: (payload: {
    username: string;
    password: string;
    expectedRole?: LoginRoleIntent;
  }) => Promise<void>;
  forgotPassword: (usernameOrEmail: string) => Promise<{ message: string; emailMode: string }>;
  resetPassword: (payload: {
    usernameOrEmail: string;
    resetCode: string;
    newPassword: string;
  }) => Promise<{ emailMode: string }>;
  setupInitialAdminCredentials: (password: string, username?: string) => Promise<void>;
  refreshAdminAccounts: () => Promise<void>;
  refreshServerPayments: () => Promise<void>;
  createAccountAsAdmin: (payload: {
    username: string;
    password: string;
    accountType: 'user' | 'dealer';
    displayName: string;
    showroomName?: string;
    phone: string;
    city: string;
    email?: string;
  }) => Promise<void>;
  updateLocalAccountAsAdmin: (
    accountId: string,
    updates: {
      disabled?: boolean;
      canPostAds?: boolean;
      role?: UserRole;
      walletBalancePkr?: number;
      newPassword?: string;
    }
  ) => Promise<void>;
  signOut: () => Promise<void>;
  updateMyProfile: (updates: { displayName: string; phone: string; city: string }) => Promise<void>;
  saveVehicleAd: (
    payload: Omit<Vehicle, 'id' | 'sellerId' | 'createdAt' | 'updatedAt' | 'viewsCount' | 'isFeatured' | 'sellerVerified'>,
    existingId?: string
  ) => Promise<string>;
  updateVehicleStatus: (vehicleId: string, status: VehicleStatus, rejectionReason?: string) => Promise<void>;
  toggleVehicleFeatured: (vehicleId: string, isFeatured: boolean) => Promise<void>;
  adminModifyAndAssignVehicle: (
    vehicleId: string,
    updates: {
      title: string;
      make: string;
      model: string;
      variant?: string;
      year: number;
      pricePkr: number;
      city: string;
      mileageKm: number;
      description: string;
      status: VehicleStatus;
      isFeatured: boolean;
      sellerId: string;
      sellerName: string;
      sellerPhone: string;
      sellerType: 'individual' | 'dealer';
      dealerId?: string;
      assignedNote?: string;
    }
  ) => Promise<void>;
  deleteVehicleAd: (vehicleId: string) => Promise<void>;
  toggleFavorite: (vehicle: Vehicle) => Promise<boolean>;
  sendInquiry: (payload: {
    vehicleId: string;
    vehicleTitle: string;
    recipientId: string;
    senderName: string;
    senderPhone: string;
    senderEmail: string;
    message: string;
  }) => Promise<void>;
  replyToInquiry: (inquiryId: string, replyText: string, status: 'replied' | 'closed') => Promise<void>;
  registerDealer: (payload: {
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
  }) => Promise<void>;
  verifyDealer: (dealerId: string, status: 'verified' | 'rejected') => Promise<void>;
  submitReport: (payload: { vehicleId: string; vehicleTitle: string; reason: string; details: string }) => Promise<void>;
  resolveReport: (reportId: string, status: 'resolved' | 'dismissed') => Promise<void>;
  saveArticle: (payload: Omit<Article, 'id' | 'authorId' | 'createdAt' | 'updatedAt'>, existingId?: string) => Promise<void>;
  deleteArticle: (articleId: string) => Promise<void>;
  saveNewCar: (payload: Omit<NewCar, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => Promise<void>;
  deleteNewCar: (carId: string) => Promise<void>;
  submitNewCarReview: (payload: { carId: string; rating: number; title: string; comment: string }) => Promise<void>;
  updateUserRoleAdmin: (uid: string, role: UserRole) => Promise<void>;
  adminUpdateUserGovernance: (
    uid: string,
    updates: { role?: UserRole; canPostAds?: boolean; walletBalancePkr?: number }
  ) => Promise<void>;
  updateSiteSettings: (settings: Omit<SiteSettings, 'id' | 'updatedAt' | 'updatedBy'>) => Promise<void>;
  seedSampleMarketplace: () => Promise<void>;
  markNotificationRead: (notificationId: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  saveSearchPreset: (name: string, filters: VehicleSearchFilters) => Promise<void>;
  deleteSavedSearchPreset: (searchId: string) => Promise<void>;
  saveDealerBranch: (
    payload: Omit<DealerBranch, 'id' | 'dealerId' | 'ownerId' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => Promise<void>;
  deleteDealerBranch: (branchId: string) => Promise<void>;
  submitSupportTicket: (payload: {
    name: string;
    email: string;
    phone: string;
    category: SupportTicketCategory;
    subject: string;
    message: string;
  }) => Promise<void>;
  updateSupportTicket: (ticketId: string, status: 'open' | 'in_progress' | 'resolved', adminReply: string) => Promise<void>;
  saveHomepageBanner: (
    payload: Omit<HomepageBanner, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => Promise<void>;
  deleteHomepageBanner: (bannerId: string) => Promise<void>;
  submitFeaturedPayment: (payload: {
    requestType: FeaturedPaymentRequestType;
    vehicleId?: string;
    vehicleTitle?: string;
    packageName: string;
    amountPkr: number;
    paymentMethod: FeaturedPaymentMethod;
    transactionRef: string;
    senderAccount: string;
    proofImageUrl?: string;
  }) => Promise<string>;
  verifyFeaturedPayment: (
    paymentId: string,
    decision: 'verified' | 'rejected',
    adminNote?: string
  ) => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

export function useMarketplace() {
  const ctx = useContext(FirebaseContext);
  if (!ctx) throw new Error('useMarketplace must be used inside FirebaseProvider');
  return ctx;
}

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [fsUserProfile, setFsUserProfile] = useState<UserProfile | null>(null);
  const [localAccount, setLocalAccount] = useState<CredentialAccountSummary | null>(null);
  const [localToken, setLocalToken] = useState<string | null>(null);
  const [authSetupStatus, setAuthSetupStatus] = useState<AuthSetupStatus>({
    adminConfigured: true,
    adminUsername: 'administrator',
  });
  const [allLocalAccountsAdmin, setAllLocalAccountsAdmin] = useState<CredentialAccountSummary[]>([]);
  const [serverMarketplace, setServerMarketplace] = useState<ServerMarketplaceState>({
    vehicles: [],
    overlays: {},
    deletedVehicleIds: [],
  });
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [hasAdminDoc, setHasAdminDoc] = useState(false);

  const [fsActiveVehicles, setFsActiveVehicles] = useState<Vehicle[]>([]);
  const [fsMyVehicles, setFsMyVehicles] = useState<Vehicle[]>([]);
  const [fsAllVehiclesAdmin, setFsAllVehiclesAdmin] = useState<Vehicle[]>([]);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [sentInquiries, setSentInquiries] = useState<Inquiry[]>([]);
  const [receivedInquiries, setReceivedInquiries] = useState<Inquiry[]>([]);
  const [allInquiriesAdmin, setAllInquiriesAdmin] = useState<Inquiry[]>([]);
  const [fsVerifiedDealers, setFsVerifiedDealers] = useState<Dealer[]>([]);
  const [fsMyDealers, setFsMyDealers] = useState<Dealer[]>([]);
  const [fsAllDealersAdmin, setFsAllDealersAdmin] = useState<Dealer[]>([]);
  const [fsPublishedArticles, setFsPublishedArticles] = useState<Article[]>([]);
  const [fsAllArticlesAdmin, setFsAllArticlesAdmin] = useState<Article[]>([]);
  const [fsNewCars, setFsNewCars] = useState<NewCar[]>([]);
  const [newCarReviews, setNewCarReviews] = useState<NewCarReview[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [allUsersAdmin, setAllUsersAdmin] = useState<UserProfile[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([]);
  const [dealerBranches, setDealerBranches] = useState<DealerBranch[]>([]);
  const [mySupportTickets, setMySupportTickets] = useState<SupportTicket[]>([]);
  const [allSupportTicketsAdmin, setAllSupportTicketsAdmin] = useState<SupportTicket[]>([]);
  const [homepageBanners, setHomepageBanners] = useState<HomepageBanner[]>([]);
  const [allHomepageBannersAdmin, setAllHomepageBannersAdmin] = useState<HomepageBanner[]>([]);
  const [fsMyPayments, setFsMyPayments] = useState<FeaturedPayment[]>([]);
  const [fsAdminPayments, setFsAdminPayments] = useState<FeaturedPayment[]>([]);
  const [serverMyPayments, setServerMyPayments] = useState<FeaturedPayment[]>([]);
  const [serverAdminPayments, setServerAdminPayments] = useState<FeaturedPayment[]>([]);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | 'reset'>('login');
  const [loginIntent, setLoginIntent] = useState<LoginRoleIntent | null>(null);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    setServerAuthTokenGetter(() => localToken);
  }, [localToken]);

  const user: AppAuthUser | null = useMemo(() => {
    if (localAccount) {
      return {
        uid: localAccount.id,
        displayName: localAccount.displayName,
        email: localAccount.email,
        photoURL: null,
        username: localAccount.username,
        authSource: 'credentials',
      };
    }
    if (firebaseUser) {
      return {
        uid: firebaseUser.uid,
        displayName: firebaseUser.displayName,
        email: firebaseUser.email,
        photoURL: firebaseUser.photoURL,
        authSource: 'firebase',
      };
    }
    return null;
  }, [localAccount, firebaseUser]);

  const userProfile: UserProfile | null = useMemo(() => {
    if (localAccount) {
      return {
        uid: localAccount.id,
        displayName: localAccount.displayName,
        email: localAccount.email,
        username: localAccount.username,
        phone: localAccount.phone,
        city: localAccount.city,
        role: localAccount.role,
        walletBalancePkr: localAccount.walletBalancePkr,
        canPostAds: localAccount.canPostAds && !localAccount.disabled,
        disabled: localAccount.disabled,
        createdAt: localAccount.createdAt,
        updatedAt: localAccount.updatedAt,
      };
    }
    return fsUserProfile;
  }, [localAccount, fsUserProfile]);

  const isBootstrapAdmin = Boolean(
    firebaseUser?.email && firebaseUser.emailVerified && firebaseUser.email === BOOTSTRAP_ADMIN_EMAIL
  );
  const isAdmin =
    isBootstrapAdmin ||
    hasAdminDoc ||
    userProfile?.role === 'admin' ||
    userProfile?.role === 'super_admin' ||
    localAccount?.role === 'admin' ||
    localAccount?.role === 'super_admin';

  const refreshServerMarketplace = async () => {
    try {
      const state = await fetchServerMarketplaceState();
      setServerMarketplace(state);
    } catch {
      // Offline / static-only fallback
    }
  };

  const refreshCurrentSession = async () => {
    if (!localToken) return;
    try {
      const session = await fetchCurrentSessionApi();
      if (session.account) {
        setLocalAccount(session.account);
      }
    } catch {
      // Ignore transient errors
    }
  };

  const refreshServerPayments = async () => {
    if (localToken || firebaseUser) {
      try {
        const myPayments = await fetchMyServerPaymentsApi();
        setServerMyPayments(myPayments);
      } catch {
        // Ignore if endpoint unavailable
      }
    } else {
      setServerMyPayments([]);
    }

    if (isAdmin) {
      try {
        const adminPayments = await fetchAdminServerPaymentsApi();
        setServerAdminPayments(adminPayments);
      } catch {
        // Ignore if endpoint unavailable
      }
    } else {
      setServerAdminPayments([]);
    }
  };

  const refreshAdminAccounts = async () => {
    if (!isAdmin) return;
    try {
      const accounts = await fetchAdminAccountsApi();
      setAllLocalAccountsAdmin(accounts);
    } catch {
      // Ignore if endpoint unavailable
    }
  };

  useEffect(() => {
    fetchAuthSetupStatus()
      .then((status) => setAuthSetupStatus(status))
      .catch(() => {});
    void refreshServerMarketplace();
  }, []);

  useEffect(() => {
    if (isAdmin) {
      void refreshAdminAccounts();
    } else {
      setAllLocalAccountsAdmin([]);
    }
    void refreshServerPayments();
  }, [isAdmin, localToken, firebaseUser]);

  useEffect(() => {
    if (!localToken) return;
    const onFocus = () => {
      void refreshCurrentSession();
      void refreshServerPayments();
      void refreshServerMarketplace();
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [localToken, isAdmin]);

  // 1. Auth State & User Profile Sync
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (!fbUser) {
        setFsUserProfile(null);
        setHasAdminDoc(false);
        setIsAuthReady(true);
        return;
      }

      try {
        const userRef = doc(db, 'users', fbUser.uid);
        const snap = await getDoc(userRef);
        const initialRole: UserRole =
          fbUser.email === BOOTSTRAP_ADMIN_EMAIL && fbUser.emailVerified ? 'super_admin' : 'buyer';

        if (!snap.exists()) {
          const newProfile: Record<string, any> = {
            uid: fbUser.uid,
            displayName: (fbUser.displayName || fbUser.email?.split('@')[0] || 'Move Wheels User').slice(0, 80),
            email: (fbUser.email || '').slice(0, 120),
            phone: '',
            city: 'Lahore',
            role: initialRole,
            walletBalancePkr: 0,
            canPostAds: true,
            photoURL: (fbUser.photoURL || '').slice(0, 500),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(userRef, newProfile);
          setFsUserProfile({ ...newProfile, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() } as UserProfile);
        } else {
          setFsUserProfile(snap.data() as UserProfile);
        }

        const adminSnap = await getDoc(doc(db, 'admins', fbUser.uid));
        setHasAdminDoc(adminSnap.exists());
      } catch (err) {
        console.warn('User profile sync notice:', err);
      } finally {
        setIsAuthReady(true);
      }
    });
    return () => unsub();
  }, []);

  // 2. Public Listeners (after auth check settles)
  useEffect(() => {
    if (!isAuthReady) return;
    setDataLoading(true);

    const unsubActiveVehicles = onSnapshot(
      query(collection(db, 'vehicles'), where('status', '==', 'active')),
      (snap) => {
        setFsActiveVehicles(snap.docs.map((d) => d.data() as Vehicle));
        setDataLoading(false);
      },
      (err) => {
        setDataLoading(false);
        console.warn('Active vehicles listener error:', err.message);
      }
    );

    const unsubDealers = onSnapshot(
      query(collection(db, 'dealers'), where('verificationStatus', '==', 'verified')),
      (snap) => setFsVerifiedDealers(snap.docs.map((d) => d.data() as Dealer)),
      (err) => console.warn('Dealers listener error:', err.message)
    );

    const unsubArticles = onSnapshot(
      query(collection(db, 'articles'), where('status', '==', 'published')),
      (snap) => setFsPublishedArticles(snap.docs.map((d) => d.data() as Article)),
      (err) => console.warn('Articles listener error:', err.message)
    );

    const unsubNewCars = onSnapshot(
      collection(db, 'newCars'),
      (snap) => setFsNewCars(snap.docs.map((d) => d.data() as NewCar)),
      (err) => console.warn('New cars listener error:', err.message)
    );

    const unsubReviews = onSnapshot(
      collection(db, 'newCarReviews'),
      (snap) => setNewCarReviews(snap.docs.map((d) => d.data() as NewCarReview)),
      (err) => console.warn('Reviews listener error:', err.message)
    );

    const unsubSettings = onSnapshot(
      doc(db, 'siteSettings', 'global'),
      (snap) => {
        if (snap.exists()) {
          setSiteSettings(snap.data() as SiteSettings);
        }
      },
      (err) => console.warn('Site settings listener error:', err.message)
    );

    const unsubBranches = onSnapshot(
      collection(db, 'dealerBranches'),
      (snap) => setDealerBranches(snap.docs.map((d) => d.data() as DealerBranch)),
      (err) => console.warn('Dealer branches listener error:', err.message)
    );

    const unsubBanners = onSnapshot(
      query(collection(db, 'homepageBanners'), where('active', '==', true)),
      (snap) => setHomepageBanners(snap.docs.map((d) => d.data() as HomepageBanner)),
      (err) => console.warn('Banners listener error:', err.message)
    );

    return () => {
      unsubActiveVehicles();
      unsubDealers();
      unsubArticles();
      unsubNewCars();
      unsubReviews();
      unsubSettings();
      unsubBranches();
      unsubBanners();
    };
  }, [isAuthReady]);

  // 3. Authenticated Firebase User Listeners
  useEffect(() => {
    if (!isAuthReady || !firebaseUser) {
      setFsMyVehicles([]);
      setFavorites([]);
      setSentInquiries([]);
      setReceivedInquiries([]);
      setFsMyDealers([]);
      setNotifications([]);
      setSavedSearches([]);
      setMySupportTickets([]);
      setFsMyPayments([]);
      return;
    }

    const unsubProfile = onSnapshot(
      doc(db, 'users', firebaseUser.uid),
      (snap) => {
        if (snap.exists()) setFsUserProfile(snap.data() as UserProfile);
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${firebaseUser.uid}`)
    );

    const unsubMyVeh = onSnapshot(
      query(collection(db, 'vehicles'), where('sellerId', '==', firebaseUser.uid)),
      (snap) => setFsMyVehicles(snap.docs.map((d) => d.data() as Vehicle)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'vehicles')
    );

    const unsubFavs = onSnapshot(
      query(collection(db, 'favorites'), where('userId', '==', firebaseUser.uid)),
      (snap) => setFavorites(snap.docs.map((d) => d.data() as Favorite)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'favorites')
    );

    const unsubSentInq = onSnapshot(
      query(collection(db, 'inquiries'), where('senderId', '==', firebaseUser.uid)),
      (snap) => setSentInquiries(snap.docs.map((d) => d.data() as Inquiry)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'inquiries')
    );

    const unsubRecInq = onSnapshot(
      query(collection(db, 'inquiries'), where('recipientId', '==', firebaseUser.uid)),
      (snap) => setReceivedInquiries(snap.docs.map((d) => d.data() as Inquiry)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'inquiries')
    );

    const unsubMyDealers = onSnapshot(
      query(collection(db, 'dealers'), where('ownerId', '==', firebaseUser.uid)),
      (snap) => setFsMyDealers(snap.docs.map((d) => d.data() as Dealer)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'dealers')
    );

    const unsubNotifications = onSnapshot(
      query(collection(db, 'notifications'), where('userId', '==', firebaseUser.uid)),
      (snap) => setNotifications(snap.docs.map((d) => d.data() as AppNotification)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'notifications')
    );

    const unsubSavedSearches = onSnapshot(
      query(collection(db, 'savedSearches'), where('userId', '==', firebaseUser.uid)),
      (snap) => setSavedSearches(snap.docs.map((d) => d.data() as SavedSearch)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'savedSearches')
    );

    const unsubMyTickets = onSnapshot(
      query(collection(db, 'supportTickets'), where('userId', '==', firebaseUser.uid)),
      (snap) => setMySupportTickets(snap.docs.map((d) => d.data() as SupportTicket)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'supportTickets')
    );

    const unsubMyPayments = onSnapshot(
      query(collection(db, 'featuredPayments'), where('userId', '==', firebaseUser.uid)),
      (snap) => setFsMyPayments(snap.docs.map((d) => d.data() as FeaturedPayment)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'featuredPayments')
    );

    return () => {
      unsubProfile();
      unsubMyVeh();
      unsubFavs();
      unsubSentInq();
      unsubRecInq();
      unsubMyDealers();
      unsubNotifications();
      unsubSavedSearches();
      unsubMyTickets();
      unsubMyPayments();
    };
  }, [isAuthReady, firebaseUser]);

  // 4. Admin-Only Listeners (only if verified bootstrap admin to comply with Pillar 8)
  useEffect(() => {
    if (!isAuthReady || !firebaseUser || !isBootstrapAdmin) {
      setFsAllVehiclesAdmin([]);
      setFsAllDealersAdmin([]);
      setFsAllArticlesAdmin([]);
      setReports([]);
      setAllUsersAdmin([]);
      setActivityLogs([]);
      setAllInquiriesAdmin([]);
      setAllSupportTicketsAdmin([]);
      setAllHomepageBannersAdmin([]);
      setFsAdminPayments([]);
      return;
    }

    const unsubAdminVehicles = onSnapshot(
      collection(db, 'vehicles'),
      (snap) => setFsAllVehiclesAdmin(snap.docs.map((d) => d.data() as Vehicle)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'vehicles')
    );

    const unsubAdminDealers = onSnapshot(
      collection(db, 'dealers'),
      (snap) => setFsAllDealersAdmin(snap.docs.map((d) => d.data() as Dealer)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'dealers')
    );

    const unsubAdminArticles = onSnapshot(
      collection(db, 'articles'),
      (snap) => setFsAllArticlesAdmin(snap.docs.map((d) => d.data() as Article)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'articles')
    );

    const unsubReports = onSnapshot(
      collection(db, 'reports'),
      (snap) => setReports(snap.docs.map((d) => d.data() as Report)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'reports')
    );

    const unsubUsers = onSnapshot(
      collection(db, 'users'),
      (snap) => setAllUsersAdmin(snap.docs.map((d) => d.data() as UserProfile)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'users')
    );

    const unsubLogs = onSnapshot(
      collection(db, 'activityLogs'),
      (snap) => setActivityLogs(snap.docs.map((d) => d.data() as ActivityLog)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'activityLogs')
    );

    const unsubInq = onSnapshot(
      collection(db, 'inquiries'),
      (snap) => setAllInquiriesAdmin(snap.docs.map((d) => d.data() as Inquiry)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'inquiries')
    );

    const unsubTicketsAdmin = onSnapshot(
      collection(db, 'supportTickets'),
      (snap) => setAllSupportTicketsAdmin(snap.docs.map((d) => d.data() as SupportTicket)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'supportTickets')
    );

    const unsubBannersAdmin = onSnapshot(
      collection(db, 'homepageBanners'),
      (snap) => setAllHomepageBannersAdmin(snap.docs.map((d) => d.data() as HomepageBanner)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'homepageBanners')
    );

    const unsubPaymentsAdmin = onSnapshot(
      collection(db, 'featuredPayments'),
      (snap) => setFsAdminPayments(snap.docs.map((d) => d.data() as FeaturedPayment)),
      (err) => handleFirestoreError(err, OperationType.LIST, 'featuredPayments')
    );

    return () => {
      unsubAdminVehicles();
      unsubAdminDealers();
      unsubAdminArticles();
      unsubReports();
      unsubUsers();
      unsubLogs();
      unsubInq();
      unsubTicketsAdmin();
      unsubBannersAdmin();
      unsubPaymentsAdmin();
    };
  }, [isAuthReady, firebaseUser, isBootstrapAdmin]);

  // Merge Firestore data + Server Marketplace Store + Seeded Sample data
  const vehicles = useMemo(() => {
    const deletedSet = new Set(serverMarketplace.deletedVehicleIds);
    const map = new Map<string, Vehicle>();
    for (const v of SEED_VEHICLES) map.set(v.id, v);
    for (const v of fsActiveVehicles) map.set(v.id, v);
    for (const v of serverMarketplace.vehicles) {
      if (v.status === 'active') map.set(v.id, v);
    }
    const result: Vehicle[] = [];
    for (const [id, veh] of map.entries()) {
      if (deletedSet.has(id)) continue;
      const overlay = serverMarketplace.overlays[id];
      const merged = overlay ? ({ ...veh, ...overlay } as Vehicle) : veh;
      if (merged.status === 'active') {
        result.push(merged);
      }
    }
    return result;
  }, [fsActiveVehicles, serverMarketplace]);

  const myVehicles = useMemo(() => {
    if (!user) return [];
    const deletedSet = new Set(serverMarketplace.deletedVehicleIds);
    const map = new Map<string, Vehicle>();
    for (const v of fsMyVehicles) map.set(v.id, v);
    for (const v of serverMarketplace.vehicles) {
      if (v.sellerId === user.uid) map.set(v.id, v);
    }
    const result: Vehicle[] = [];
    for (const [id, veh] of map.entries()) {
      if (deletedSet.has(id)) continue;
      const overlay = serverMarketplace.overlays[id];
      result.push(overlay ? ({ ...veh, ...overlay } as Vehicle) : veh);
    }
    return result;
  }, [fsMyVehicles, serverMarketplace, user]);

  const dealers = useMemo(() => {
    const map = new Map<string, Dealer>();
    for (const d of SEED_DEALERS) map.set(d.id, d);
    for (const d of fsVerifiedDealers) map.set(d.id, d);
    return Array.from(map.values());
  }, [fsVerifiedDealers]);

  const articles = useMemo(() => {
    const map = new Map<string, Article>();
    for (const a of SEED_ARTICLES) map.set(a.id, a);
    for (const a of fsPublishedArticles) map.set(a.id, a);
    return Array.from(map.values());
  }, [fsPublishedArticles]);

  const newCars = useMemo(() => {
    const map = new Map<string, NewCar>();
    for (const c of SEED_NEW_CARS) map.set(c.id, c);
    for (const c of fsNewCars) map.set(c.id, c);
    return Array.from(map.values());
  }, [fsNewCars]);

  const myDealer = fsMyDealers[0] || null;
  const isDealer = Boolean(myDealer || userProfile?.role === 'dealer' || localAccount?.role === 'dealer');

  const inquiries = useMemo(() => {
    const map = new Map<string, Inquiry>();
    for (const i of sentInquiries) map.set(i.id, i);
    for (const i of receivedInquiries) map.set(i.id, i);
    for (const i of allInquiriesAdmin) map.set(i.id, i);
    return Array.from(map.values());
  }, [sentInquiries, receivedInquiries, allInquiriesAdmin]);

  const supportTickets = useMemo(() => {
    const map = new Map<string, SupportTicket>();
    for (const t of mySupportTickets) map.set(t.id, t);
    for (const t of allSupportTicketsAdmin) map.set(t.id, t);
    return Array.from(map.values());
  }, [mySupportTickets, allSupportTicketsAdmin]);

  const createNotification = async (payload: {
    userId: string;
    type: NotificationType;
    title: string;
    message: string;
    linkPage?: string;
    linkId?: string;
  }) => {
    if (!firebaseUser || !payload.userId) return;
    const id = generateId('notif');
    try {
      await setDoc(doc(db, 'notifications', id), {
        id,
        userId: payload.userId.slice(0, 128),
        type: payload.type,
        title: payload.title.slice(0, 120),
        message: payload.message.slice(0, 400),
        linkPage: (payload.linkPage || '').slice(0, 40),
        linkId: (payload.linkId || '').slice(0, 128),
        read: false,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      console.warn('Notification create notice:', err);
    }
  };

  const writeAuditLog = async (action: string, targetType: string, targetId: string, details: string) => {
    if (!firebaseUser || !isAdmin) return;
    const id = generateId('log');
    try {
      await setDoc(doc(db, 'activityLogs', id), {
        id,
        actorId: firebaseUser.uid,
        actorEmail: (firebaseUser.email || 'admin@movewheels.pk').slice(0, 120),
        action: action.slice(0, 80),
        targetType: targetType.slice(0, 40),
        targetId: targetId.slice(0, 128),
        details: details.slice(0, 400),
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      console.warn('Audit log write notice:', err);
    }
  };

  // --- Auth Actions ---
  const signInWithGoogle = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      setLocalAccount(null);
      setLocalToken(null);
      await signInWithPopup(auth, googleProvider);
      setAuthModalOpen(false);
    } catch (err: any) {
      setAuthError(err?.message || 'Google Sign-In failed. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const signInWithRole = async (intent: LoginRoleIntent) => {
    setLoginIntent(intent);
    await signInWithGoogle();
  };

  const registerWithCredentials: FirebaseContextValue['registerWithCredentials'] = async (payload) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const res = await registerAccountApi(payload);
      if (firebaseUser) {
        await firebaseSignOut(auth);
      }
      setLocalAccount(res.account);
      setLocalToken(res.token);
      setAuthModalOpen(false);
      await refreshServerMarketplace();
      return {
        emailDelivered: Boolean(res.emailDelivery?.delivered),
        emailMode: res.emailDelivery?.mode,
      };
    } catch (err: any) {
      setAuthError(err?.message || 'Registration failed.');
      throw err;
    } finally {
      setAuthLoading(false);
    }
  };

  const loginWithCredentials: FirebaseContextValue['loginWithCredentials'] = async (payload) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const res = await loginAccountApi(payload);
      if (firebaseUser) {
        await firebaseSignOut(auth);
      }
      setLocalAccount(res.account);
      setLocalToken(res.token);
      setAuthModalOpen(false);
      await refreshServerMarketplace();
    } catch (err: any) {
      setAuthError(err?.message || 'Invalid username or password.');
      throw err;
    } finally {
      setAuthLoading(false);
    }
  };

  const forgotPassword: FirebaseContextValue['forgotPassword'] = async (usernameOrEmail) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      return await forgotPasswordApi({ usernameOrEmail });
    } catch (err: any) {
      setAuthError(err?.message || 'Could not request password reset.');
      throw err;
    } finally {
      setAuthLoading(false);
    }
  };

  const resetPassword: FirebaseContextValue['resetPassword'] = async (payload) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const res = await resetPasswordApi(payload);
      return { emailMode: res.emailDelivery?.mode || 'development-fallback' };
    } catch (err: any) {
      setAuthError(err?.message || 'Could not reset password.');
      throw err;
    } finally {
      setAuthLoading(false);
    }
  };

  const setupInitialAdminCredentials: FirebaseContextValue['setupInitialAdminCredentials'] = async (
    password,
    username
  ) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const res = await setupInitialAdminApi({ password, username });
      if (firebaseUser) {
        await firebaseSignOut(auth);
      }
      setLocalAccount(res.account);
      setLocalToken(res.token);
      setAuthSetupStatus((prev) => ({ ...prev, adminConfigured: true }));
      setAuthModalOpen(false);
      await refreshServerMarketplace();
    } catch (err: any) {
      setAuthError(err?.message || 'Could not initialize administrator credentials.');
      throw err;
    } finally {
      setAuthLoading(false);
    }
  };

  const createAccountAsAdmin: FirebaseContextValue['createAccountAsAdmin'] = async (payload) => {
    if (!isAdmin) throw new Error('Admin privilege required.');
    await createAdminAccountApi(payload);
    await refreshAdminAccounts();
  };

  const updateLocalAccountAsAdmin: FirebaseContextValue['updateLocalAccountAsAdmin'] = async (
    accountId,
    updates
  ) => {
    if (!isAdmin) throw new Error('Admin privilege required.');
    const updated = await updateAdminAccountApi(accountId, updates);
    setAllLocalAccountsAdmin((prev) =>
      prev.map((acc) => (acc.id === updated.id ? updated : acc))
    );
  };

  const signOut = async () => {
    setLoginIntent(null);
    setLocalAccount(null);
    setLocalToken(null);
    setAuthError(null);
    if (firebaseUser) {
      await firebaseSignOut(auth);
    }
  };

  const updateMyProfile = async (updates: { displayName: string; phone: string; city: string }) => {
    if (!user) throw new Error('Please sign in first.');
    if (!firebaseUser) {
      setLocalAccount((prev) =>
        prev
          ? {
              ...prev,
              displayName: updates.displayName.trim().slice(0, 80),
              phone: normalizePakistanPhone(updates.phone).slice(0, 24),
              city: updates.city.trim().slice(0, 40),
            }
          : prev
      );
      return;
    }
    const path = `users/${firebaseUser.uid}`;
    try {
      await updateDoc(doc(db, 'users', firebaseUser.uid), {
        displayName: updates.displayName.trim().slice(0, 80),
        phone: normalizePakistanPhone(updates.phone).slice(0, 24),
        city: updates.city.trim().slice(0, 40),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  // --- Vehicle Actions ---
  const saveVehicleAd: FirebaseContextValue['saveVehicleAd'] = async (payload, existingId) => {
    if (!user) throw new Error('Please log in before posting a vehicle advertisement.');
    if (userProfile?.disabled) {
      throw new Error('Your username and password have been disabled by the administrator.');
    }

    const cleanImages = (payload.images || []).slice(0, 10).map((img) => img.slice(0, 490000));
    const cleanPhone = normalizePakistanPhone(payload.sellerPhone).slice(0, 24);
    const verifiedDealerId = myDealer?.verificationStatus === 'verified' ? myDealer.id : '';

    if (user.authSource === 'credentials' || !firebaseUser) {
      if (existingId) {
        await patchServerVehicleApi(existingId, {
          title: payload.title.trim().slice(0, 120),
          make: payload.make.trim().slice(0, 40),
          model: payload.model.trim().slice(0, 50),
          variant: (payload.variant || '').trim().slice(0, 60),
          year: Math.round(payload.year),
          regYear: Math.round(payload.regYear),
          pricePkr: Math.round(payload.pricePkr),
          negotiable: Boolean(payload.negotiable),
          mileageKm: Math.round(payload.mileageKm),
          engineCc: Math.round(payload.engineCc),
          transmission: payload.transmission,
          fuelType: payload.fuelType,
          bodyType: payload.bodyType,
          assembly: payload.assembly,
          color: payload.color.trim().slice(0, 30),
          city: payload.city.trim().slice(0, 40),
          regCity: payload.regCity.trim().slice(0, 40),
          description: payload.description.trim().slice(0, 2500),
          images: cleanImages,
          condition: payload.condition,
          status: payload.status === 'draft' ? 'draft' : isAdmin ? 'active' : 'active',
          sellerName: payload.sellerName.trim().slice(0, 80),
          sellerPhone: cleanPhone,
        });
        await refreshServerMarketplace();
        return existingId;
      }

      const saved = await saveServerVehicleApi({
        title: payload.title.trim().slice(0, 120),
        make: payload.make.trim().slice(0, 40),
        model: payload.model.trim().slice(0, 50),
        variant: (payload.variant || '').trim().slice(0, 60),
        year: Math.round(payload.year),
        regYear: Math.round(payload.regYear),
        pricePkr: Math.round(payload.pricePkr),
        negotiable: Boolean(payload.negotiable),
        mileageKm: Math.round(payload.mileageKm),
        engineCc: Math.round(payload.engineCc),
        transmission: payload.transmission,
        fuelType: payload.fuelType,
        bodyType: payload.bodyType,
        assembly: payload.assembly,
        color: payload.color.trim().slice(0, 30),
        city: payload.city.trim().slice(0, 40),
        regCity: payload.regCity.trim().slice(0, 40),
        description: payload.description.trim().slice(0, 2500),
        images: cleanImages,
        condition: payload.condition,
        status: payload.status === 'draft' ? 'draft' : 'active',
        sellerName: payload.sellerName.trim().slice(0, 80),
        sellerPhone: cleanPhone,
        sellerType: isDealer ? 'dealer' : 'individual',
      });
      await refreshServerMarketplace();
      return saved.id;
    }

    const id = existingId || generateId('veh');
    const path = `vehicles/${id}`;

    try {
      if (existingId) {
        const existingSnap = await getDoc(doc(db, 'vehicles', existingId));
        if (!existingSnap.exists()) throw new Error('Vehicle listing not found.');
        await updateDoc(doc(db, 'vehicles', existingId), {
          title: payload.title.trim().slice(0, 120),
          make: payload.make.trim().slice(0, 40),
          model: payload.model.trim().slice(0, 50),
          variant: (payload.variant || '').trim().slice(0, 60),
          year: Math.round(payload.year),
          regYear: Math.round(payload.regYear),
          pricePkr: Math.round(payload.pricePkr),
          negotiable: Boolean(payload.negotiable),
          mileageKm: Math.round(payload.mileageKm),
          engineCc: Math.round(payload.engineCc),
          transmission: payload.transmission,
          fuelType: payload.fuelType,
          bodyType: payload.bodyType,
          assembly: payload.assembly,
          color: payload.color.trim().slice(0, 30),
          city: payload.city.trim().slice(0, 40),
          regCity: payload.regCity.trim().slice(0, 40),
          description: payload.description.trim().slice(0, 2500),
          images: cleanImages,
          condition: payload.condition,
          status: payload.status === 'draft' ? 'draft' : isAdmin ? 'active' : 'pending',
          sellerName: payload.sellerName.trim().slice(0, 80),
          sellerPhone: cleanPhone,
          updatedAt: serverTimestamp(),
        });
      } else {
        const docData: Record<string, any> = {
          id,
          sellerId: user.uid,
          sellerName: payload.sellerName.trim().slice(0, 80),
          sellerType: verifiedDealerId ? 'dealer' : 'individual',
          sellerPhone: cleanPhone,
          sellerVerified: Boolean(verifiedDealerId || isAdmin),
          title: payload.title.trim().slice(0, 120),
          make: payload.make.trim().slice(0, 40),
          model: payload.model.trim().slice(0, 50),
          variant: (payload.variant || '').trim().slice(0, 60),
          year: Math.round(payload.year),
          regYear: Math.round(payload.regYear),
          pricePkr: Math.round(payload.pricePkr),
          negotiable: Boolean(payload.negotiable),
          mileageKm: Math.round(payload.mileageKm),
          engineCc: Math.round(payload.engineCc),
          transmission: payload.transmission,
          fuelType: payload.fuelType,
          bodyType: payload.bodyType,
          assembly: payload.assembly,
          color: payload.color.trim().slice(0, 30),
          city: payload.city.trim().slice(0, 40),
          regCity: payload.regCity.trim().slice(0, 40),
          description: payload.description.trim().slice(0, 2500),
          images: cleanImages,
          condition: payload.condition,
          status: payload.status === 'draft' ? 'draft' : isAdmin ? 'active' : 'pending',
          isFeatured: false,
          viewsCount: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (verifiedDealerId) {
          docData.dealerId = verifiedDealerId;
        }
        await setDoc(doc(db, 'vehicles', id), docData);
        await createNotification({
          userId: user.uid,
          type: 'listing_submitted',
          title: 'Vehicle Ad Submitted',
          message: `Your listing "${payload.title.trim()}" has been saved and queued for review.`,
          linkPage: 'dashboard',
          linkId: id,
        });
        if (user.email) {
          void dispatchEmailNotification({
            type: 'listing_submitted',
            recipientEmail: user.email,
            recipientName: payload.sellerName.trim(),
            subject: `Ad Submitted: ${payload.title.trim()}`,
            message: `Your vehicle advertisement for ${payload.title.trim()} (${payload.city}) has been submitted to Move Wheels.`,
          });
        }
      }
      return id;
    } catch (err) {
      handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
    }
  };

  const ensureVehicleMaterialized = async (vehicleId: string) => {
    const ref = doc(db, 'vehicles', vehicleId);
    const snap = await getDoc(ref);
    if (snap.exists()) return snap.data() as Vehicle;
    const seeded = SEED_VEHICLES.find((v) => v.id === vehicleId);
    if (!seeded) return null;
    const { isSeededSample: _ignored, createdAt: _c, updatedAt: _u, ...rest } = seeded;
    await setDoc(ref, {
      ...rest,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return seeded;
  };

  const updateVehicleStatus = async (vehicleId: string, status: VehicleStatus, rejectionReason?: string) => {
    if (!user) throw new Error('Authentication required.');
    if (user.authSource === 'credentials' || !firebaseUser) {
      await patchServerVehicleApi(vehicleId, {
        status,
        ...(rejectionReason !== undefined ? { rejectionReason: rejectionReason.slice(0, 300) } : {}),
      });
      await refreshServerMarketplace();
      return;
    }

    const path = `vehicles/${vehicleId}`;
    try {
      let targetData: Vehicle | null = null;
      const targetSnap = await getDoc(doc(db, 'vehicles', vehicleId));
      if (targetSnap.exists()) {
        targetData = targetSnap.data() as Vehicle;
      } else if (isAdmin) {
        targetData = await ensureVehicleMaterialized(vehicleId);
      }
      const updatePayload: Record<string, any> = {
        status,
        updatedAt: serverTimestamp(),
      };
      if (rejectionReason !== undefined) {
        updatePayload.rejectionReason = rejectionReason.slice(0, 300);
      }
      await updateDoc(doc(db, 'vehicles', vehicleId), updatePayload);
      if (isAdmin) {
        await writeAuditLog(`VEHICLE_${status.toUpperCase()}`, 'vehicle', vehicleId, rejectionReason || `Updated vehicle status to ${status}`);
        if (targetData && !targetData.sellerId.startsWith('seed_') && (status === 'active' || status === 'rejected')) {
          await createNotification({
            userId: targetData.sellerId,
            type: status === 'active' ? 'listing_approved' : 'listing_rejected',
            title: status === 'active' ? 'Listing Approved & Live' : 'Listing Needs Attention',
            message:
              status === 'active'
                ? `Your car "${targetData.title}" is now live on Move Wheels.`
                : `Your listing "${targetData.title}" was rejected: ${rejectionReason || 'Please review details.'}`,
            linkPage: 'dashboard',
            linkId: vehicleId,
          });
        }
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const toggleVehicleFeatured = async (vehicleId: string, isFeatured: boolean) => {
    if (!isAdmin) throw new Error('Admin privilege required.');
    if (user?.authSource === 'credentials' || !firebaseUser) {
      await patchServerVehicleApi(vehicleId, {
        isFeatured,
        featuredStatus: isFeatured ? 'featured' : 'none',
      });
      await refreshServerMarketplace();
      return;
    }

    const path = `vehicles/${vehicleId}`;
    try {
      await ensureVehicleMaterialized(vehicleId);
      await updateDoc(doc(db, 'vehicles', vehicleId), {
        isFeatured,
        featuredStatus: isFeatured ? 'featured' : 'none',
        updatedAt: serverTimestamp(),
      });
      await writeAuditLog(isFeatured ? 'FEATURE_VEHICLE' : 'UNFEATURE_VEHICLE', 'vehicle', vehicleId, `Set featured=${isFeatured}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const adminModifyAndAssignVehicle: FirebaseContextValue['adminModifyAndAssignVehicle'] = async (
    vehicleId,
    updates
  ) => {
    if (!user || !isAdmin) throw new Error('Admin privilege required.');
    if (user.authSource === 'credentials' || !firebaseUser) {
      await patchServerVehicleApi(vehicleId, {
        title: updates.title.trim().slice(0, 120),
        make: updates.make.trim().slice(0, 40),
        model: updates.model.trim().slice(0, 50),
        variant: (updates.variant || '').trim().slice(0, 60),
        year: Math.round(updates.year),
        pricePkr: Math.round(updates.pricePkr),
        city: updates.city.trim().slice(0, 40),
        mileageKm: Math.round(updates.mileageKm),
        description: updates.description.trim().slice(0, 2500),
        status: updates.status,
        isFeatured: Boolean(updates.isFeatured),
        featuredStatus: updates.isFeatured ? 'featured' : 'none',
        sellerId: updates.sellerId.trim().slice(0, 128),
        sellerName: updates.sellerName.trim().slice(0, 80),
        sellerPhone: normalizePakistanPhone(updates.sellerPhone).slice(0, 24),
        sellerType: updates.sellerType,
        dealerId: (updates.dealerId || '').trim().slice(0, 128),
        assignedNote: (updates.assignedNote || '').trim().slice(0, 200),
      });
      await refreshServerMarketplace();
      return;
    }

    const path = `vehicles/${vehicleId}`;
    try {
      await ensureVehicleMaterialized(vehicleId);
      const payload: Record<string, any> = {
        title: updates.title.trim().slice(0, 120),
        make: updates.make.trim().slice(0, 40),
        model: updates.model.trim().slice(0, 50),
        variant: (updates.variant || '').trim().slice(0, 60),
        year: Math.round(updates.year),
        pricePkr: Math.round(updates.pricePkr),
        city: updates.city.trim().slice(0, 40),
        mileageKm: Math.round(updates.mileageKm),
        description: updates.description.trim().slice(0, 2500),
        status: updates.status,
        isFeatured: Boolean(updates.isFeatured),
        featuredStatus: updates.isFeatured ? 'featured' : 'none',
        sellerId: updates.sellerId.trim().slice(0, 128),
        sellerName: updates.sellerName.trim().slice(0, 80),
        sellerPhone: normalizePakistanPhone(updates.sellerPhone).slice(0, 24),
        sellerType: updates.sellerType,
        dealerId: (updates.dealerId || '').trim().slice(0, 128),
        assignedBy: user.uid,
        assignedNote: (updates.assignedNote || '').trim().slice(0, 200),
        updatedAt: serverTimestamp(),
      };
      await updateDoc(doc(db, 'vehicles', vehicleId), payload);
      await writeAuditLog(
        'MODIFY_ASSIGN_VEHICLE',
        'vehicle',
        vehicleId,
        `Modified/assigned "${payload.title}" to ${payload.sellerName} (${payload.sellerType}), status=${payload.status}, featured=${payload.isFeatured}`
      );
      if (payload.sellerId && !payload.sellerId.startsWith('seed_') && payload.sellerId !== user.uid) {
        await createNotification({
          userId: payload.sellerId,
          type: 'system',
          title: 'Ad Updated / Assigned by Admin',
          message: `Administrator updated or assigned "${payload.title}" (${payload.status.toUpperCase()}).`,
          linkPage: 'dashboard',
          linkId: vehicleId,
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const deleteVehicleAd = async (vehicleId: string) => {
    if (!user) throw new Error('Authentication required.');
    if (user.authSource === 'credentials' || !firebaseUser) {
      await deleteServerVehicleApi(vehicleId);
      await refreshServerMarketplace();
      return;
    }

    const path = `vehicles/${vehicleId}`;
    try {
      const snap = await getDoc(doc(db, 'vehicles', vehicleId));
      if (snap.exists()) {
        await deleteDoc(doc(db, 'vehicles', vehicleId));
      }
      if (isAdmin || serverMarketplace.vehicles.some((v) => v.id === vehicleId)) {
        try {
          await deleteServerVehicleApi(vehicleId);
          await refreshServerMarketplace();
        } catch {
          // Ignore if non-server listing
        }
      }
      if (isAdmin) await writeAuditLog('DELETE_VEHICLE', 'vehicle', vehicleId, 'Deleted listing');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  // --- Favorites ---
  const toggleFavorite = async (vehicle: Vehicle): Promise<boolean> => {
    if (!user) throw new Error('Sign in first to save cars to your shortlist.');
    if (!firebaseUser) {
      throw new Error('Saving Favorites requires signing in with Google.');
    }
    const favId = `${user.uid}_${vehicle.id}`.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
    const existing = favorites.find((f) => f.vehicleId === vehicle.id || f.id === favId);
    const path = `favorites/${favId}`;
    try {
      if (existing) {
        await deleteDoc(doc(db, 'favorites', existing.id));
        return false;
      } else {
        await setDoc(doc(db, 'favorites', favId), {
          id: favId,
          userId: user.uid,
          vehicleId: vehicle.id,
          vehicleTitle: vehicle.title.slice(0, 120),
          pricePkr: Math.round(vehicle.pricePkr),
          city: vehicle.city.slice(0, 40),
          year: Math.round(vehicle.year),
          image: (vehicle.images[0] || '').slice(0, 500),
          createdAt: serverTimestamp(),
        });
        return true;
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  // --- Inquiries ---
  const sendInquiry: FirebaseContextValue['sendInquiry'] = async (payload) => {
    if (!user) throw new Error('Please sign in first to message the seller.');
    if (!firebaseUser) {
      throw new Error('Sending direct buyer inquiries requires signing in with Google.');
    }
    const id = generateId('inq');
    const path = `inquiries/${id}`;
    try {
      await setDoc(doc(db, 'inquiries', id), {
        id,
        vehicleId: payload.vehicleId,
        vehicleTitle: payload.vehicleTitle.slice(0, 120),
        senderId: user.uid,
        senderName: payload.senderName.trim().slice(0, 80),
        senderPhone: normalizePakistanPhone(payload.senderPhone).slice(0, 24),
        senderEmail: payload.senderEmail.trim().slice(0, 120),
        recipientId: payload.recipientId,
        message: payload.message.trim().slice(0, 1000),
        status: 'unread',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      if (payload.recipientId && !payload.recipientId.startsWith('seed_')) {
        await createNotification({
          userId: payload.recipientId,
          type: 'buyer_inquiry',
          title: `New Inquiry: ${payload.vehicleTitle.slice(0, 60)}`,
          message: `${payload.senderName.trim()} sent a message: "${payload.message.trim().slice(0, 120)}"`,
          linkPage: 'dashboard',
          linkId: id,
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const replyToInquiry = async (inquiryId: string, replyText: string, status: 'replied' | 'closed') => {
    if (!user) throw new Error('Authentication required.');
    const path = `inquiries/${inquiryId}`;
    try {
      await updateDoc(doc(db, 'inquiries', inquiryId), {
        replyText: replyText.trim().slice(0, 1000),
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  // --- Dealers ---
  const registerDealer: FirebaseContextValue['registerDealer'] = async (payload) => {
    if (!user) throw new Error('Sign in first to register a showroom.');
    if (!firebaseUser) {
      throw new Error('Showroom verification application requires signing in with Google.');
    }
    const id = myDealer?.id || `dealer_${user.uid}`.slice(0, 128);
    const path = `dealers/${id}`;
    try {
      if (myDealer) {
        await updateDoc(doc(db, 'dealers', id), {
          showroomName: payload.showroomName.trim().slice(0, 100),
          city: payload.city.trim().slice(0, 40),
          address: payload.address.trim().slice(0, 200),
          phone: normalizePakistanPhone(payload.phone).slice(0, 24),
          whatsapp: normalizePakistanPhone(payload.whatsapp).slice(0, 24),
          email: payload.email.trim().slice(0, 120),
          description: payload.description.trim().slice(0, 1200),
          establishedYear: Math.round(payload.establishedYear),
          specialties: payload.specialties.slice(0, 6),
          subscriptionTier: payload.subscriptionTier,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, 'dealers', id), {
          id,
          ownerId: user.uid,
          showroomName: payload.showroomName.trim().slice(0, 100),
          city: payload.city.trim().slice(0, 40),
          address: payload.address.trim().slice(0, 200),
          phone: normalizePakistanPhone(payload.phone).slice(0, 24),
          whatsapp: normalizePakistanPhone(payload.whatsapp).slice(0, 24),
          email: payload.email.trim().slice(0, 120),
          description: payload.description.trim().slice(0, 1200),
          establishedYear: Math.round(payload.establishedYear),
          specialties: payload.specialties.slice(0, 6),
          subscriptionTier: payload.subscriptionTier,
          verificationStatus: isAdmin ? 'verified' : 'pending',
          rating: 5,
          totalSales: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      handleFirestoreError(err, myDealer ? OperationType.UPDATE : OperationType.CREATE, path);
    }
  };

  const verifyDealer = async (dealerId: string, status: 'verified' | 'rejected') => {
    if (!isAdmin) throw new Error('Admin privilege required.');
    const path = `dealers/${dealerId}`;
    try {
      const dealerSnap = await getDoc(doc(db, 'dealers', dealerId));
      const dealerData = dealerSnap.exists() ? (dealerSnap.data() as Dealer) : null;
      await updateDoc(doc(db, 'dealers', dealerId), {
        verificationStatus: status,
        updatedAt: serverTimestamp(),
      });
      if (status === 'verified' && dealerData?.ownerId) {
        const ownerSnap = await getDoc(doc(db, 'users', dealerData.ownerId));
        if (ownerSnap.exists()) {
          const ownerRole = ownerSnap.data().role;
          if (ownerRole !== 'admin' && ownerRole !== 'super_admin') {
            await updateDoc(doc(db, 'users', dealerData.ownerId), {
              role: 'dealer',
              updatedAt: serverTimestamp(),
            });
          }
        }
      }
      await writeAuditLog(`DEALER_${status.toUpperCase()}`, 'dealer', dealerId, `Dealer marked as ${status}`);
      if (dealerData) {
        await createNotification({
          userId: dealerData.ownerId,
          type: 'dealer_verification',
          title: status === 'verified' ? 'Showroom Verified' : 'Showroom Application Update',
          message:
            status === 'verified'
              ? `${dealerData.showroomName} is now a verified Move Wheels dealership.`
              : `${dealerData.showroomName} verification requires updates before approval.`,
          linkPage: 'dealer-portal',
          linkId: dealerId,
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  // --- Reports ---
  const submitReport: FirebaseContextValue['submitReport'] = async (payload) => {
    if (!user) throw new Error('Sign in first to report a listing.');
    if (!firebaseUser) {
      throw new Error('Submitting listing reports requires signing in with Google.');
    }
    const id = generateId('rep');
    const path = `reports/${id}`;
    try {
      await setDoc(doc(db, 'reports', id), {
        id,
        vehicleId: payload.vehicleId,
        vehicleTitle: payload.vehicleTitle.slice(0, 120),
        reporterId: user.uid,
        reason: payload.reason.slice(0, 80),
        details: payload.details.trim().slice(0, 800),
        status: 'open',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const resolveReport = async (reportId: string, status: 'resolved' | 'dismissed') => {
    if (!isAdmin) throw new Error('Admin privilege required.');
    const path = `reports/${reportId}`;
    try {
      await updateDoc(doc(db, 'reports', reportId), {
        status,
        updatedAt: serverTimestamp(),
      });
      await writeAuditLog(`REPORT_${status.toUpperCase()}`, 'report', reportId, `Report marked ${status}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  // --- Articles ---
  const saveArticle: FirebaseContextValue['saveArticle'] = async (payload, existingId) => {
    if (!user || !isAdmin) throw new Error('Admin privilege required.');
    const id = existingId || generateId('art');
    const path = `articles/${id}`;
    try {
      if (existingId) {
        await updateDoc(doc(db, 'articles', existingId), {
          ...payload,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, 'articles', id), {
          ...payload,
          id,
          authorId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await writeAuditLog(existingId ? 'UPDATE_ARTICLE' : 'CREATE_ARTICLE', 'article', id, payload.title);
    } catch (err) {
      handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
    }
  };

  const deleteArticle = async (articleId: string) => {
    if (!isAdmin) throw new Error('Admin privilege required.');
    const path = `articles/${articleId}`;
    try {
      await deleteDoc(doc(db, 'articles', articleId));
      await writeAuditLog('DELETE_ARTICLE', 'article', articleId, 'Deleted article');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  // --- New Cars & Reviews ---
  const saveNewCar: FirebaseContextValue['saveNewCar'] = async (payload, existingId) => {
    if (!isAdmin) throw new Error('Admin privilege required.');
    const id = existingId || generateId('newcar');
    const path = `newCars/${id}`;
    const cleanSafety = (payload.safetyFeatures || []).map((s) => s.trim()).filter(Boolean).slice(0, 12);
    const cleanPros = (payload.pros || []).map((s) => s.trim()).filter(Boolean).slice(0, 6);
    const cleanCons = (payload.cons || []).map((s) => s.trim()).filter(Boolean).slice(0, 6);
    const cleanDoc = {
      make: payload.make.trim().slice(0, 40),
      model: payload.model.trim().slice(0, 50),
      variant: payload.variant.trim().slice(0, 60),
      year: Math.min(2027, Math.max(2020, Math.round(payload.year))),
      pricePkr: Math.max(500000, Math.round(payload.pricePkr)),
      bodyType: payload.bodyType.trim().slice(0, 30),
      fuelType: payload.fuelType.trim().slice(0, 30),
      transmission: payload.transmission.trim().slice(0, 30),
      engineCc: Math.max(0, Math.round(payload.engineCc)),
      horsepower: payload.horsepower.trim().slice(0, 40) || '140 hp',
      torqueNm: payload.torqueNm.trim().slice(0, 40) || '185 Nm',
      fuelEconomyKmpl: payload.fuelEconomyKmpl.trim().slice(0, 30) || '14 km/l',
      groundClearanceMm: Math.max(50, Math.round(payload.groundClearanceMm || 170)),
      airbags: Math.min(14, Math.max(0, Math.round(payload.airbags ?? 2))),
      warranty: payload.warranty.trim().slice(0, 80) || '3 Years / 100,000 km',
      infotainment: payload.infotainment.trim().slice(0, 120) || '9-inch Touchscreen',
      dimensions: payload.dimensions.trim().slice(0, 100) || '4550 x 1780 x 1490 mm',
      safetyFeatures: cleanSafety.length ? cleanSafety : ['Dual Airbags', 'ABS + EBD'],
      pros: cleanPros.length ? cleanPros : ['Strong Pakistani resale'],
      cons: cleanCons.length ? cleanCons : ['Standard base trim equipment'],
      availability: payload.availability || 'Available',
      image: payload.image.trim().slice(0, 500),
    };

    try {
      const existingSnap = await getDoc(doc(db, 'newCars', id));
      if (existingId && existingSnap.exists()) {
        await updateDoc(doc(db, 'newCars', id), {
          ...cleanDoc,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, 'newCars', id), {
          ...cleanDoc,
          id,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await writeAuditLog(existingId ? 'UPDATE_NEW_CAR' : 'CREATE_NEW_CAR', 'newCar', id, `${cleanDoc.make} ${cleanDoc.model} ${cleanDoc.variant}`);
    } catch (err) {
      handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
    }
  };

  const deleteNewCar = async (carId: string) => {
    if (!isAdmin) throw new Error('Admin privilege required.');
    const path = `newCars/${carId}`;
    try {
      await deleteDoc(doc(db, 'newCars', carId));
      await writeAuditLog('DELETE_NEW_CAR', 'newCar', carId, 'Deleted new car catalog entry');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const submitNewCarReview: FirebaseContextValue['submitNewCarReview'] = async (payload) => {
    if (!user) throw new Error('Please sign in first to submit a car review.');
    if (!firebaseUser) {
      throw new Error('Submitting car reviews requires signing in with Google.');
    }
    const id = generateId('rev');
    const path = `newCarReviews/${id}`;
    try {
      await setDoc(doc(db, 'newCarReviews', id), {
        id,
        carId: payload.carId,
        userId: user.uid,
        userName: (userProfile?.displayName || user.displayName || 'Verified Owner').slice(0, 80),
        rating: Math.min(5, Math.max(1, Math.round(payload.rating))),
        title: payload.title.trim().slice(0, 100),
        comment: payload.comment.trim().slice(0, 800),
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  // --- Admin Governance ---
  const updateUserRoleAdmin = async (uid: string, role: UserRole) => {
    if (!isAdmin) throw new Error('Admin privilege required.');
    const path = `users/${uid}`;
    try {
      await updateDoc(doc(db, 'users', uid), {
        role,
        updatedAt: serverTimestamp(),
      });
      await writeAuditLog('UPDATE_USER_ROLE', 'user', uid, `Changed user role to ${role}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const adminUpdateUserGovernance: FirebaseContextValue['adminUpdateUserGovernance'] = async (
    uid,
    updates
  ) => {
    if (!isAdmin) throw new Error('Admin privilege required.');
    const path = `users/${uid}`;
    try {
      const payload: Record<string, any> = { updatedAt: serverTimestamp() };
      if (updates.role !== undefined) payload.role = updates.role;
      if (updates.canPostAds !== undefined) payload.canPostAds = Boolean(updates.canPostAds);
      if (updates.walletBalancePkr !== undefined) {
        payload.walletBalancePkr = Math.max(0, Math.round(updates.walletBalancePkr));
      }
      await updateDoc(doc(db, 'users', uid), payload);

      if (updates.role !== undefined) {
        const userSnap = await getDoc(doc(db, 'users', uid));
        const userEmail = userSnap.exists() ? (userSnap.data().email as string) : '';
        if (updates.role === 'admin' || updates.role === 'super_admin') {
          if (userEmail) {
            await setDoc(doc(db, 'admins', uid), {
              uid,
              email: userEmail.slice(0, 120),
              grantedAt: serverTimestamp(),
            });
          }
        } else {
          const adminDoc = await getDoc(doc(db, 'admins', uid));
          if (adminDoc.exists()) {
            await deleteDoc(doc(db, 'admins', uid));
          }
        }
      }

      await writeAuditLog('UPDATE_USER_GOVERNANCE', 'user', uid, `Updated user permissions/wallet: ${JSON.stringify(updates)}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const updateSiteSettings = async (settings: Omit<SiteSettings, 'id' | 'updatedAt' | 'updatedBy'>) => {
    if (!user || !isAdmin) throw new Error('Admin privilege required.');
    const path = 'siteSettings/global';
    try {
      await setDoc(doc(db, 'siteSettings', 'global'), {
        id: 'global',
        supportWhatsapp: normalizePakistanPhone(settings.supportWhatsapp).slice(0, 24),
        heroHeadline: settings.heroHeadline.trim().slice(0, 120),
        heroSubtitle: settings.heroSubtitle.trim().slice(0, 200),
        cities: settings.cities.slice(0, 40),
        makes: settings.makes.slice(0, 40),
        featuredAdPricePkr: Math.max(500, Math.min(100000, Math.round(settings.featuredAdPricePkr ?? 3500))),
        companyBankName: (settings.companyBankName || DEFAULT_SITE_SETTINGS.companyBankName || 'Meezan Bank Limited').trim().slice(0, 80),
        companyAccountTitle: (settings.companyAccountTitle || DEFAULT_SITE_SETTINGS.companyAccountTitle || 'Move Wheels Pakistan (Pvt) Ltd').trim().slice(0, 100),
        companyAccountNumber: (settings.companyAccountNumber || DEFAULT_SITE_SETTINGS.companyAccountNumber || 'PK42 MEZN 0002 1401 0589 4321').trim().slice(0, 60),
        companyEasypaisaNumber: (settings.companyEasypaisaNumber || DEFAULT_SITE_SETTINGS.companyEasypaisaNumber || '0300-1234567').trim().slice(0, 60),
        updatedAt: serverTimestamp(),
        updatedBy: user.uid,
      });
      await writeAuditLog('UPDATE_SITE_SETTINGS', 'siteSettings', 'global', 'Updated global marketplace settings');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  const seedSampleMarketplace = async () => {
    if (!user || !isAdmin) throw new Error('Admin privilege required.');
    const batch = writeBatch(db);

    for (const v of SEED_VEHICLES) {
      const { isSeededSample: _ignored, createdAt: _c, updatedAt: _u, ...rest } = v;
      batch.set(doc(db, 'vehicles', v.id), {
        ...rest,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const d of SEED_DEALERS) {
      const { isSeededSample: _ignored, createdAt: _c, updatedAt: _u, ...rest } = d;
      batch.set(doc(db, 'dealers', d.id), {
        ...rest,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const c of SEED_NEW_CARS) {
      const { isSeededSample: _ignored, createdAt: _c, updatedAt: _u, ...rest } = c;
      batch.set(doc(db, 'newCars', c.id), {
        ...rest,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const a of SEED_ARTICLES) {
      const { isSeededSample: _ignored, createdAt: _c, updatedAt: _u, ...rest } = a;
      batch.set(doc(db, 'articles', a.id), {
        ...rest,
        authorId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    batch.set(doc(db, 'siteSettings', 'global'), {
      id: 'global',
      supportWhatsapp: DEFAULT_SITE_SETTINGS.supportWhatsapp,
      heroHeadline: DEFAULT_SITE_SETTINGS.heroHeadline,
      heroSubtitle: DEFAULT_SITE_SETTINGS.heroSubtitle,
      cities: DEFAULT_SITE_SETTINGS.cities,
      makes: DEFAULT_SITE_SETTINGS.makes,
      updatedAt: serverTimestamp(),
      updatedBy: user.uid,
    });

    try {
      await batch.commit();
      await writeAuditLog('SEED_MARKETPLACE', 'system', 'global', 'Synced sample Pakistani automotive catalog to Firestore');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'batch_seed');
    }
  };

  // --- Notifications ---
  const markNotificationRead = async (notificationId: string) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'notifications', notificationId), { read: true });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `notifications/${notificationId}`);
    }
  };

  const markAllNotificationsRead = async () => {
    if (!user) return;
    const unread = notifications.filter((n) => !n.read);
    if (unread.length === 0) return;
    const batch = writeBatch(db);
    for (const item of unread) {
      batch.update(doc(db, 'notifications', item.id), { read: true });
    }
    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'notifications');
    }
  };

  // --- Saved Searches ---
  const saveSearchPreset = async (name: string, filters: VehicleSearchFilters) => {
    if (!user) throw new Error('Sign in with Google to save searches.');
    const id = generateId('srch');
    try {
      await setDoc(doc(db, 'savedSearches', id), {
        id,
        userId: user.uid,
        name: name.trim().slice(0, 100),
        filters,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `savedSearches/${id}`);
    }
  };

  const deleteSavedSearchPreset = async (searchId: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'savedSearches', searchId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `savedSearches/${searchId}`);
    }
  };

  // --- Dealer Branches ---
  const saveDealerBranch: FirebaseContextValue['saveDealerBranch'] = async (payload, existingId) => {
    if (!user) throw new Error('Authentication required.');
    const dealerId = myDealer?.id || `dealer_${user.uid}`.slice(0, 128);
    const id = existingId || generateId('br');
    const path = `dealerBranches/${id}`;
    try {
      if (existingId) {
        await updateDoc(doc(db, 'dealerBranches', existingId), {
          branchName: payload.branchName.trim().slice(0, 100),
          city: payload.city.trim().slice(0, 40),
          address: payload.address.trim().slice(0, 200),
          phone: normalizePakistanPhone(payload.phone).slice(0, 24),
          whatsapp: normalizePakistanPhone(payload.whatsapp).slice(0, 24),
          managerName: payload.managerName.trim().slice(0, 80),
          isPrimary: Boolean(payload.isPrimary),
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, 'dealerBranches', id), {
          id,
          dealerId,
          ownerId: user.uid,
          branchName: payload.branchName.trim().slice(0, 100),
          city: payload.city.trim().slice(0, 40),
          address: payload.address.trim().slice(0, 200),
          phone: normalizePakistanPhone(payload.phone).slice(0, 24),
          whatsapp: normalizePakistanPhone(payload.whatsapp).slice(0, 24),
          managerName: payload.managerName.trim().slice(0, 80),
          isPrimary: Boolean(payload.isPrimary),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
    }
  };

  const deleteDealerBranch = async (branchId: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'dealerBranches', branchId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `dealerBranches/${branchId}`);
    }
  };

  // --- Support Tickets ---
  const submitSupportTicket: FirebaseContextValue['submitSupportTicket'] = async (payload) => {
    if (!user) throw new Error('Please sign in with Google to submit a support ticket.');
    const id = generateId('tkt');
    const path = `supportTickets/${id}`;
    try {
      await setDoc(doc(db, 'supportTickets', id), {
        id,
        userId: user.uid,
        name: payload.name.trim().slice(0, 80),
        email: payload.email.trim().slice(0, 120),
        phone: normalizePakistanPhone(payload.phone).slice(0, 24),
        category: payload.category,
        subject: payload.subject.trim().slice(0, 140),
        message: payload.message.trim().slice(0, 1500),
        status: 'open',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await createNotification({
        userId: user.uid,
        type: 'support_ticket',
        title: 'Support Ticket Received',
        message: `Ticket "${payload.subject.trim().slice(0, 60)}" has been logged with Move Wheels Support.`,
        linkPage: 'contact',
        linkId: id,
      });
      void dispatchEmailNotification({
        type: 'support_ticket',
        recipientEmail: payload.email.trim(),
        recipientName: payload.name.trim(),
        subject: `Support Ticket #${id.slice(-6).toUpperCase()}: ${payload.subject.trim()}`,
        message: `Thank you for contacting Move Wheels Pakistan. Our support team has received your ${payload.category} request.`,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const updateSupportTicket = async (
    ticketId: string,
    status: 'open' | 'in_progress' | 'resolved',
    adminReply: string
  ) => {
    if (!isAdmin) throw new Error('Admin privilege required.');
    const path = `supportTickets/${ticketId}`;
    try {
      const snap = await getDoc(doc(db, 'supportTickets', ticketId));
      const existingTicket = snap.exists() ? (snap.data() as SupportTicket) : null;
      await updateDoc(doc(db, 'supportTickets', ticketId), {
        status,
        adminReply: adminReply.trim().slice(0, 1000),
        updatedAt: serverTimestamp(),
      });
      await writeAuditLog(`TICKET_${status.toUpperCase()}`, 'supportTicket', ticketId, `Support ticket updated to ${status}`);
      if (existingTicket) {
        await createNotification({
          userId: existingTicket.userId,
          type: 'support_ticket',
          title: `Support Ticket ${status === 'resolved' ? 'Resolved' : 'Updated'}`,
          message: adminReply.trim().slice(0, 240) || `Status changed to ${status}.`,
          linkPage: 'contact',
          linkId: ticketId,
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  // --- Homepage Banners ---
  const saveHomepageBanner: FirebaseContextValue['saveHomepageBanner'] = async (payload, existingId) => {
    if (!isAdmin) throw new Error('Admin privilege required.');
    const id = existingId || generateId('ban');
    const path = `homepageBanners/${id}`;
    try {
      if (existingId) {
        await updateDoc(doc(db, 'homepageBanners', existingId), {
          title: payload.title.trim().slice(0, 120),
          subtitle: payload.subtitle.trim().slice(0, 240),
          ctaLabel: payload.ctaLabel.trim().slice(0, 40),
          targetPage: payload.targetPage,
          active: Boolean(payload.active),
          sortOrder: Math.max(0, Math.min(100, Math.round(payload.sortOrder))),
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, 'homepageBanners', id), {
          id,
          title: payload.title.trim().slice(0, 120),
          subtitle: payload.subtitle.trim().slice(0, 240),
          ctaLabel: payload.ctaLabel.trim().slice(0, 40),
          targetPage: payload.targetPage,
          active: Boolean(payload.active),
          sortOrder: Math.max(0, Math.min(100, Math.round(payload.sortOrder))),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await writeAuditLog(existingId ? 'UPDATE_BANNER' : 'CREATE_BANNER', 'homepageBanner', id, payload.title);
    } catch (err) {
      handleFirestoreError(err, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
    }
  };

  const deleteHomepageBanner = async (bannerId: string) => {
    if (!isAdmin) throw new Error('Admin privilege required.');
    try {
      await deleteDoc(doc(db, 'homepageBanners', bannerId));
      await writeAuditLog('DELETE_BANNER', 'homepageBanner', bannerId, 'Deleted promotional banner');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `homepageBanners/${bannerId}`);
    }
  };

  // --- Featured Ad Payments & Account Wallet Verification ---
  const submitFeaturedPayment: FirebaseContextValue['submitFeaturedPayment'] = async (payload) => {
    if (!user) throw new Error('Please log in or register first to add funds or request a featured ad.');
    if (payload.requestType === 'featured_ad' && !payload.vehicleId) {
      throw new Error('Please select a vehicle listing to feature.');
    }

    // Credential users (Username & Password) route payments directly through server API to Administrator approval.
    if (!firebaseUser || user.authSource === 'credentials') {
      const saved = await submitServerPaymentApi(payload);
      await refreshServerPayments();
      return saved.id;
    }

    const id = generateId('pay');
    const path = `featuredPayments/${id}`;
    try {
      const docPayload: Record<string, any> = {
        id,
        userId: user.uid,
        userName: (userProfile?.displayName || user.displayName || 'Move Wheels Member').trim().slice(0, 80),
        userEmail: (user.email || 'user@movewheels.pk').trim().slice(0, 120),
        requestType: payload.requestType,
        packageName: payload.packageName.trim().slice(0, 80),
        amountPkr: Math.max(500, Math.min(500000, Math.round(payload.amountPkr))),
        paymentMethod: payload.paymentMethod,
        transactionRef: payload.transactionRef.trim().slice(0, 80),
        senderAccount: payload.senderAccount.trim().slice(0, 80),
        status: 'pending_verification',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (payload.vehicleId) {
        docPayload.vehicleId = payload.vehicleId.trim().slice(0, 128);
      }
      if (payload.vehicleTitle) {
        docPayload.vehicleTitle = payload.vehicleTitle.trim().slice(0, 120);
      }
      if (payload.proofImageUrl) {
        docPayload.proofImageUrl = payload.proofImageUrl.slice(0, 490000);
      }

      await setDoc(doc(db, 'featuredPayments', id), docPayload);
      await createNotification({
        userId: user.uid,
        type: 'featured_payment',
        title:
          payload.requestType === 'featured_ad'
            ? 'Featured Ad Payment Submitted'
            : 'Account Deposit Submitted',
        message: `Rs. ${docPayload.amountPkr.toLocaleString()} (${payload.paymentMethod}) submitted for administrator verification. Ref: ${docPayload.transactionRef}`,
        linkPage: 'dashboard',
        linkId: id,
      });

      if (user.email) {
        void dispatchEmailNotification({
          type: 'featured_payment',
          recipientEmail: user.email,
          recipientName: docPayload.userName,
          subject: `Payment Verification Pending: ${docPayload.packageName}`,
          message: `We received your payment submission of Rs. ${docPayload.amountPkr.toLocaleString()} via ${payload.paymentMethod} (Ref: ${docPayload.transactionRef}). Once verified by Move Wheels Administrator, your request will be activated.`,
        });
      }
      return id;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const verifyFeaturedPayment: FirebaseContextValue['verifyFeaturedPayment'] = async (
    paymentId,
    decision,
    adminNote
  ) => {
    if (!user || !isAdmin) throw new Error('Admin privilege required.');
    if (paymentId.startsWith('spay_') || serverAdminPayments.some((p) => p.id === paymentId)) {
      await verifyServerPaymentApi(paymentId, decision, adminNote);
      await Promise.all([
        refreshServerPayments(),
        refreshServerMarketplace(),
        refreshAdminAccounts(),
        refreshCurrentSession(),
      ]);
      return;
    }
    const path = `featuredPayments/${paymentId}`;
    try {
      const paySnap = await getDoc(doc(db, 'featuredPayments', paymentId));
      if (!paySnap.exists()) throw new Error('Payment record not found.');
      const payment = paySnap.data() as FeaturedPayment;

      const userSnap = await getDoc(doc(db, 'users', payment.userId));
      const targetUser = userSnap.exists() ? (userSnap.data() as UserProfile) : null;
      const currentWallet = targetUser?.walletBalancePkr || 0;

      if (
        decision === 'verified' &&
        payment.requestType === 'featured_ad' &&
        payment.paymentMethod === 'Account Balance' &&
        currentWallet < payment.amountPkr
      ) {
        throw new Error(
          `Insufficient verified account balance (Rs. ${currentWallet.toLocaleString()}) to cover Rs. ${payment.amountPkr.toLocaleString()}.`
        );
      }

      const batch = writeBatch(db);
      batch.update(doc(db, 'featuredPayments', paymentId), {
        status: decision,
        adminNote: (
          adminNote ||
          (decision === 'verified'
            ? 'Verified by Move Wheels Accounts Team'
            : 'Payment reference could not be verified')
        )
          .trim()
          .slice(0, 300),
        verifiedBy: user.uid,
        updatedAt: serverTimestamp(),
      });

      if (decision === 'verified') {
        if (payment.requestType === 'wallet_topup' && targetUser) {
          batch.update(doc(db, 'users', payment.userId), {
            walletBalancePkr: currentWallet + payment.amountPkr,
            updatedAt: serverTimestamp(),
          });
        } else if (payment.requestType === 'featured_ad') {
          if (payment.paymentMethod === 'Account Balance' && targetUser) {
            batch.update(doc(db, 'users', payment.userId), {
              walletBalancePkr: Math.max(0, currentWallet - payment.amountPkr),
              updatedAt: serverTimestamp(),
            });
          }
          if (payment.vehicleId) {
            const vehSnap = await getDoc(doc(db, 'vehicles', payment.vehicleId));
            if (vehSnap.exists()) {
              const vehData = vehSnap.data() as Vehicle;
              batch.update(doc(db, 'vehicles', payment.vehicleId), {
                isFeatured: true,
                featuredStatus: 'featured',
                status: vehData.status === 'pending' || vehData.status === 'draft' ? 'active' : vehData.status,
                updatedAt: serverTimestamp(),
              });
            }
          }
        }
      } else if (decision === 'rejected' && payment.requestType === 'featured_ad' && payment.vehicleId) {
        const vehSnap = await getDoc(doc(db, 'vehicles', payment.vehicleId));
        if (vehSnap.exists()) {
          batch.update(doc(db, 'vehicles', payment.vehicleId), {
            featuredStatus: 'rejected',
            updatedAt: serverTimestamp(),
          });
        }
      }

      await batch.commit();
      await writeAuditLog(
        `FEATURED_PAYMENT_${decision.toUpperCase()}`,
        'featuredPayment',
        paymentId,
        `${decision} Rs. ${payment.amountPkr} (${payment.requestType}) for ${payment.userEmail}`
      );
      await createNotification({
        userId: payment.userId,
        type: 'featured_payment',
        title:
          decision === 'verified'
            ? payment.requestType === 'featured_ad'
              ? 'Payment Verified — Your Ad is Featured!'
              : 'Account Deposit Verified'
            : 'Payment Verification Rejected',
        message:
          decision === 'verified'
            ? payment.requestType === 'featured_ad'
              ? `Company verified Rs. ${payment.amountPkr.toLocaleString()}. "${payment.vehicleTitle || 'Your ad'}" is now Featured on Move Wheels.`
              : `Rs. ${payment.amountPkr.toLocaleString()} has been credited to your Move Wheels account balance.`
            : `Your payment of Rs. ${payment.amountPkr.toLocaleString()} was not approved: ${adminNote || 'Please recheck TID and resubmit.'}`,
        linkPage: 'dashboard',
        linkId: paymentId,
      });
      if (payment.userEmail) {
        void dispatchEmailNotification({
          type: 'featured_payment',
          recipientEmail: payment.userEmail,
          recipientName: payment.userName,
          subject:
            decision === 'verified'
              ? `Approved: ${payment.packageName} — Move Wheels`
              : `Update Needed: ${payment.packageName} — Move Wheels`,
          message:
            decision === 'verified'
              ? `Your payment of Rs. ${payment.amountPkr.toLocaleString()} has been verified by Move Wheels.${payment.requestType === 'featured_ad' ? ' Your vehicle advertisement is now live as a Featured Ad!' : ' Your wallet balance has been updated.'}`
              : `Your payment verification for Rs. ${payment.amountPkr.toLocaleString()} could not be completed. Reason: ${adminNote || 'TID mismatch'}.`,
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const mergedAdminVehicles = useMemo(() => {
    const deletedSet = new Set(serverMarketplace.deletedVehicleIds);
    const map = new Map<string, Vehicle>();
    for (const v of SEED_VEHICLES) map.set(v.id, v);
    for (const v of fsActiveVehicles) map.set(v.id, v);
    for (const v of fsAllVehiclesAdmin) map.set(v.id, v);
    for (const v of serverMarketplace.vehicles) map.set(v.id, v);
    const result: Vehicle[] = [];
    for (const [id, veh] of map.entries()) {
      if (deletedSet.has(id)) continue;
      const overlay = serverMarketplace.overlays[id];
      result.push(overlay ? ({ ...veh, ...overlay } as Vehicle) : veh);
    }
    return result;
  }, [fsActiveVehicles, fsAllVehiclesAdmin, serverMarketplace]);

  const mergedAdminDealers = useMemo(() => {
    const map = new Map<string, Dealer>();
    for (const d of SEED_DEALERS) map.set(d.id, d);
    for (const d of fsAllDealersAdmin) map.set(d.id, d);
    return Array.from(map.values());
  }, [fsAllDealersAdmin]);

  const featuredPayments = useMemo(() => {
    const map = new Map<string, FeaturedPayment>();
    for (const p of fsMyPayments) map.set(p.id, p);
    for (const p of serverMyPayments) map.set(p.id, p);
    return Array.from(map.values());
  }, [fsMyPayments, serverMyPayments]);

  const allFeaturedPaymentsAdmin = useMemo(() => {
    const map = new Map<string, FeaturedPayment>();
    for (const p of fsAdminPayments) map.set(p.id, p);
    for (const p of serverAdminPayments) map.set(p.id, p);
    return Array.from(map.values());
  }, [fsAdminPayments, serverAdminPayments]);

  const value: FirebaseContextValue = {
    user,
    userProfile,
    isAuthReady,
    isAdmin,
    isDealer,
    authLoading,
    authError,
    authSetupStatus,
    allLocalAccountsAdmin,
    vehicles,
    myVehicles,
    allVehiclesAdmin: mergedAdminVehicles,
    favorites,
    inquiries,
    dealers,
    myDealer,
    allDealersAdmin: mergedAdminDealers,
    articles,
    allArticlesAdmin: fsAllArticlesAdmin.length ? fsAllArticlesAdmin : articles,
    newCars,
    newCarReviews,
    reports,
    allUsersAdmin,
    activityLogs,
    notifications,
    savedSearches,
    dealerBranches,
    supportTickets,
    homepageBanners: homepageBanners.sort((a, b) => a.sortOrder - b.sortOrder),
    allHomepageBannersAdmin: allHomepageBannersAdmin.sort((a, b) => a.sortOrder - b.sortOrder),
    featuredPayments,
    allFeaturedPaymentsAdmin,
    authModalOpen,
    setAuthModalOpen,
    authModalMode,
    setAuthModalMode,
    loginIntent,
    setLoginIntent,
    siteSettings,
    dataLoading,
    signInWithGoogle,
    signInWithRole,
    registerWithCredentials,
    loginWithCredentials,
    forgotPassword,
    resetPassword,
    setupInitialAdminCredentials,
    refreshAdminAccounts,
    refreshServerPayments,
    createAccountAsAdmin,
    updateLocalAccountAsAdmin,
    signOut,
    updateMyProfile,
    saveVehicleAd,
    updateVehicleStatus,
    toggleVehicleFeatured,
    adminModifyAndAssignVehicle,
    deleteVehicleAd,
    toggleFavorite,
    sendInquiry,
    replyToInquiry,
    registerDealer,
    verifyDealer,
    submitReport,
    resolveReport,
    saveArticle,
    deleteArticle,
    saveNewCar,
    deleteNewCar,
    submitNewCarReview,
    updateUserRoleAdmin,
    adminUpdateUserGovernance,
    updateSiteSettings,
    seedSampleMarketplace,
    markNotificationRead,
    markAllNotificationsRead,
    saveSearchPreset,
    deleteSavedSearchPreset,
    saveDealerBranch,
    deleteDealerBranch,
    submitSupportTicket,
    updateSupportTicket,
    saveHomepageBanner,
    deleteHomepageBanner,
    submitFeaturedPayment,
    verifyFeaturedPayment,
  };

  return <FirebaseContext.Provider value={value}>{children}</FirebaseContext.Provider>;
}
