import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  Database,
  Edit3,
  FileText,
  Flag,
  KeyRound,
  LifeBuoy,
  Lock,
  Megaphone,
  Newspaper,
  Settings,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  Trash2,
  UserPlus,
  Users,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import { useMarketplace } from '../contexts/FirebaseContext';
import { CAR_IMAGES, PAKISTAN_CITIES } from '../data/pakistanCatalog';
import { AppPage, ArticleCategory, NewCar, UserRole, Vehicle, VehicleStatus } from '../types/marketplace';
import { formatDateDisplay, formatPKR, slugify } from '../utils/formatters';
import { SeoHead } from '../components/SeoHead';

type AdminTab =
  | 'listings'
  | 'payments'
  | 'dealers'
  | 'users'
  | 'new-cars'
  | 'articles'
  | 'reports'
  | 'tickets'
  | 'banners'
  | 'settings'
  | 'logs';

export function AdminDashboardPage() {
  const {
    user,
    isAdmin,
    signInWithRole,
    setAuthModalOpen,
    setLoginIntent,
    allVehiclesAdmin,
    allDealersAdmin,
    allUsersAdmin,
    allLocalAccountsAdmin,
    newCars,
    allArticlesAdmin,
    reports,
    inquiries,
    activityLogs,
    supportTickets,
    allHomepageBannersAdmin,
    allFeaturedPaymentsAdmin,
    siteSettings,
    updateVehicleStatus,
    toggleVehicleFeatured,
    adminModifyAndAssignVehicle,
    deleteVehicleAd,
    verifyDealer,
    adminUpdateUserGovernance,
    createAccountAsAdmin,
    updateLocalAccountAsAdmin,
    verifyFeaturedPayment,
    saveNewCar,
    deleteNewCar,
    saveArticle,
    deleteArticle,
    resolveReport,
    updateSupportTicket,
    saveHomepageBanner,
    deleteHomepageBanner,
    updateSiteSettings,
    seedSampleMarketplace,
  } = useMarketplace();

  const [tab, setTab] = useState<AdminTab>('listings');
  const [rejectReasons, setRejectReasons] = useState<Record<string, string>>({});
  const [ticketReplies, setTicketReplies] = useState<Record<string, string>>({});
  const [paymentFilter, setPaymentFilter] = useState<'all' | 'pending_verification' | 'verified' | 'rejected'>('all');
  const [paymentNotes, setPaymentNotes] = useState<Record<string, string>>({});
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [previewProofUrl, setPreviewProofUrl] = useState<string | null>(null);
  const [walletDrafts, setWalletDrafts] = useState<Record<string, number>>({});
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editMake, setEditMake] = useState('');
  const [editModel, setEditModel] = useState('');
  const [editVariant, setEditVariant] = useState('');
  const [editYear, setEditYear] = useState(2022);
  const [editPricePkr, setEditPricePkr] = useState(0);
  const [editMileageKm, setEditMileageKm] = useState(0);
  const [editCity, setEditCity] = useState('Lahore');
  const [editDescription, setEditDescription] = useState('');
  const [editStatus, setEditStatus] = useState<VehicleStatus>('active');
  const [editFeatured, setEditFeatured] = useState(false);
  const [editSellerId, setEditSellerId] = useState('');
  const [editSellerName, setEditSellerName] = useState('');
  const [editSellerPhone, setEditSellerPhone] = useState('');
  const [editSellerType, setEditSellerType] = useState<'individual' | 'dealer'>('individual');
  const [editDealerId, setEditDealerId] = useState('');
  const [editAssignedNote, setEditAssignedNote] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  // Admin Create & Govern Credential Accounts
  const [newAccUsername, setNewAccUsername] = useState('');
  const [newAccPassword, setNewAccPassword] = useState('');
  const [newAccType, setNewAccType] = useState<'user' | 'dealer'>('user');
  const [newAccName, setNewAccName] = useState('');
  const [newAccShowroom, setNewAccShowroom] = useState('');
  const [newAccPhone, setNewAccPhone] = useState('+923001234567');
  const [newAccCity, setNewAccCity] = useState('Lahore');
  const [newAccMsg, setNewAccMsg] = useState<string | null>(null);
  const [newAccErr, setNewAccErr] = useState<string | null>(null);
  const [newAccCreating, setNewAccCreating] = useState(false);
  const [pwdDrafts, setPwdDrafts] = useState<Record<string, string>>({});
  const [acctActionMsg, setAcctActionMsg] = useState<string | null>(null);

  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerSubtitle, setBannerSubtitle] = useState('');
  const [bannerCta, setBannerCta] = useState('Explore Offers');
  const [bannerTarget, setBannerTarget] = useState<AppPage>('buy');
  const [bannerOrder, setBannerOrder] = useState(1);
  const [syncing, setSyncing] = useState(false);
  const [syncSuccess, setSyncSuccess] = useState(false);

  // Article form
  const [artTitle, setArtTitle] = useState('');
  const [artCategory, setArtCategory] = useState<ArticleCategory>('Automotive News');
  const [artSummary, setArtSummary] = useState('');
  const [artContent, setArtContent] = useState('');
  const [artCover, setArtCover] = useState(CAR_IMAGES.civic);

  // New Car form (Add & Edit — Admin Only)
  const [editingNewCarId, setEditingNewCarId] = useState<string | null>(null);
  const [ncMake, setNcMake] = useState('Toyota');
  const [ncModel, setNcModel] = useState('');
  const [ncVariant, setNcVariant] = useState('');
  const [ncYear, setNcYear] = useState(2026);
  const [ncPrice, setNcPrice] = useState(6500000);
  const [ncBody, setNcBody] = useState('Sedan');
  const [ncFuel, setNcFuel] = useState('Petrol');
  const [ncTransmission, setNcTransmission] = useState('Automatic');
  const [ncCc, setNcCc] = useState(1500);
  const [ncHorsepower, setNcHorsepower] = useState('140 hp @ 6,000 rpm');
  const [ncTorqueNm, setNcTorqueNm] = useState('185 Nm @ 4,000 rpm');
  const [ncFuelEconomyKmpl, setNcFuelEconomyKmpl] = useState('13–15 km/l');
  const [ncGroundClearanceMm, setNcGroundClearanceMm] = useState(170);
  const [ncAirbags, setNcAirbags] = useState(2);
  const [ncWarranty, setNcWarranty] = useState('3 Years / 100,000 km');
  const [ncInfotainment, setNcInfotainment] = useState('9-inch Touchscreen Apple CarPlay & Android Auto');
  const [ncDimensions, setNcDimensions] = useState('4550 x 1780 x 1490 mm');
  const [ncAvailability, setNcAvailability] = useState<NewCar['availability']>('Available');
  const [ncSafetyText, setNcSafetyText] = useState('Dual Airbags, ABS + EBD, Vehicle Stability Control');
  const [ncProsText, setNcProsText] = useState('Strong Pakistani resale, Nationwide parts availability');
  const [ncConsText, setNcConsText] = useState('Standard safety package on base variant');
  const [ncImage, setNcImage] = useState(CAR_IMAGES.corolla);
  const [ncSaving, setNcSaving] = useState(false);
  const [ncStatusMsg, setNcStatusMsg] = useState<string | null>(null);

  // Settings form
  const [heroHeadline, setHeroHeadline] = useState(siteSettings.heroHeadline);
  const [heroSubtitle, setHeroSubtitle] = useState(siteSettings.heroSubtitle);
  const [supportWhatsapp, setSupportWhatsapp] = useState(siteSettings.supportWhatsapp);
  const [citiesText, setCitiesText] = useState(siteSettings.cities.join(', '));
  const [makesText, setMakesText] = useState(siteSettings.makes.join(', '));
  const [featuredAdPricePkr, setFeaturedAdPricePkr] = useState(siteSettings.featuredAdPricePkr || 3500);
  const [companyBankName, setCompanyBankName] = useState(siteSettings.companyBankName || 'Meezan Bank Limited');
  const [companyAccountTitle, setCompanyAccountTitle] = useState(siteSettings.companyAccountTitle || 'Move Wheels Pakistan (Pvt) Ltd');
  const [companyAccountNumber, setCompanyAccountNumber] = useState(siteSettings.companyAccountNumber || 'PK42 MEZN 0002 1401 0589 4321');
  const [companyEasypaisaNumber, setCompanyEasypaisaNumber] = useState(siteSettings.companyEasypaisaNumber || '0300-1234567 (Move Wheels Official)');
  const [settingsSaved, setSettingsSaved] = useState(false);

  useEffect(() => {
    setHeroHeadline(siteSettings.heroHeadline);
    setHeroSubtitle(siteSettings.heroSubtitle);
    setSupportWhatsapp(siteSettings.supportWhatsapp);
    setCitiesText(siteSettings.cities.join(', '));
    setMakesText(siteSettings.makes.join(', '));
    setFeaturedAdPricePkr(siteSettings.featuredAdPricePkr || 3500);
    setCompanyBankName(siteSettings.companyBankName || 'Meezan Bank Limited');
    setCompanyAccountTitle(siteSettings.companyAccountTitle || 'Move Wheels Pakistan (Pvt) Ltd');
    setCompanyAccountNumber(siteSettings.companyAccountNumber || 'PK42 MEZN 0002 1401 0589 4321');
    setCompanyEasypaisaNumber(siteSettings.companyEasypaisaNumber || '0300-1234567 (Move Wheels Official)');
  }, [siteSettings]);

  const stats = useMemo(() => {
    const active = allVehiclesAdmin.filter((v) => v.status === 'active').length;
    const pending = allVehiclesAdmin.filter((v) => v.status === 'pending').length;
    const rejected = allVehiclesAdmin.filter((v) => v.status === 'rejected').length;
    const pendingPayments = allFeaturedPaymentsAdmin.filter((p) => p.status === 'pending_verification').length;
    return {
      totalUsers: allUsersAdmin.length + allLocalAccountsAdmin.length,
      totalAds: allVehiclesAdmin.length,
      activeAds: active,
      pendingAds: pending,
      rejectedAds: rejected,
      totalDealers: allDealersAdmin.length,
      totalInquiries: inquiries.length,
      openReports: reports.filter((r) => r.status === 'open').length,
      pendingPayments,
    };
  }, [allVehiclesAdmin, allUsersAdmin, allLocalAccountsAdmin, allDealersAdmin, inquiries, reports, allFeaturedPaymentsAdmin]);

  const openModifyVehicleModal = (v: Vehicle) => {
    setEditingVehicle(v);
    setEditTitle(v.title);
    setEditMake(v.make);
    setEditModel(v.model);
    setEditVariant(v.variant || '');
    setEditYear(v.year);
    setEditPricePkr(v.pricePkr);
    setEditMileageKm(v.mileageKm);
    setEditCity(v.city);
    setEditDescription(v.description);
    setEditStatus(v.status);
    setEditFeatured(v.isFeatured);
    setEditSellerId(v.sellerId);
    setEditSellerName(v.sellerName);
    setEditSellerPhone(v.sellerPhone);
    setEditSellerType(v.sellerType);
    setEditDealerId(v.dealerId || '');
    setEditAssignedNote(v.assignedNote || '');
  };

  const handleSaveModifyVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVehicle) return;
    setSavingEdit(true);
    try {
      await adminModifyAndAssignVehicle(editingVehicle.id, {
        title: editTitle,
        make: editMake,
        model: editModel,
        variant: editVariant,
        year: Number(editYear),
        pricePkr: Number(editPricePkr),
        mileageKm: Number(editMileageKm),
        city: editCity,
        description: editDescription,
        status: editStatus,
        isFeatured: editFeatured,
        sellerId: editSellerId,
        sellerName: editSellerName,
        sellerPhone: editSellerPhone,
        sellerType: editSellerType,
        dealerId: editDealerId || undefined,
        assignedNote: editAssignedNote || undefined,
      });
      setEditingVehicle(null);
    } finally {
      setSavingEdit(false);
    }
  };

  if (!user || !isAdmin) {
    return (
      <div className="bg-slate-50 min-h-[70vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4">
          <ShieldCheck className="w-10 h-10 text-[#EA580C] mx-auto" />
          <h1 className="font-display text-2xl font-bold text-[#0B192C]">
            Admin Access Required
          </h1>
          <p className="text-sm text-slate-600">
            Sign in with the <strong className="font-mono">administrator</strong> username & password or an authorized Move Wheels Google Admin account.
          </p>
          {!user && (
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setLoginIntent('admin');
                  setAuthModalOpen(true);
                }}
                className="w-full py-3 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold cursor-pointer"
              >
                Administrator Login (Username & Password)
              </button>
              <button
                type="button"
                onClick={() => signInWithRole('admin')}
                className="w-full py-3 rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer"
              >
                Sign In with Admin Google Account
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="text-xs font-semibold text-slate-600 hover:text-[#0B192C] cursor-pointer"
          >
            Choose Login Role (User / Dealer / Admin)
          </button>
        </div>
      </div>
    );
  }

  const handlePublishArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveArticle({
      authorName: user.displayName || 'Move Wheels Editorial',
      category: artCategory,
      title: artTitle,
      slug: slugify(artTitle),
      summary: artSummary,
      content: artContent,
      coverImage: artCover,
      readTimeMinutes: Math.max(2, Math.ceil(artContent.split(' ').length / 180)),
      status: 'published',
    });
    setArtTitle('');
    setArtSummary('');
    setArtContent('');
  };

  const resetNewCarForm = () => {
    setEditingNewCarId(null);
    setNcMake('Toyota');
    setNcModel('');
    setNcVariant('');
    setNcYear(2026);
    setNcPrice(6500000);
    setNcBody('Sedan');
    setNcFuel('Petrol');
    setNcTransmission('Automatic');
    setNcCc(1500);
    setNcHorsepower('140 hp @ 6,000 rpm');
    setNcTorqueNm('185 Nm @ 4,000 rpm');
    setNcFuelEconomyKmpl('13–15 km/l');
    setNcGroundClearanceMm(170);
    setNcAirbags(2);
    setNcWarranty('3 Years / 100,000 km');
    setNcInfotainment('9-inch Touchscreen Apple CarPlay & Android Auto');
    setNcDimensions('4550 x 1780 x 1490 mm');
    setNcAvailability('Available');
    setNcSafetyText('Dual Airbags, ABS + EBD, Vehicle Stability Control');
    setNcProsText('Strong Pakistani resale, Nationwide parts availability');
    setNcConsText('Standard safety package on base variant');
    setNcImage(CAR_IMAGES.corolla);
  };

  const handleStartEditNewCar = (c: NewCar) => {
    setEditingNewCarId(c.id);
    setNcMake(c.make);
    setNcModel(c.model);
    setNcVariant(c.variant);
    setNcYear(c.year);
    setNcPrice(c.pricePkr);
    setNcBody(c.bodyType);
    setNcFuel(c.fuelType);
    setNcTransmission(c.transmission);
    setNcCc(c.engineCc);
    setNcHorsepower(c.horsepower);
    setNcTorqueNm(c.torqueNm);
    setNcFuelEconomyKmpl(c.fuelEconomyKmpl);
    setNcGroundClearanceMm(c.groundClearanceMm);
    setNcAirbags(c.airbags);
    setNcWarranty(c.warranty);
    setNcInfotainment(c.infotainment);
    setNcDimensions(c.dimensions);
    setNcAvailability(c.availability);
    setNcSafetyText(c.safetyFeatures.join(', '));
    setNcProsText(c.pros.join(', '));
    setNcConsText(c.cons.join(', '));
    setNcImage(c.image);
    setNcStatusMsg(null);
  };

  const handleAddOrUpdateNewCar = async (e: React.FormEvent) => {
    e.preventDefault();
    setNcSaving(true);
    setNcStatusMsg(null);
    try {
      const wasEditing = Boolean(editingNewCarId);
      await saveNewCar(
        {
          make: ncMake,
          model: ncModel,
          variant: ncVariant,
          year: Number(ncYear),
          pricePkr: Number(ncPrice),
          bodyType: ncBody,
          fuelType: ncFuel,
          transmission: ncTransmission,
          engineCc: Number(ncCc),
          horsepower: ncHorsepower,
          torqueNm: ncTorqueNm,
          fuelEconomyKmpl: ncFuelEconomyKmpl,
          groundClearanceMm: Number(ncGroundClearanceMm),
          airbags: Number(ncAirbags),
          warranty: ncWarranty,
          infotainment: ncInfotainment,
          dimensions: ncDimensions,
          safetyFeatures: ncSafetyText.split(',').map((s) => s.trim()).filter(Boolean),
          pros: ncProsText.split(',').map((s) => s.trim()).filter(Boolean),
          cons: ncConsText.split(',').map((s) => s.trim()).filter(Boolean),
          availability: ncAvailability,
          image: ncImage,
        },
        editingNewCarId || undefined
      );
      resetNewCarForm();
      setNcStatusMsg(wasEditing ? 'New Car updated in catalog!' : 'New Car added to catalog!');
    } finally {
      setNcSaving(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateSiteSettings({
      heroHeadline,
      heroSubtitle,
      supportWhatsapp,
      cities: citiesText.split(',').map((s) => s.trim()).filter(Boolean),
      makes: makesText.split(',').map((s) => s.trim()).filter(Boolean),
      featuredAdPricePkr: Number(featuredAdPricePkr) || 3500,
      companyBankName,
      companyAccountTitle,
      companyAccountNumber,
      companyEasypaisaNumber,
    });
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2000);
  };

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <SeoHead
        title="Admin Dashboard — Move Wheels"
        description="Manage Move Wheels listings, dealers, users, catalog, articles, reports, and platform settings."
        canonicalPath="/admin"
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B192C]">
              Move Wheels Admin Console
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Marketplace moderation, catalog management, RBAC governance, and audit logs
            </p>
          </div>
          <button
            type="button"
            disabled={syncing}
            onClick={async () => {
              setSyncing(true);
              try {
                await seedSampleMarketplace();
                setSyncSuccess(true);
                setTimeout(() => setSyncSuccess(false), 2500);
              } finally {
                setSyncing(false);
              }
            }}
            className="px-4 py-2.5 rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Database className="w-4 h-4" />
            {syncing ? 'Syncing Firestore...' : syncSuccess ? 'Catalog Synced to Firestore' : 'Sync Sample Catalog to Firestore'}
          </button>
        </div>

        {/* 8 KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            ['Total Users', stats.totalUsers],
            ['Total Advertisements', stats.totalAds],
            ['Active Listings', stats.activeAds],
            ['Pending Approvals', stats.pendingAds],
            ['Rejected Listings', stats.rejectedAds],
            ['Dealers Directory', stats.totalDealers],
            ['Total Inquiries', stats.totalInquiries],
            ['Open Reports', stats.openReports],
          ].map(([label, val]) => (
            <div key={String(label)} className="bg-white border border-slate-200 rounded-2xl p-4">
              <div className="text-xs text-slate-500">{label}</div>
              <div className="font-mono text-2xl font-bold text-[#0B192C] mt-1 tabular-nums">
                {val}
              </div>
            </div>
          ))}
        </div>

        {/* Admin Navigation Tabs */}
        <div className="bg-white border border-slate-200 rounded-2xl p-2 flex flex-wrap gap-1.5">
          {[
            { key: 'listings', label: 'Listings & Approvals', icon: FileText },
            { key: 'payments', label: `Featured & Payments (${stats.pendingPayments})`, icon: Wallet },
            { key: 'dealers', label: 'Dealers', icon: Store },
            { key: 'users', label: 'Users & Roles', icon: Users },
            { key: 'new-cars', label: 'New Cars Catalog', icon: Star },
            { key: 'articles', label: 'News & Reviews CMS', icon: Newspaper },
            { key: 'reports', label: `Reports (${stats.openReports})`, icon: Flag },
            { key: 'tickets', label: `Support Tickets (${supportTickets.filter((t) => t.status !== 'resolved').length})`, icon: LifeBuoy },
            { key: 'banners', label: 'Promo Banners', icon: Megaphone },
            { key: 'settings', label: 'Site Settings', icon: Settings },
            { key: 'logs', label: 'Activity Logs', icon: ShieldCheck },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key as AdminTab)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  active ? 'bg-[#0B192C] text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: Listings */}
        {tab === 'listings' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 overflow-x-auto">
            <h2 className="font-display text-lg font-bold text-[#0B192C] mb-4">
              Manage Vehicle Advertisements
            </h2>
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2.5 pr-4">Vehicle</th>
                  <th className="py-2.5 px-3">Seller & City</th>
                  <th className="py-2.5 px-3">Price (PKR)</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 pl-3 text-right">Moderation Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allVehiclesAdmin.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-4">
                      <div className="font-semibold text-[#0B192C]">
                        {v.year} {v.title}
                      </div>
                      <div className="text-xs text-slate-500">
                        {v.isFeatured ? 'Featured Listing' : 'Standard Listing'} · {v.sellerType} · {v.id}
                      </div>
                      {v.assignedNote && (
                        <div className="text-[11px] text-[#EA580C]">
                          Admin note: {v.assignedNote}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-600">
                      <div className="font-medium text-slate-800">{v.sellerName}</div>
                      <div>{v.city} · {v.sellerPhone}</div>
                    </td>
                    <td className="py-3 px-3 font-mono text-xs font-semibold tabular-nums">
                      {formatPKR(v.pricePkr)}
                    </td>
                    <td className="py-3 px-3 text-xs font-semibold uppercase text-[#EA580C]">
                      {v.status}
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openModifyVehicleModal(v)}
                          className="px-2.5 py-1 rounded-lg bg-[#0B192C] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 className="w-3 h-3" />
                          Modify / Assign
                        </button>
                        {v.status !== 'active' && (
                          <button
                            type="button"
                            onClick={() => updateVehicleStatus(v.id, 'active')}
                            className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            Approve
                          </button>
                        )}
                        {v.status !== 'rejected' && (
                          <>
                            <input
                              type="text"
                              placeholder="Reason..."
                              value={rejectReasons[v.id] || ''}
                              onChange={(e) =>
                                setRejectReasons((p) => ({ ...p, [v.id]: e.target.value }))
                              }
                              className="w-24 h-7 px-2 rounded border border-slate-200 text-xs"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateVehicleStatus(
                                  v.id,
                                  'rejected',
                                  rejectReasons[v.id] || 'Incomplete verification details'
                                )
                              }
                              className="px-2.5 py-1 rounded-lg bg-amber-600 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <XCircle className="w-3 h-3" />
                              Reject
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => toggleVehicleFeatured(v.id, !v.isFeatured)}
                          className={`px-2.5 py-1 rounded-lg border text-xs font-semibold cursor-pointer inline-flex items-center gap-1 ${
                            v.isFeatured
                              ? 'border-[#EA580C] bg-orange-50 text-[#EA580C]'
                              : 'border-slate-200 text-slate-700'
                          }`}
                        >
                          <Sparkles className="w-3 h-3" />
                          {v.isFeatured ? 'Unfeature' : 'Feature'}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteVehicleAd(v.id)}
                          className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                          aria-label="Delete vehicle"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 1B: Featured Ad & Company Account Payment Verification */}
        {tab === 'payments' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-[#0B192C]">
                  Company Account & Featured Ad Verifications ({allFeaturedPaymentsAdmin.length})
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Verify customer transfers to the Move Wheels company account to credit account balances or automatically promote listings to Featured Ads.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl">
                {(['all', 'pending_verification', 'verified', 'rejected'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setPaymentFilter(st)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                      paymentFilter === st
                        ? 'bg-white text-[#0B192C] shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    {st.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            {paymentError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{paymentError}</span>
              </div>
            )}

            {allFeaturedPaymentsAdmin.filter(
              (p) => paymentFilter === 'all' || p.status === paymentFilter
            ).length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center">
                No payment verification requests found in this filter.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {allFeaturedPaymentsAdmin
                  .filter((p) => paymentFilter === 'all' || p.status === paymentFilter)
                  .sort((a, b) => {
                    const aMs =
                      typeof a.createdAt?.toMillis === 'function'
                        ? a.createdAt.toMillis()
                        : new Date(a.createdAt || 0).getTime() || 0;
                    const bMs =
                      typeof b.createdAt?.toMillis === 'function'
                        ? b.createdAt.toMillis()
                        : new Date(b.createdAt || 0).getTime() || 0;
                    return bMs - aMs;
                  })
                  .map((p) => (
                    <div key={p.id} className="py-4 space-y-3">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span
                              className={`font-bold uppercase ${
                                p.status === 'verified'
                                  ? 'text-emerald-700'
                                  : p.status === 'rejected'
                                  ? 'text-red-600'
                                  : 'text-amber-700'
                              }`}
                            >
                              {p.status.replace('_', ' ')}
                            </span>
                            <span className="text-slate-400">·</span>
                            <span className="font-semibold text-[#0B192C]">{p.paymentMethod}</span>
                            <span className="text-slate-400">·</span>
                            <span className="font-mono text-slate-600">TID: {p.transactionRef}</span>
                          </div>
                          <h3 className="font-display text-base font-bold text-[#0B192C]">
                            {p.requestType === 'featured_ad'
                              ? `Feature Ad: ${p.vehicleTitle || p.vehicleId}`
                              : 'Account Balance Deposit'}
                          </h3>
                          <p className="text-xs text-slate-600">
                            User: <strong>{p.userName}</strong> ({p.userEmail}) · Sender Account: <strong>{p.senderAccount}</strong>
                          </p>
                          <p className="text-[11px] text-slate-400">
                            Submitted {formatDateDisplay(p.createdAt)} · Record {p.id}
                          </p>
                          {p.proofImageUrl && (
                            <button
                              type="button"
                              onClick={() => setPreviewProofUrl(p.proofImageUrl || null)}
                              className="text-xs font-semibold text-[#EA580C] hover:underline cursor-pointer"
                            >
                              View Payment Receipt Screenshot
                            </button>
                          )}
                        </div>

                        <div className="text-left md:text-right shrink-0">
                          <div className="font-mono text-lg font-bold text-[#0B192C] tabular-nums">
                            {formatPKR(p.amountPkr)}
                          </div>
                          <div className="text-xs text-slate-500">{p.packageName}</div>
                        </div>
                      </div>

                      {p.status === 'pending_verification' ? (
                        <div className="flex flex-col sm:flex-row gap-2 pt-1">
                          <input
                            type="text"
                            value={paymentNotes[p.id] || ''}
                            onChange={(e) =>
                              setPaymentNotes((prev) => ({ ...prev, [p.id]: e.target.value }))
                            }
                            placeholder="Company verification note / receipt check..."
                            className="flex-1 h-9 px-3 rounded-lg border border-slate-200 text-xs"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={async () => {
                                setPaymentError(null);
                                try {
                                  await verifyFeaturedPayment(p.id, 'verified', paymentNotes[p.id]);
                                } catch (err: any) {
                                  setPaymentError(err?.message || 'Verification failed.');
                                }
                              }}
                              className="px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              {p.requestType === 'featured_ad'
                                ? 'Verify & Feature Ad'
                                : 'Verify & Credit Wallet'}
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                setPaymentError(null);
                                try {
                                  await verifyFeaturedPayment(
                                    p.id,
                                    'rejected',
                                    paymentNotes[p.id] || 'Payment reference not matched in company account'
                                  );
                                } catch (err: any) {
                                  setPaymentError(err?.message || 'Rejection failed.');
                                }
                              }}
                              className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              Reject
                            </button>
                          </div>
                        </div>
                      ) : (
                        p.adminNote && (
                          <div className="text-xs text-slate-600 bg-slate-50 px-3 py-2 rounded-lg">
                            <strong>Verification Note:</strong> {p.adminNote}
                          </div>
                        )
                      )}
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Dealers */}
        {tab === 'dealers' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#0B192C]">
              Manage Dealerships ({allDealersAdmin.length})
            </h2>
            <div className="divide-y divide-slate-100">
              {allDealersAdmin.map((d) => (
                <div key={d.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="text-xs font-semibold uppercase text-[#EA580C]">
                      {d.verificationStatus} · {d.subscriptionTier} tier
                    </div>
                    <h3 className="font-display text-base font-bold text-[#0B192C]">{d.showroomName}</h3>
                    <p className="text-xs text-slate-600">
                      {d.city} · {d.phone} · {d.email}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => verifyDealer(d.id, 'verified')}
                      className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      Verify Dealer
                    </button>
                    <button
                      type="button"
                      onClick={() => verifyDealer(d.id, 'rejected')}
                      className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: Users & RBAC */}
        {tab === 'users' && (
          <div className="space-y-6">
            {/* Credential Accounts Governance */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0B192C]">
                    Username & Password Accounts ({allLocalAccountsAdmin.length})
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Create separate Normal User or Dealer logins, disable/enable any username & password access, or reset account passwords.
                  </p>
                </div>
              </div>

              {acctActionMsg && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
                  {acctActionMsg}
                </div>
              )}

              {/* Create Normal User / Dealer Credentials Form */}
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setNewAccMsg(null);
                  setNewAccErr(null);
                  setNewAccCreating(true);
                  try {
                    await createAccountAsAdmin({
                      username: newAccUsername.trim(),
                      password: newAccPassword,
                      accountType: newAccType,
                      displayName: newAccName.trim(),
                      showroomName: newAccType === 'dealer' ? newAccShowroom.trim() : undefined,
                      phone: newAccPhone.trim(),
                      city: newAccCity,
                    });
                    setNewAccMsg(`Created ${newAccType === 'dealer' ? 'Dealer' : 'Normal User'} account @${newAccUsername.trim().toLowerCase()}`);
                    setNewAccUsername('');
                    setNewAccPassword('');
                    setNewAccName('');
                    setNewAccShowroom('');
                  } catch (err: any) {
                    setNewAccErr(err?.message || 'Could not create account.');
                  } finally {
                    setNewAccCreating(false);
                  }
                }}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
              >
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#0B192C]">
                  <UserPlus className="w-4 h-4 text-[#EA580C]" />
                  Create Separate Dealer / Normal User Login
                </div>
                {newAccErr && (
                  <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                    {newAccErr}
                  </div>
                )}
                {newAccMsg && (
                  <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                    {newAccMsg}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  <select
                    value={newAccType}
                    onChange={(e) => setNewAccType(e.target.value as 'user' | 'dealer')}
                    className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold"
                  >
                    <option value="user">Normal User Login</option>
                    <option value="dealer">Dealer Login</option>
                  </select>
                  <input
                    type="text"
                    required
                    minLength={3}
                    value={newAccUsername}
                    onChange={(e) => setNewAccUsername(e.target.value)}
                    placeholder="Username *"
                    className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newAccPassword}
                    onChange={(e) => setNewAccPassword(e.target.value)}
                    placeholder="Password (min 6) *"
                    className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs"
                  />
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={newAccName}
                    onChange={(e) => setNewAccName(e.target.value)}
                    placeholder="Full Name *"
                    className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs"
                  />
                  {newAccType === 'dealer' && (
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={newAccShowroom}
                      onChange={(e) => setNewAccShowroom(e.target.value)}
                      placeholder="Showroom Name *"
                      className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs"
                    />
                  )}
                  <input
                    type="tel"
                    required
                    value={newAccPhone}
                    onChange={(e) => setNewAccPhone(e.target.value)}
                    placeholder="Phone (+92...) *"
                    className="h-9 px-3 rounded-lg border border-slate-200 bg-white font-mono text-xs"
                  />
                  <select
                    value={newAccCity}
                    onChange={(e) => setNewAccCity(e.target.value)}
                    className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs"
                  >
                    {PAKISTAN_CITIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    disabled={newAccCreating}
                    className="h-9 px-4 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                  >
                    {newAccCreating ? 'Creating...' : 'Create Credentials'}
                  </button>
                </div>
              </form>

              {allLocalAccountsAdmin.length === 0 ? (
                <p className="text-sm text-slate-500">No username & password accounts loaded yet.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {allLocalAccountsAdmin.map((acc) => {
                    const isRootAdmin = acc.id === 'local_admin_root';
                    const pwdDraft = pwdDrafts[acc.id] || '';
                    return (
                      <div key={acc.id} className="py-3.5 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-sm text-[#0B192C]">
                              {acc.displayName}
                            </span>
                            <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                              @{acc.username}
                            </span>
                            <span
                              className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                                acc.role === 'super_admin' || acc.role === 'admin'
                                  ? 'bg-[#0B192C] text-white'
                                  : acc.role === 'dealer'
                                  ? 'bg-orange-100 text-[#EA580C]'
                                  : 'bg-slate-200 text-slate-700'
                              }`}
                            >
                              {acc.role}
                            </span>
                            {acc.disabled ? (
                              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-red-100 text-red-700">
                                Credentials Disabled
                              </span>
                            ) : (
                              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                                Active Login
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500 mt-1">
                            {acc.showroomName ? `${acc.showroomName} · ` : ''}
                            {acc.city || 'Pakistan'} · {acc.phone || 'No phone'}
                            {acc.email ? ` · ${acc.email}` : ''}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {!isRootAdmin ? (
                            <>
                              <button
                                type="button"
                                onClick={async () => {
                                  await updateLocalAccountAsAdmin(acc.id, { disabled: !acc.disabled });
                                  setAcctActionMsg(
                                    !acc.disabled
                                      ? `Disabled username & password for @${acc.username}.`
                                      : `Re-enabled username & password for @${acc.username}.`
                                  );
                                }}
                                className={`h-9 px-3 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                                  acc.disabled
                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                    : 'border-red-200 bg-red-50 text-red-700'
                                }`}
                              >
                                {acc.disabled ? <Lock className="w-3.5 h-3.5" /> : <Ban className="w-3.5 h-3.5" />}
                                {acc.disabled ? 'Enable Login' : 'Disable Username & Password'}
                              </button>

                              <button
                                type="button"
                                onClick={async () => {
                                  await updateLocalAccountAsAdmin(acc.id, { canPostAds: !acc.canPostAds });
                                  setAcctActionMsg(
                                    `${!acc.canPostAds ? 'Enabled' : 'Paused'} ad posting for @${acc.username}.`
                                  );
                                }}
                                className={`h-9 px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                                  acc.canPostAds
                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                    : 'border-amber-200 bg-amber-50 text-amber-800'
                                }`}
                              >
                                {acc.canPostAds ? 'Can Post Ads' : 'Posting Paused'}
                              </button>

                              <select
                                value={acc.role}
                                onChange={async (e) => {
                                  await updateLocalAccountAsAdmin(acc.id, { role: e.target.value as UserRole });
                                  setAcctActionMsg(`Updated role for @${acc.username}.`);
                                }}
                                className="h-9 px-2.5 rounded-lg border border-slate-200 text-xs font-semibold"
                              >
                                <option value="seller">Normal User</option>
                                <option value="dealer">Dealer</option>
                                <option value="buyer">Buyer Only</option>
                                <option value="admin">Admin</option>
                              </select>
                            </>
                          ) : (
                            <span className="text-xs font-semibold text-slate-500 px-2">
                              Primary Administrator Account
                            </span>
                          )}

                          <div className="flex items-center gap-1">
                            <input
                              type="password"
                              value={pwdDraft}
                              onChange={(e) =>
                                setPwdDrafts((prev) => ({ ...prev, [acc.id]: e.target.value }))
                              }
                              placeholder="New password"
                              className="w-28 h-9 px-2.5 rounded-lg border border-slate-200 text-xs"
                            />
                            <button
                              type="button"
                              disabled={pwdDraft.length < 6}
                              onClick={async () => {
                                await updateLocalAccountAsAdmin(acc.id, { newPassword: pwdDraft });
                                setPwdDrafts((prev) => ({ ...prev, [acc.id]: '' }));
                                setAcctActionMsg(`Password updated for @${acc.username}.`);
                              }}
                              className="h-9 px-2.5 rounded-lg bg-[#0B192C] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
                            >
                              <KeyRound className="w-3 h-3" />
                              Set Password
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Google Accounts (Firestore) */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <h2 className="font-display text-lg font-bold text-[#0B192C] mb-4">
                Google Sign-In Accounts, Posting Permissions & Account Balances ({allUsersAdmin.length})
              </h2>
              {allUsersAdmin.length === 0 ? (
                <p className="text-sm text-slate-500">
                  {user.authSource === 'credentials'
                    ? 'Google Firestore user list is accessible when signed in with the Google Admin account.'
                    : 'No external Google users registered in Firestore yet.'}
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {allUsersAdmin.map((u) => {
                    const canPost = u.canPostAds !== false;
                    const walletVal = walletDrafts[u.uid] ?? (u.walletBalancePkr || 0);
                    return (
                    <div key={u.uid} className="py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                      <div>
                        <div className="font-semibold text-sm text-[#0B192C]">{u.displayName}</div>
                        <div className="text-xs text-slate-500">
                          {u.email} · {u.city || 'Pakistan'} · Verified Wallet: {formatPKR(u.walletBalancePkr || 0)}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min={0}
                            step={500}
                            value={walletVal}
                            onChange={(e) =>
                              setWalletDrafts((prev) => ({ ...prev, [u.uid]: Number(e.target.value) }))
                            }
                            className="w-28 h-9 px-2.5 rounded-lg border border-slate-200 font-mono text-xs tabular-nums"
                            aria-label={`Wallet PKR for ${u.displayName}`}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              adminUpdateUserGovernance(u.uid, { walletBalancePkr: Number(walletVal) || 0 })
                            }
                            className="h-9 px-3 rounded-lg bg-[#0B192C] text-white text-xs font-semibold cursor-pointer"
                          >
                            Set Wallet
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => adminUpdateUserGovernance(u.uid, { canPostAds: !canPost })}
                          className={`h-9 px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                            canPost
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                              : 'border-red-200 bg-red-50 text-red-700'
                          }`}
                        >
                          {canPost ? 'Can Post Ads' : 'Posting Paused'}
                        </button>

                        <select
                          value={u.role}
                          onChange={(e) =>
                            adminUpdateUserGovernance(u.uid, { role: e.target.value as UserRole })
                          }
                          className="h-9 px-3 rounded-lg border border-slate-200 text-xs font-semibold"
                        >
                          <option value="buyer">Normal User (Buyer)</option>
                          <option value="seller">Individual Seller</option>
                          <option value="dealer">Dealer</option>
                          <option value="admin">Admin</option>
                          <option value="super_admin">Super Admin</option>
                        </select>
                      </div>
                    </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: New Cars Catalog (Admin Only) */}
        {tab === 'new-cars' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form onSubmit={handleAddOrUpdateNewCar} className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-[#0B192C]">
                  {editingNewCarId ? 'Edit New Car Model' : 'Add New Car Model'}
                </h2>
                {editingNewCarId && (
                  <button
                    type="button"
                    onClick={resetNewCarForm}
                    className="text-xs font-semibold text-slate-500 hover:text-[#0B192C] cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              {ncStatusMsg && (
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
                  {ncStatusMsg}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Make *</label>
                  <input
                    type="text"
                    required
                    value={ncMake}
                    onChange={(e) => setNcMake(e.target.value)}
                    placeholder="Make (e.g. Toyota)"
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Model *</label>
                  <input
                    type="text"
                    required
                    value={ncModel}
                    onChange={(e) => setNcModel(e.target.value)}
                    placeholder="Model (e.g. Yaris)"
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1">Variant / Trim *</label>
                <input
                  type="text"
                  required
                  value={ncVariant}
                  onChange={(e) => setNcVariant(e.target.value)}
                  placeholder="Variant (e.g. ATIV X CVT 1.5)"
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Model Year *</label>
                  <input
                    type="number"
                    min={2020}
                    max={2027}
                    required
                    value={ncYear}
                    onChange={(e) => setNcYear(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Ex-Factory Price (PKR) *</label>
                  <input
                    type="number"
                    min={500000}
                    required
                    value={ncPrice}
                    onChange={(e) => setNcPrice(Number(e.target.value))}
                    placeholder="Price PKR"
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Body</label>
                  <select value={ncBody} onChange={(e) => setNcBody(e.target.value)} className="w-full h-10 px-2 rounded-xl border border-slate-200 text-xs">
                    <option>Sedan</option>
                    <option>Hatchback</option>
                    <option>SUV</option>
                    <option>Crossover</option>
                    <option>Pickup</option>
                    <option>MPV</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Fuel</label>
                  <select value={ncFuel} onChange={(e) => setNcFuel(e.target.value)} className="w-full h-10 px-2 rounded-xl border border-slate-200 text-xs">
                    <option>Petrol</option>
                    <option>Hybrid</option>
                    <option>Electric</option>
                    <option>Diesel</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Transmission</label>
                  <input
                    type="text"
                    required
                    value={ncTransmission}
                    onChange={(e) => setNcTransmission(e.target.value)}
                    className="w-full h-10 px-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">CC (0 EV)</label>
                  <input
                    type="number"
                    min={0}
                    value={ncCc}
                    onChange={(e) => setNcCc(Number(e.target.value))}
                    className="w-full h-10 px-2 rounded-xl border border-slate-200 text-xs tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Horsepower</label>
                  <input
                    type="text"
                    required
                    value={ncHorsepower}
                    onChange={(e) => setNcHorsepower(e.target.value)}
                    className="w-full h-9 px-3 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Torque</label>
                  <input
                    type="text"
                    required
                    value={ncTorqueNm}
                    onChange={(e) => setNcTorqueNm(e.target.value)}
                    className="w-full h-9 px-3 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Fuel Economy</label>
                  <input
                    type="text"
                    required
                    value={ncFuelEconomyKmpl}
                    onChange={(e) => setNcFuelEconomyKmpl(e.target.value)}
                    className="w-full h-9 px-3 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Availability</label>
                  <select
                    value={ncAvailability}
                    onChange={(e) => setNcAvailability(e.target.value as NewCar['availability'])}
                    className="w-full h-9 px-2 rounded-xl border border-slate-200 text-xs"
                  >
                    <option value="Available">Available</option>
                    <option value="Booking Open">Booking Open</option>
                    <option value="Coming Soon">Coming Soon</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Ground Clearance (mm)</label>
                  <input
                    type="number"
                    min={50}
                    required
                    value={ncGroundClearanceMm}
                    onChange={(e) => setNcGroundClearanceMm(Number(e.target.value))}
                    className="w-full h-9 px-3 rounded-xl border border-slate-200 text-xs tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Airbags</label>
                  <input
                    type="number"
                    min={0}
                    max={14}
                    required
                    value={ncAirbags}
                    onChange={(e) => setNcAirbags(Number(e.target.value))}
                    className="w-full h-9 px-3 rounded-xl border border-slate-200 text-xs tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Warranty</label>
                  <input
                    type="text"
                    required
                    value={ncWarranty}
                    onChange={(e) => setNcWarranty(e.target.value)}
                    className="w-full h-9 px-3 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Dimensions</label>
                  <input
                    type="text"
                    required
                    value={ncDimensions}
                    onChange={(e) => setNcDimensions(e.target.value)}
                    className="w-full h-9 px-3 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1">Infotainment</label>
                <input
                  type="text"
                  required
                  value={ncInfotainment}
                  onChange={(e) => setNcInfotainment(e.target.value)}
                  className="w-full h-9 px-3 rounded-xl border border-slate-200 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1">Safety Features (comma-separated)</label>
                <input
                  type="text"
                  required
                  value={ncSafetyText}
                  onChange={(e) => setNcSafetyText(e.target.value)}
                  className="w-full h-9 px-3 rounded-xl border border-slate-200 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Pros (comma-separated)</label>
                  <input
                    type="text"
                    required
                    value={ncProsText}
                    onChange={(e) => setNcProsText(e.target.value)}
                    className="w-full h-9 px-3 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Cons (comma-separated)</label>
                  <input
                    type="text"
                    required
                    value={ncConsText}
                    onChange={(e) => setNcConsText(e.target.value)}
                    className="w-full h-9 px-3 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1">Photo Preset or Image URL</label>
                <select
                  value={Object.values(CAR_IMAGES).includes(ncImage) ? ncImage : '__custom__'}
                  onChange={(e) => {
                    if (e.target.value !== '__custom__') setNcImage(e.target.value);
                  }}
                  className="w-full h-9 px-3 rounded-xl border border-slate-200 text-xs mb-1.5"
                >
                  <option value={CAR_IMAGES.corolla}>Sedan White Studio</option>
                  <option value={CAR_IMAGES.civic}>Sedan Silver Sport</option>
                  <option value={CAR_IMAGES.sportage}>SUV Black Showroom</option>
                  <option value={CAR_IMAGES.alto}>Hatchback Grey</option>
                  <option value={CAR_IMAGES.tucson}>SUV Navy Blue</option>
                  <option value="__custom__">Custom Image URL</option>
                </select>
                <input
                  type="text"
                  required
                  value={ncImage}
                  onChange={(e) => setNcImage(e.target.value)}
                  placeholder="https://... or /src/assets/..."
                  className="w-full h-9 px-3 rounded-xl border border-slate-200 text-xs"
                />
              </div>

              <button
                type="submit"
                disabled={ncSaving}
                className="w-full py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                {ncSaving
                  ? 'Saving...'
                  : editingNewCarId
                  ? 'Update New Car Model'
                  : 'Save New Car to Catalog'}
              </button>
            </form>

            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 divide-y divide-slate-100">
              <h2 className="font-display text-lg font-bold text-[#0B192C] pb-3">
                Active New Cars ({newCars.length})
              </h2>
              {newCars.map((c) => (
                <div key={c.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-emerald-700">
                      {c.availability} · {c.bodyType} · {c.fuelType}
                    </div>
                    <div className="font-semibold text-sm text-[#0B192C] truncate">
                      {c.year} {c.make} {c.model} — {c.variant}
                    </div>
                    <div className="font-mono text-xs text-[#EA580C] tabular-nums">{formatPKR(c.pricePkr)}</div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleStartEditNewCar(c)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-[#0B192C] hover:bg-slate-50 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteNewCar(c.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                      aria-label="Delete new car"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: Articles CMS */}
        {tab === 'articles' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form onSubmit={handlePublishArticle} className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
              <h2 className="font-display text-lg font-bold text-[#0B192C]">Publish News or Review</h2>
              <input
                type="text"
                required
                minLength={5}
                value={artTitle}
                onChange={(e) => setArtTitle(e.target.value)}
                placeholder="Article Headline"
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
              />
              <select
                value={artCategory}
                onChange={(e) => setArtCategory(e.target.value as ArticleCategory)}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
              >
                {['Car Review', 'Launch', 'Automotive News', 'Price Update', 'Buying Guide', 'Maintenance'].map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <select
                value={artCover}
                onChange={(e) => setArtCover(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
              >
                <option value={CAR_IMAGES.civic}>Honda Civic Cover</option>
                <option value={CAR_IMAGES.corolla}>Toyota Corolla Cover</option>
                <option value={CAR_IMAGES.sportage}>Kia Sportage Cover</option>
                <option value={CAR_IMAGES.heroSuv}>Highway SUV Cover</option>
                <option value={CAR_IMAGES.alto}>Suzuki Alto Cover</option>
              </select>
              <textarea
                rows={2}
                required
                minLength={10}
                value={artSummary}
                onChange={(e) => setArtSummary(e.target.value)}
                placeholder="Short summary..."
                className="w-full p-3 rounded-xl border border-slate-200 text-sm"
              />
              <textarea
                rows={5}
                required
                minLength={20}
                value={artContent}
                onChange={(e) => setArtContent(e.target.value)}
                placeholder="Full editorial content..."
                className="w-full p-3 rounded-xl border border-slate-200 text-sm"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#EA580C] text-white text-sm font-semibold cursor-pointer"
              >
                Publish Article
              </button>
            </form>

            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 divide-y divide-slate-100">
              <h2 className="font-display text-lg font-bold text-[#0B192C] pb-3">
                Published Articles ({allArticlesAdmin.length})
              </h2>
              {allArticlesAdmin.map((a) => (
                <div key={a.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#EA580C]">{a.category}</div>
                    <div className="text-sm font-semibold text-[#0B192C] truncate">{a.title}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteArticle(a.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                    aria-label="Delete article"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: Reports */}
        {tab === 'reports' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <h2 className="font-display text-lg font-bold text-[#0B192C] mb-4">
              Listing Reports & Complaints ({reports.length})
            </h2>
            {reports.length === 0 ? (
              <p className="text-sm text-slate-500 py-6">No user reports flagged.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {reports.map((r) => (
                  <div key={r.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold uppercase text-[#EA580C]">{r.status} · {r.reason}</div>
                      <div className="text-sm font-bold text-[#0B192C]">{r.vehicleTitle}</div>
                      <p className="text-xs text-slate-600 mt-0.5">{r.details}</p>
                    </div>
                    {r.status === 'open' && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => resolveReport(r.id, 'resolved')}
                          className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                        >
                          Resolve
                        </button>
                        <button
                          type="button"
                          onClick={() => resolveReport(r.id, 'dismissed')}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                          Dismiss
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 6B: Support Tickets */}
        {tab === 'tickets' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#0B192C]">
              Customer Support Tickets ({supportTickets.length})
            </h2>
            {supportTickets.length === 0 ? (
              <p className="text-sm text-slate-500 py-6">No customer support tickets submitted yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {supportTickets.map((t) => (
                  <div key={t.id} className="py-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-semibold uppercase text-[#EA580C]">
                          {t.status.replace('_', ' ')} · {t.category}
                        </span>
                        <h3 className="text-sm font-bold text-[#0B192C]">{t.subject}</h3>
                        <p className="text-xs text-slate-500">
                          {t.name} · {t.email} · {t.phone}
                        </p>
                      </div>
                      <span className="text-xs text-slate-400">{formatDateDisplay(t.createdAt)}</span>
                    </div>
                    <p className="text-xs text-slate-700">{t.message}</p>
                    <div className="flex flex-col sm:flex-row gap-2 pt-1">
                      <input
                        type="text"
                        value={ticketReplies[t.id] ?? t.adminReply ?? ''}
                        onChange={(e) => setTicketReplies((p) => ({ ...p, [t.id]: e.target.value }))}
                        placeholder="Write support response..."
                        className="flex-1 h-9 px-3 rounded-lg border border-slate-200 text-xs"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            updateSupportTicket(
                              t.id,
                              'in_progress',
                              ticketReplies[t.id] ?? t.adminReply ?? 'Reviewing your request.'
                            )
                          }
                          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-[#0B192C] cursor-pointer"
                        >
                          Mark In Progress
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateSupportTicket(
                              t.id,
                              'resolved',
                              ticketReplies[t.id] ?? t.adminReply ?? 'Issue resolved.'
                            )
                          }
                          className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                        >
                          Resolve Ticket
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 6C: Homepage Promotional Banners */}
        {tab === 'banners' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await saveHomepageBanner({
                  title: bannerTitle,
                  subtitle: bannerSubtitle,
                  ctaLabel: bannerCta,
                  targetPage: bannerTarget,
                  active: true,
                  sortOrder: Number(bannerOrder),
                });
                setBannerTitle('');
                setBannerSubtitle('');
              }}
              className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-3"
            >
              <h2 className="font-display text-lg font-bold text-[#0B192C]">
                Add Promotional Banner
              </h2>
              <input
                type="text"
                required
                minLength={3}
                value={bannerTitle}
                onChange={(e) => setBannerTitle(e.target.value)}
                placeholder="Banner Title (e.g. Zero-Meter Hybrid Deals 2026)"
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
              />
              <textarea
                rows={3}
                required
                minLength={5}
                value={bannerSubtitle}
                onChange={(e) => setBannerSubtitle(e.target.value)}
                placeholder="Banner Subtitle / Offer Details"
                className="w-full p-3 rounded-xl border border-slate-200 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={bannerCta}
                  onChange={(e) => setBannerCta(e.target.value)}
                  placeholder="Button Text"
                  className="h-10 px-3 rounded-xl border border-slate-200 text-sm"
                />
                <select
                  value={bannerTarget}
                  onChange={(e) => setBannerTarget(e.target.value as AppPage)}
                  className="h-10 px-3 rounded-xl border border-slate-200 text-sm"
                >
                  <option value="buy">Buy Used Cars</option>
                  <option value="new-cars">New Cars</option>
                  <option value="dealers">Dealers</option>
                  <option value="sell">Sell Car</option>
                  <option value="compare">Compare Cars</option>
                </select>
              </div>
              <input
                type="number"
                min={0}
                max={100}
                value={bannerOrder}
                onChange={(e) => setBannerOrder(Number(e.target.value))}
                placeholder="Sort Order"
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm tabular-nums"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#EA580C] text-white text-sm font-semibold cursor-pointer"
              >
                Publish Homepage Banner
              </button>
            </form>

            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 divide-y divide-slate-100">
              <h2 className="font-display text-lg font-bold text-[#0B192C] pb-3">
                Active & Scheduled Banners ({allHomepageBannersAdmin.length})
              </h2>
              {allHomepageBannersAdmin.length === 0 ? (
                <p className="text-sm text-slate-500 py-6">No custom promotional banners created yet.</p>
              ) : (
                allHomepageBannersAdmin.map((b) => (
                  <div key={b.id} className="py-3.5 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold text-[#EA580C]">
                        Order #{b.sortOrder} · {b.active ? 'Active' : 'Paused'}
                      </div>
                      <div className="text-sm font-bold text-[#0B192C]">{b.title}</div>
                      <p className="text-xs text-slate-600">{b.subtitle}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => saveHomepageBanner({ ...b, active: !b.active }, b.id)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                      >
                        {b.active ? 'Pause' : 'Activate'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteHomepageBanner(b.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                        aria-label="Delete banner"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 7: Settings */}
        {tab === 'settings' && (
          <form onSubmit={handleSaveSettings} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 max-w-2xl">
            <h2 className="font-display text-lg font-bold text-[#0B192C]">
              Homepage Banners, Company Account & Featured Pricing
            </h2>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Hero Banner Headline</label>
              <input
                type="text"
                required
                value={heroHeadline}
                onChange={(e) => setHeroHeadline(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Hero Banner Subtitle</label>
              <input
                type="text"
                required
                value={heroSubtitle}
                onChange={(e) => setHeroSubtitle(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Platform WhatsApp Support Number (+92)</label>
                <input
                  type="tel"
                  required
                  value={supportWhatsapp}
                  onChange={(e) => setSupportWhatsapp(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Featured Ad Fee (PKR)</label>
                <input
                  type="number"
                  min={500}
                  max={100000}
                  required
                  value={featuredAdPricePkr}
                  onChange={(e) => setFeaturedAdPricePkr(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 font-mono text-sm tabular-nums"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Company Bank Name</label>
                <input
                  type="text"
                  required
                  value={companyBankName}
                  onChange={(e) => setCompanyBankName(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Company Account Title</label>
                <input
                  type="text"
                  required
                  value={companyAccountTitle}
                  onChange={(e) => setCompanyAccountTitle(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Company Account / IBAN</label>
                <input
                  type="text"
                  required
                  value={companyAccountNumber}
                  onChange={(e) => setCompanyAccountNumber(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Company Easypaisa / JazzCash / Raast</label>
                <input
                  type="text"
                  required
                  value={companyEasypaisaNumber}
                  onChange={(e) => setCompanyEasypaisaNumber(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 font-mono text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Supported Cities (comma-separated)</label>
              <input
                type="text"
                required
                value={citiesText}
                onChange={(e) => setCitiesText(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Active Car Makes (comma-separated)</label>
              <input
                type="text"
                required
                value={makesText}
                onChange={(e) => setMakesText(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#EA580C] text-white text-sm font-semibold cursor-pointer"
              >
                Save Website Settings
              </button>
              {settingsSaved && (
                <span className="text-xs font-semibold text-emerald-700">Settings saved!</span>
              )}
            </div>
          </form>
        )}

        {/* TAB 8: Activity Logs */}
        {tab === 'logs' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <h2 className="font-display text-lg font-bold text-[#0B192C] mb-4">
              Administrative Activity Logs ({activityLogs.length})
            </h2>
            {activityLogs.length === 0 ? (
              <p className="text-sm text-slate-500">No administrative actions logged yet.</p>
            ) : (
              <div className="divide-y divide-slate-100 text-xs">
                {activityLogs.map((log) => (
                  <div key={log.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="font-mono font-bold text-[#0B192C]">{log.action}</span>{' '}
                      <span className="text-slate-600">— {log.details}</span>
                    </div>
                    <div className="text-slate-500 tabular-nums">
                      {log.actorEmail} · {formatDateDisplay(log.createdAt)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Admin Modify & Assign Vehicle Modal */}
      {editingVehicle && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden my-auto">
            <div className="px-6 py-4 bg-[#0B192C] text-white flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">
                Modify & Assign Advertisement
              </h3>
              <button
                type="button"
                onClick={() => setEditingVehicle(null)}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveModifyVehicle} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600 mb-1">Listing Title *</label>
                  <input
                    type="text"
                    required
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Make *</label>
                  <input
                    type="text"
                    required
                    value={editMake}
                    onChange={(e) => setEditMake(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Model *</label>
                  <input
                    type="text"
                    required
                    value={editModel}
                    onChange={(e) => setEditModel(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Variant</label>
                  <input
                    type="text"
                    value={editVariant}
                    onChange={(e) => setEditVariant(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">City *</label>
                  <select
                    value={editCity}
                    onChange={(e) => setEditCity(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                  >
                    {PAKISTAN_CITIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Year *</label>
                  <input
                    type="number"
                    required
                    value={editYear}
                    onChange={(e) => setEditYear(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Price (PKR) *</label>
                  <input
                    type="number"
                    required
                    value={editPricePkr}
                    onChange={(e) => setEditPricePkr(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 font-mono text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Mileage (km) *</label>
                  <input
                    type="number"
                    required
                    value={editMileageKm}
                    onChange={(e) => setEditMileageKm(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Ad Status *</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as VehicleStatus)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                  >
                    <option value="active">Active (Live)</option>
                    <option value="pending">Pending Moderation</option>
                    <option value="draft">Draft</option>
                    <option value="rejected">Rejected</option>
                    <option value="sold">Sold</option>
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-2.5 p-3 rounded-xl border border-orange-200 bg-orange-50/50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editFeatured}
                  onChange={(e) => setEditFeatured(e.target.checked)}
                  className="w-4 h-4 accent-[#EA580C]"
                />
                <span className="text-xs font-bold text-[#0B192C]">
                  Mark as Featured Advertisement
                </span>
              </label>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 space-y-3">
                <h4 className="text-xs font-bold uppercase text-[#0B192C]">
                  Assign Listing Owner / Dealership
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Quick Pick Registered User</label>
                    <select
                      value={
                        allUsersAdmin.some((u) => u.uid === editSellerId) ||
                        allLocalAccountsAdmin.some((a) => a.id === editSellerId)
                          ? editSellerId
                          : ''
                      }
                      onChange={(e) => {
                        const foundGoogle = allUsersAdmin.find((u) => u.uid === e.target.value);
                        if (foundGoogle) {
                          setEditSellerId(foundGoogle.uid);
                          setEditSellerName(foundGoogle.displayName);
                          if (foundGoogle.phone) setEditSellerPhone(foundGoogle.phone);
                          setEditSellerType(foundGoogle.role === 'dealer' ? 'dealer' : 'individual');
                          return;
                        }
                        const foundLocal = allLocalAccountsAdmin.find((a) => a.id === e.target.value);
                        if (foundLocal) {
                          setEditSellerId(foundLocal.id);
                          setEditSellerName(foundLocal.showroomName || foundLocal.displayName);
                          if (foundLocal.phone) setEditSellerPhone(foundLocal.phone);
                          setEditSellerType(foundLocal.role === 'dealer' ? 'dealer' : 'individual');
                        }
                      }}
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs"
                    >
                      <option value="">-- Select registered user --</option>
                      {allLocalAccountsAdmin.map((a) => (
                        <option key={a.id} value={a.id}>
                          @{a.username} — {a.showroomName || a.displayName} ({a.role})
                        </option>
                      ))}
                      {allUsersAdmin.map((u) => (
                        <option key={u.uid} value={u.uid}>
                          {u.displayName} ({u.email})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Assign to Dealership (Optional)</label>
                    <select
                      value={editDealerId}
                      onChange={(e) => {
                        const d = allDealersAdmin.find((item) => item.id === e.target.value);
                        setEditDealerId(e.target.value);
                        if (d) {
                          setEditSellerType('dealer');
                          setEditSellerName(d.showroomName);
                          setEditSellerPhone(d.phone);
                          if (d.ownerId && !d.ownerId.startsWith('seed_')) {
                            setEditSellerId(d.ownerId);
                          }
                        }
                      }}
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs"
                    >
                      <option value="">-- None / Individual --</option>
                      {allDealersAdmin.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.showroomName} ({d.city})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Seller Name *</label>
                    <input
                      type="text"
                      required
                      value={editSellerName}
                      onChange={(e) => setEditSellerName(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Seller Phone *</label>
                    <input
                      type="tel"
                      required
                      value={editSellerPhone}
                      onChange={(e) => setEditSellerPhone(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 font-mono text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Seller Type</label>
                    <select
                      value={editSellerType}
                      onChange={(e) => setEditSellerType(e.target.value as 'individual' | 'dealer')}
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                    >
                      <option value="individual">Individual</option>
                      <option value="dealer">Dealer</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Seller UID *</label>
                    <input
                      type="text"
                      required
                      value={editSellerId}
                      onChange={(e) => setEditSellerId(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 font-mono text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-600 mb-1">Assignment Note (Optional)</label>
                    <input
                      type="text"
                      value={editAssignedNote}
                      onChange={(e) => setEditAssignedNote(e.target.value)}
                      placeholder="e.g. Assigned to Lahore showroom manager"
                      className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingVehicle(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-5 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  {savingEdit ? 'Saving...' : 'Save Changes & Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Payment Receipt Preview Modal */}
      {previewProofUrl && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl">
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
              <span className="text-sm font-bold text-[#0B192C]">Customer Payment Receipt</span>
              <button
                type="button"
                onClick={() => setPreviewProofUrl(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 bg-slate-100 flex items-center justify-center">
              <img
                src={previewProofUrl}
                alt="Customer payment receipt"
                referrerPolicy="no-referrer"
                className="max-h-[70vh] rounded-lg object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
