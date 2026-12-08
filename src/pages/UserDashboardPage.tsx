import { useEffect, useMemo, useState } from 'react';
import {
  CarFront,
  CheckCircle2,
  Clock,
  Edit3,
  Heart,
  Landmark,
  LayoutDashboard,
  MessageSquare,
  Plus,
  RefreshCw,
  Settings,
  Sparkles,
  Trash2,
  Wallet,
} from 'lucide-react';
import { useMarketplace } from '../contexts/FirebaseContext';
import { PAKISTAN_CITIES } from '../data/pakistanCatalog';
import { FeaturedPaymentRequestType, Vehicle, VehicleStatus } from '../types/marketplace';
import { formatDateDisplay, formatPKR } from '../utils/formatters';
import { SeoHead } from '../components/SeoHead';
import { FeaturedPaymentModal } from '../components/FeaturedPaymentModal';

interface UserDashboardPageProps {
  onCreateAd: () => void;
  onEditAd: (vehicle: Vehicle) => void;
  onViewVehicle: (vehicle: Vehicle) => void;
  initialFeaturedVehicle?: Vehicle | null;
  onClearInitialFeatured?: () => void;
}

type TabKey = 'ads' | 'wallet' | 'saved' | 'inquiries' | 'profile';

export function UserDashboardPage({
  onCreateAd,
  onEditAd,
  onViewVehicle,
  initialFeaturedVehicle = null,
  onClearInitialFeatured,
}: UserDashboardPageProps) {
  const {
    user,
    userProfile,
    myVehicles,
    vehicles,
    favorites,
    inquiries,
    featuredPayments,
    siteSettings,
    signInWithRole,
    setAuthModalOpen,
    setAuthModalMode,
    setLoginIntent,
    updateMyProfile,
    updateVehicleStatus,
    deleteVehicleAd,
    toggleFavorite,
    replyToInquiry,
  } = useMarketplace();

  const [activeTab, setActiveTab] = useState<TabKey>('ads');
  const [statusFilter, setStatusFilter] = useState<'all' | VehicleStatus>('all');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentModalMode, setPaymentModalMode] = useState<FeaturedPaymentRequestType>('featured_ad');
  const [paymentTargetVehicle, setPaymentTargetVehicle] = useState<Vehicle | null>(null);

  // Profile state
  const [displayName, setDisplayName] = useState(userProfile?.displayName || user?.displayName || '');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [city, setCity] = useState(userProfile?.city || 'Lahore');
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    if (initialFeaturedVehicle) {
      setPaymentTargetVehicle(initialFeaturedVehicle);
      setPaymentModalMode('featured_ad');
      setPaymentModalOpen(true);
    }
  }, [initialFeaturedVehicle]);

  const featuredFee = siteSettings.featuredAdPricePkr || 3500;
  const walletBalance = userProfile?.walletBalancePkr || 0;
  const pendingVerificationAmount = useMemo(() => {
    return featuredPayments
      .filter((p) => p.status === 'pending_verification')
      .reduce((acc, p) => acc + p.amountPkr, 0);
  }, [featuredPayments]);

  const sortedPayments = useMemo(() => {
    const getMs = (v: any) =>
      typeof v?.toMillis === 'function' ? v.toMillis() : new Date(v || 0).getTime() || 0;
    return [...featuredPayments].sort((a, b) => getMs(b.createdAt) - getMs(a.createdAt));
  }, [featuredPayments]);

  const openPaymentModal = (mode: FeaturedPaymentRequestType, vehicle: Vehicle | null = null) => {
    setPaymentModalMode(mode);
    setPaymentTargetVehicle(vehicle);
    setPaymentModalOpen(true);
  };

  const filteredMyAds = useMemo(() => {
    return myVehicles.filter((v) => statusFilter === 'all' || v.status === statusFilter);
  }, [myVehicles, statusFilter]);

  const counts = useMemo(() => {
    return {
      all: myVehicles.length,
      active: myVehicles.filter((v) => v.status === 'active').length,
      pending: myVehicles.filter((v) => v.status === 'pending').length,
      draft: myVehicles.filter((v) => v.status === 'draft').length,
      rejected: myVehicles.filter((v) => v.status === 'rejected').length,
      sold: myVehicles.filter((v) => v.status === 'sold').length,
    };
  }, [myVehicles]);

  if (!user) {
    return (
      <div className="bg-slate-50 min-h-[70vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4">
          <LayoutDashboard className="w-10 h-10 text-[#EA580C] mx-auto" />
          <h1 className="font-display text-2xl font-bold text-[#0B192C]">
            Sign in to Your Account
          </h1>
          <p className="text-sm text-slate-600">
            Manage your car advertisements, account balance, featured ad payments, and buyer inquiries securely.
          </p>
          <button
            type="button"
            onClick={() => {
              setLoginIntent('user');
              setAuthModalMode('login');
              setAuthModalOpen(true);
            }}
            className="w-full py-3 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold cursor-pointer"
          >
            Login / Register Account
          </button>
          <button
            type="button"
            onClick={() => signInWithRole('user')}
            className="w-full py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#0B192C] cursor-pointer"
          >
            Continue with Google ID (Optional)
          </button>
        </div>
      </div>
    );
  }

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateMyProfile({
      displayName: displayName || user.displayName || 'Move Wheels Member',
      phone,
      city,
    });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2000);
  };

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <SeoHead
        title="My Account Dashboard — Move Wheels"
        description="Manage your vehicle listings, saved cars, buyer inquiries, and profile settings on Move Wheels."
        canonicalPath="/dashboard"
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B192C]">
              Account Dashboard
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              {userProfile?.displayName || user.displayName} · {user.email}
            </p>
          </div>
          <button
            type="button"
            onClick={onCreateAd}
            className="px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Post New Car Ad
          </button>
        </div>

        {/* Account Balance & Featured Ad Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs text-slate-500">Account Wallet Balance</div>
              <div className="font-mono text-xl font-bold text-[#0B192C] mt-0.5 tabular-nums">
                {formatPKR(walletBalance)}
              </div>
            </div>
            <button
              type="button"
              onClick={() => openPaymentModal('wallet_topup', null)}
              className="px-3 py-2 rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              Add Funds
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs text-slate-500">Pending Company Verification</div>
              <div className="font-mono text-xl font-bold text-amber-700 mt-0.5 tabular-nums">
                {formatPKR(pendingVerificationAmount)}
              </div>
            </div>
            <span className="text-[11px] font-semibold text-slate-500">
              {featuredPayments.filter((p) => p.status === 'pending_verification').length} pending
            </span>
          </div>

          <div className="bg-white border border-orange-200 rounded-2xl p-4 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs text-slate-500">Featured Ad Placement</div>
              <div className="font-mono text-xl font-bold text-[#EA580C] mt-0.5 tabular-nums">
                {formatPKR(featuredFee)}
              </div>
            </div>
            <button
              type="button"
              onClick={() => openPaymentModal('featured_ad', null)}
              className="px-3 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold cursor-pointer whitespace-nowrap inline-flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Feature an Ad
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sidebar */}
          <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-3 space-y-1">
            {[
              { key: 'ads', label: `My Advertisements (${myVehicles.length})`, icon: CarFront },
              { key: 'wallet', label: `Wallet & Payments (${featuredPayments.length})`, icon: Wallet },
              { key: 'saved', label: `Saved Cars (${favorites.length})`, icon: Heart },
              { key: 'inquiries', label: `Messages & Inquiries (${inquiries.length})`, icon: MessageSquare },
              { key: 'profile', label: 'Profile & Settings', icon: Settings },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key as TabKey)}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-left text-sm font-medium flex items-center gap-2.5 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0B192C] text-white'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </aside>

          {/* Main Panel */}
          <div className="lg:col-span-9">
            {activeTab === 'ads' && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <h2 className="font-display text-lg font-bold text-[#0B192C]">
                    My Vehicle Listings
                  </h2>
                  <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl">
                    {(['all', 'active', 'pending', 'draft', 'rejected', 'sold'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStatusFilter(st)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                          statusFilter === st
                            ? 'bg-white text-[#0B192C] shadow-sm'
                            : 'text-slate-600 hover:text-[#0B192C]'
                        }`}
                      >
                        {st} ({counts[st]})
                      </button>
                    ))}
                  </div>
                </div>

                {filteredMyAds.length === 0 ? (
                  <div className="py-12 text-center">
                    <p className="text-sm text-slate-600 mb-4">
                      No advertisements found in this status category.
                    </p>
                    <button
                      type="button"
                      onClick={onCreateAd}
                      className="px-4 py-2.5 rounded-xl bg-[#EA580C] text-white text-xs font-semibold cursor-pointer"
                    >
                      Post Your First Car
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {filteredMyAds.map((ad) => {
                      const hasPendingFeaturedPayment = featuredPayments.some(
                        (p) =>
                          p.requestType === 'featured_ad' &&
                          p.vehicleId === ad.id &&
                          p.status === 'pending_verification'
                      );
                      return (
                      <div key={ad.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-4 min-w-0">
                          <img
                            src={ad.images[0]}
                            alt={ad.title}
                            referrerPolicy="no-referrer"
                            className="w-24 h-18 rounded-xl object-cover bg-slate-100 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                              <span className="font-semibold uppercase text-[#EA580C]">{ad.status}</span>
                              {ad.isFeatured && (
                                <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                                  <Sparkles className="w-3 h-3" />
                                  Featured Live
                                </span>
                              )}
                              {!ad.isFeatured && hasPendingFeaturedPayment && (
                                <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                                  <Clock className="w-3 h-3" />
                                  Featured Payment Verifying
                                </span>
                              )}
                              <span aria-hidden="true">·</span>
                              <span>{ad.city}</span>
                              <span aria-hidden="true">·</span>
                              <span>{formatDateDisplay(ad.updatedAt)}</span>
                            </div>
                            <h3 className="font-display text-base font-bold text-[#0B192C] truncate mt-0.5">
                              {ad.year} {ad.title}
                            </h3>
                            <p className="font-mono text-sm font-semibold text-slate-800 tabular-nums">
                              {formatPKR(ad.pricePkr)}
                            </p>
                            {ad.status === 'rejected' && ad.rejectionReason && (
                              <p className="text-xs text-red-600 mt-1">
                                Moderation note: {ad.rejectionReason}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {ad.status !== 'sold' && !ad.isFeatured && !hasPendingFeaturedPayment && (
                            <button
                              type="button"
                              onClick={() => openPaymentModal('featured_ad', ad)}
                              className="px-3 py-1.5 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              Make Featured ({formatPKR(featuredFee)})
                            </button>
                          )}
                          {ad.status === 'active' && (
                            <button
                              type="button"
                              onClick={() => onViewVehicle(ad)}
                              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                              View
                            </button>
                          )}
                          {ad.status !== 'sold' && (
                            <button
                              type="button"
                              onClick={() => onEditAd(ad)}
                              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              Edit
                            </button>
                          )}
                          {(ad.status === 'draft' || ad.status === 'rejected') && (
                            <button
                              type="button"
                              onClick={() => updateVehicleStatus(ad.id, 'pending')}
                              className="px-3 py-1.5 rounded-lg bg-[#0B192C] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <RefreshCw className="w-3.5 h-3.5" />
                              Submit / Renew
                            </button>
                          )}
                          {ad.status === 'active' && (
                            <button
                              type="button"
                              onClick={() => updateVehicleStatus(ad.id, 'sold')}
                              className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                            >
                              Mark Sold
                            </button>
                          )}
                          {ad.status !== 'sold' && (
                            <button
                              type="button"
                              onClick={() => deleteVehicleAd(ad.id)}
                              className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                              aria-label="Delete listing"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'wallet' && (
              <div className="space-y-6">
                <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#0B192C]">
                        Account Balance & Company Payment Procedure
                      </h2>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Add funds to your Move Wheels account or pay directly into our verified company account to promote your listing as a Featured Ad.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => openPaymentModal('wallet_topup', null)}
                        className="px-3.5 py-2 rounded-xl bg-[#0B192C] text-white text-xs font-semibold cursor-pointer"
                      >
                        Deposit Funds
                      </button>
                      <button
                        type="button"
                        onClick={() => openPaymentModal('featured_ad', null)}
                        className="px-3.5 py-2 rounded-xl bg-[#EA580C] text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        Feature an Ad ({formatPKR(featuredFee)})
                      </button>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                    <div className="font-bold text-[#0B192C] flex items-center gap-1.5">
                      <Landmark className="w-4 h-4 text-[#EA580C]" />
                      Official Move Wheels Company Account Details
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-700">
                      <div>Bank: <strong>{siteSettings.companyBankName || 'Meezan Bank Limited'}</strong></div>
                      <div>Account Title: <strong>{siteSettings.companyAccountTitle || 'Move Wheels Pakistan (Pvt) Ltd'}</strong></div>
                      <div className="font-mono">IBAN / Account: <strong>{siteSettings.companyAccountNumber || 'PK42 MEZN 0002 1401 0589 4321'}</strong></div>
                      <div className="font-mono">Easypaisa / JazzCash: <strong>{siteSettings.companyEasypaisaNumber || '0300-1234567 (Move Wheels Official)'}</strong></div>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-6">
                  <h3 className="font-display text-base font-bold text-[#0B192C] mb-4">
                    Payment & Verification History ({sortedPayments.length})
                  </h3>
                  {sortedPayments.length === 0 ? (
                    <p className="text-sm text-slate-500 py-8 text-center">
                      No featured ad payments or wallet deposits submitted yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {sortedPayments.map((pay) => (
                        <div key={pay.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span
                                className={`font-bold uppercase ${
                                  pay.status === 'verified'
                                    ? 'text-emerald-700'
                                    : pay.status === 'rejected'
                                    ? 'text-red-600'
                                    : 'text-amber-700'
                                }`}
                              >
                                {pay.status.replace('_', ' ')}
                              </span>
                              <span className="text-slate-400">·</span>
                              <span className="text-slate-600">{pay.paymentMethod}</span>
                              <span className="text-slate-400">·</span>
                              <span className="font-mono text-slate-600">Ref: {pay.transactionRef}</span>
                            </div>
                            <div className="text-sm font-bold text-[#0B192C] mt-0.5">
                              {pay.requestType === 'featured_ad'
                                ? `Featured Ad: ${pay.vehicleTitle || pay.vehicleId}`
                                : 'Account Balance Deposit'}
                            </div>
                            {pay.adminNote && (
                              <p className="text-xs text-slate-600 mt-0.5">
                                Company Note: {pay.adminNote}
                              </p>
                            )}
                          </div>
                          <div className="text-right shrink-0">
                            <div className="font-mono text-sm font-bold text-[#0B192C] tabular-nums">
                              {formatPKR(pay.amountPkr)}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {formatDateDisplay(pay.createdAt)}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'saved' && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6">
                <h2 className="font-display text-lg font-bold text-[#0B192C] mb-4">
                  Saved Cars Shortlist
                </h2>
                {favorites.length === 0 ? (
                  <p className="text-sm text-slate-600 py-8 text-center">
                    You have not saved any cars yet. Click the heart icon on any listing to save it here.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {favorites.map((fav) => {
                      const fullVehicle = vehicles.find((v) => v.id === fav.vehicleId);
                      return (
                        <div key={fav.id} className="py-4 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-4 min-w-0">
                            <img
                              src={fav.image}
                              alt={fav.vehicleTitle}
                              referrerPolicy="no-referrer"
                              className="w-20 h-15 rounded-xl object-cover bg-slate-100 shrink-0"
                            />
                            <div className="min-w-0">
                              <h3 className="font-display text-sm font-bold text-[#0B192C] truncate">
                                {fav.year} {fav.vehicleTitle}
                              </h3>
                              <p className="font-mono text-sm font-semibold text-[#EA580C] tabular-nums">
                                {formatPKR(fav.pricePkr)}
                              </p>
                              <p className="text-xs text-slate-500">{fav.city}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {fullVehicle && (
                              <button
                                type="button"
                                onClick={() => onViewVehicle(fullVehicle)}
                                className="px-3.5 py-2 rounded-lg bg-[#0B192C] text-white text-xs font-semibold cursor-pointer"
                              >
                                View Car
                              </button>
                            )}
                            {fullVehicle && (
                              <button
                                type="button"
                                onClick={() => toggleFavorite(fullVehicle)}
                                className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-red-600 cursor-pointer"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'inquiries' && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6">
                <h2 className="font-display text-lg font-bold text-[#0B192C] mb-4">
                  Messages & Inquiries
                </h2>
                {inquiries.length === 0 ? (
                  <p className="text-sm text-slate-600 py-8 text-center">
                    No buyer or seller messages yet.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {inquiries.map((inq) => {
                      const isRecipient = inq.recipientId === user.uid;
                      return (
                        <div key={inq.id} className="border border-slate-200 rounded-xl p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 mb-1.5">
                            <span>
                              <strong className="text-[#0B192C]">
                                {isRecipient ? `From ${inq.senderName}` : 'Sent by You'}
                              </strong>{' '}
                              · {inq.senderPhone}
                            </span>
                            <span className="font-semibold uppercase text-[#EA580C]">{inq.status}</span>
                          </div>
                          <div className="text-sm font-semibold text-[#0B192C] mb-1">
                            Vehicle: {inq.vehicleTitle}
                          </div>
                          <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded-lg">
                            {inq.message}
                          </p>
                          {inq.replyText && (
                            <p className="mt-2 text-sm text-emerald-900 bg-emerald-50 p-3 rounded-lg">
                              <strong>Reply:</strong> {inq.replyText}
                            </p>
                          )}
                          {isRecipient && inq.status !== 'closed' && (
                            <div className="mt-3 flex gap-2">
                              <input
                                type="text"
                                value={replyDrafts[inq.id] || ''}
                                onChange={(e) =>
                                  setReplyDrafts((prev) => ({ ...prev, [inq.id]: e.target.value }))
                                }
                                placeholder="Write a reply to buyer..."
                                className="flex-1 h-9 px-3 rounded-lg border border-slate-200 text-xs"
                              />
                              <button
                                type="button"
                                onClick={async () => {
                                  const txt = (replyDrafts[inq.id] || '').trim();
                                  if (!txt) return;
                                  await replyToInquiry(inq.id, txt, 'replied');
                                  setReplyDrafts((prev) => ({ ...prev, [inq.id]: '' }));
                                }}
                                className="px-3.5 py-2 rounded-lg bg-[#0B192C] text-white text-xs font-semibold cursor-pointer"
                              >
                                Send Reply
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'profile' && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
                <h2 className="font-display text-lg font-bold text-[#0B192C]">
                  Profile & Account Settings
                </h2>

                <form onSubmit={handleProfileSave} className="space-y-4 max-w-lg">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Display Name</label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Mobile Number (+92)
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+923001234567"
                      className="w-full h-11 px-3 rounded-xl border border-slate-200 font-mono text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">City</label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
                    >
                      {PAKISTAN_CITIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold cursor-pointer"
                    >
                      Save Changes
                    </button>
                    {profileSaved && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="w-4 h-4" />
                        Profile updated
                      </span>
                    )}
                  </div>
                </form>

                <div className="pt-5 border-t border-slate-100 text-xs text-slate-500 space-y-1">
                  <p>
                    <strong>Authentication Provider:</strong>{' '}
                    {user.authSource === 'credentials'
                      ? `Username & Password (@${user.username || 'member'})`
                      : `Google Sign-In (Verified Email: ${user.email})`}
                  </p>
                  <p>
                    {user.authSource === 'credentials'
                      ? 'Your Move Wheels username and password status can be managed by an Administrator.'
                      : 'Password and multi-factor security are managed directly through your Google Account.'}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <FeaturedPaymentModal
        isOpen={paymentModalOpen}
        onClose={() => {
          setPaymentModalOpen(false);
          setPaymentTargetVehicle(null);
          onClearInitialFeatured?.();
        }}
        initialMode={paymentModalMode}
        vehicle={paymentTargetVehicle}
        onSubmitted={() => {
          setActiveTab('wallet');
        }}
      />
    </div>
  );
}
