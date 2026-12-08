import { useMemo, useState } from 'react';
import {
  BarChart3,
  Building2,
  CheckCircle2,
  Clock,
  Plus,
  Store,
  Trash2,
} from 'lucide-react';
import { useMarketplace } from '../contexts/FirebaseContext';
import { PAKISTAN_CITIES } from '../data/pakistanCatalog';
import { Vehicle } from '../types/marketplace';
import { formatPKR } from '../utils/formatters';
import { SeoHead } from '../components/SeoHead';

interface DealerPortalPageProps {
  onCreateAd: () => void;
  onEditAd: (vehicle: Vehicle) => void;
}

export function DealerPortalPage({ onCreateAd, onEditAd }: DealerPortalPageProps) {
  const {
    user,
    userProfile,
    myDealer,
    myVehicles,
    inquiries,
    dealerBranches,
    signInWithRole,
    setAuthModalOpen,
    registerDealer,
    replyToInquiry,
    saveDealerBranch,
    deleteDealerBranch,
  } = useMarketplace();

  const [showroomName, setShowroomName] = useState(myDealer?.showroomName || '');
  const [city, setCity] = useState(myDealer?.city || 'Lahore');
  const [address, setAddress] = useState(myDealer?.address || '');
  const [phone, setPhone] = useState(myDealer?.phone || '+923001234567');
  const [whatsapp, setWhatsapp] = useState(myDealer?.whatsapp || '+923001234567');
  const [email, setEmail] = useState(myDealer?.email || user?.email || '');
  const [description, setDescription] = useState(myDealer?.description || '');
  const [establishedYear, setEstablishedYear] = useState(myDealer?.establishedYear || 2018);
  const [specialtiesText, setSpecialtiesText] = useState(
    myDealer?.specialties.join(', ') || 'Toyota, Honda, Certified SUVs'
  );
  const [subscriptionTier, setSubscriptionTier] = useState<'standard' | 'pro' | 'enterprise'>(
    myDealer?.subscriptionTier || 'pro'
  );
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  // Branch management state
  const [branchName, setBranchName] = useState('');
  const [branchCity, setBranchCity] = useState('Lahore');
  const [branchAddress, setBranchAddress] = useState('');
  const [branchPhone, setBranchPhone] = useState('+923001234567');
  const [branchWhatsapp, setBranchWhatsapp] = useState('+923001234567');
  const [branchManager, setBranchManager] = useState('');
  const [branchPrimary, setBranchPrimary] = useState(false);
  const [savingBranch, setSavingBranch] = useState(false);

  const myBranches = useMemo(() => {
    if (!user) return [];
    return dealerBranches.filter((b) => b.ownerId === user.uid || (myDealer && b.dealerId === myDealer.id));
  }, [dealerBranches, user, myDealer]);

  const dealerLeads = useMemo(() => {
    if (!user) return [];
    return inquiries.filter((inq) => inq.recipientId === user.uid);
  }, [inquiries, user]);

  if (!user) {
    return (
      <div className="bg-slate-50 min-h-[70vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4">
          <Store className="w-10 h-10 text-[#EA580C] mx-auto" />
          <h1 className="font-display text-2xl font-bold text-[#0B192C]">
            Dealers Login & Showroom Portal
          </h1>
          <p className="text-sm text-slate-600">
            Sign in with your dealer account to manage showroom inventory, branches, and verified buyer leads.
          </p>
          <button
            type="button"
            onClick={() => signInWithRole('dealer')}
            className="w-full py-3 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold cursor-pointer"
          >
            Dealer Login with Google
          </button>
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="text-xs font-semibold text-slate-600 hover:text-[#0B192C] cursor-pointer"
          >
            Switch Account Role (User / Dealer / Admin)
          </button>
        </div>
      </div>
    );
  }

  const handleDealerSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const specs = specialtiesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 6);
      await registerDealer({
        showroomName,
        city,
        address,
        phone,
        whatsapp,
        email: email || user.email || '',
        description,
        establishedYear: Number(establishedYear),
        specialties: specs.length ? specs : ['Certified Used Cars'],
        subscriptionTier,
      });
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingBranch(true);
    try {
      await saveDealerBranch({
        branchName,
        city: branchCity,
        address: branchAddress,
        phone: branchPhone,
        whatsapp: branchWhatsapp,
        managerName: branchManager,
        isPrimary: branchPrimary,
      });
      setBranchName('');
      setBranchAddress('');
      setBranchManager('');
      setBranchPrimary(false);
    } finally {
      setSavingBranch(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <SeoHead
        title="Dealer Portal & Showroom Management — Move Wheels"
        description="Manage your verified dealership profile, multi-car inventory, leads, and subscription on Move Wheels."
        canonicalPath="/dealer-portal"
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0B192C]">
              Dealer Portal & Showroom Hub
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              {myDealer ? myDealer.showroomName : 'Register your automotive dealership in Pakistan'}
            </p>
          </div>
          {myDealer && (
            <button
              type="button"
              onClick={onCreateAd}
              className="px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Add Showroom Vehicle
            </button>
          )}
        </div>

        {myDealer && (
          <>
            {/* Verification & Analytics Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-slate-200 rounded-2xl p-5">
                <div className="text-xs text-slate-500">Showroom Status</div>
                <div className="mt-1.5 flex items-center gap-1.5 font-display text-lg font-bold text-[#0B192C] capitalize">
                  {myDealer.verificationStatus === 'verified' ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <Clock className="w-5 h-5 text-amber-600" />
                  )}
                  {myDealer.verificationStatus}
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-5">
                <div className="text-xs text-slate-500">Showroom Inventory</div>
                <div className="mt-1 font-mono text-2xl font-bold text-[#0B192C] tabular-nums">
                  {myVehicles.length}
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-5">
                <div className="text-xs text-slate-500">Buyer Inquiries</div>
                <div className="mt-1 font-mono text-2xl font-bold text-[#EA580C] tabular-nums">
                  {dealerLeads.length}
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-5">
                <div className="text-xs text-slate-500">Active Plan</div>
                <div className="mt-1 font-display text-lg font-bold text-[#0B192C] capitalize">
                  {myDealer.subscriptionTier} Tier
                </div>
              </div>
            </div>

            {/* Inventory & Leads */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6">
                <h2 className="font-display text-lg font-bold text-[#0B192C] mb-4 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-[#EA580C]" />
                  Showroom Stock ({myVehicles.length})
                </h2>
                {myVehicles.length === 0 ? (
                  <p className="text-sm text-slate-500 py-6">
                    No showroom vehicles listed yet. Click “Add Showroom Vehicle” to publish stock.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {myVehicles.map((v) => (
                      <div key={v.id} className="py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-xs font-semibold uppercase text-[#EA580C]">{v.status}</div>
                          <div className="text-sm font-bold text-[#0B192C] truncate">{v.year} {v.title}</div>
                          <div className="font-mono text-xs text-slate-600 tabular-nums">{formatPKR(v.pricePkr)}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onEditAd(v)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                          Manage
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6">
                <h2 className="font-display text-lg font-bold text-[#0B192C] mb-4">
                  Recent Buyer Leads ({dealerLeads.length})
                </h2>
                {dealerLeads.length === 0 ? (
                  <p className="text-sm text-slate-500 py-6">
                    Buyer inquiries on your showroom vehicles will appear here in real time.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {dealerLeads.map((lead) => (
                      <div key={lead.id} className="p-3.5 rounded-xl border border-slate-200 text-xs space-y-1.5">
                        <div className="flex justify-between font-semibold text-[#0B192C]">
                          <span>{lead.senderName}</span>
                          <span>{lead.senderPhone}</span>
                        </div>
                        <div className="text-slate-500">{lead.vehicleTitle}</div>
                        <p className="text-slate-700">{lead.message}</p>
                        {lead.status === 'unread' && (
                          <button
                            type="button"
                            onClick={() => replyToInquiry(lead.id, 'Thank you for contacting our showroom. Please call or visit us for inspection.', 'replied')}
                            className="mt-1 px-3 py-1.5 rounded-lg bg-[#0B192C] text-white font-semibold cursor-pointer"
                          >
                            Quick Acknowledge
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Multi-Branch Management */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0B192C] flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-[#EA580C]" />
                    Showroom Branches ({myBranches.length})
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Add additional regional showroom locations across Pakistan under your dealership.
                  </p>
                </div>
              </div>

              {myBranches.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {myBranches.map((branch) => (
                    <div
                      key={branch.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-display text-sm font-bold text-[#0B192C]">
                            {branch.branchName}
                          </span>
                          {branch.isPrimary && (
                            <span className="text-[11px] font-semibold text-[#EA580C]">
                              Primary Branch
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-600">
                          {branch.city} · {branch.address}
                        </p>
                        <p className="font-mono text-xs text-slate-700">
                          Manager: {branch.managerName} · {branch.phone}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteDealerBranch(branch.id)}
                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                        aria-label={`Delete branch ${branch.branchName}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleSaveBranch} className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  minLength={2}
                  value={branchName}
                  onChange={(e) => setBranchName(e.target.value)}
                  placeholder="Branch Name (e.g. DHA Phase 6)"
                  className="h-10 px-3 rounded-xl border border-slate-200 text-sm"
                />
                <select
                  value={branchCity}
                  onChange={(e) => setBranchCity(e.target.value)}
                  className="h-10 px-3 rounded-xl border border-slate-200 text-sm"
                >
                  {PAKISTAN_CITIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={branchManager}
                  onChange={(e) => setBranchManager(e.target.value)}
                  placeholder="Branch Manager Name"
                  className="h-10 px-3 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  type="text"
                  required
                  minLength={5}
                  value={branchAddress}
                  onChange={(e) => setBranchAddress(e.target.value)}
                  placeholder="Street Address"
                  className="sm:col-span-2 h-10 px-3 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  type="tel"
                  required
                  value={branchPhone}
                  onChange={(e) => setBranchPhone(e.target.value)}
                  placeholder="Branch Phone (+92)"
                  className="h-10 px-3 rounded-xl border border-slate-200 font-mono text-sm"
                />
                <input
                  type="tel"
                  required
                  value={branchWhatsapp}
                  onChange={(e) => setBranchWhatsapp(e.target.value)}
                  placeholder="Branch WhatsApp (+92)"
                  className="h-10 px-3 rounded-xl border border-slate-200 font-mono text-sm"
                />
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 px-2">
                  <input
                    type="checkbox"
                    checked={branchPrimary}
                    onChange={(e) => setBranchPrimary(e.target.checked)}
                    className="accent-[#EA580C]"
                  />
                  Mark as primary showroom
                </label>
                <button
                  type="submit"
                  disabled={savingBranch}
                  className="h-10 px-4 rounded-xl bg-[#0B192C] hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  {savingBranch ? 'Adding Branch...' : 'Add Branch Location'}
                </button>
              </form>
            </div>
          </>
        )}

        {/* Dealer Profile / Registration Form */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
          <h2 className="font-display text-lg font-bold text-[#0B192C] mb-1">
            {myDealer ? 'Showroom Profile & Subscription' : 'Dealer Registration Application'}
          </h2>
          <p className="text-xs text-slate-500 mb-6">
            Verified showrooms receive a Verified Dealer badge and priority visibility across Move Wheels.
          </p>

          <form onSubmit={handleDealerSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Showroom Name *</label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={showroomName}
                  onChange={(e) => setShowroomName(e.target.value)}
                  placeholder="e.g. Liberty Executive Motors"
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">City *</label>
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
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Established Year *</label>
                <input
                  type="number"
                  min={1950}
                  max={2027}
                  required
                  value={establishedYear}
                  onChange={(e) => setEstablishedYear(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Showroom Address *</label>
              <input
                type="text"
                required
                minLength={5}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Complete street address in Pakistan"
                className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Phone (+92) *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">WhatsApp (+92) *</label>
                <input
                  type="tel"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Business Email *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Specialties (comma-separated)
                </label>
                <input
                  type="text"
                  value={specialtiesText}
                  onChange={(e) => setSpecialtiesText(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Subscription Package
                </label>
                <select
                  value={subscriptionTier}
                  onChange={(e) => setSubscriptionTier(e.target.value as any)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
                >
                  <option value="standard">Standard — Up to 15 Active Listings</option>
                  <option value="pro">Pro — Up to 50 Listings + Featured Credits</option>
                  <option value="enterprise">Enterprise — Unlimited Stock & Priority Leads</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Showroom Overview *</label>
              <textarea
                rows={3}
                required
                minLength={10}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your showroom services, inspection process, and vehicle categories..."
                className="w-full p-3 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-3 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold cursor-pointer"
              >
                {saving
                  ? 'Submitting...'
                  : myDealer
                  ? 'Update Showroom Profile'
                  : 'Submit Dealer Registration'}
              </button>
              {savedNotice && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" />
                  Saved to Move Wheels
                </span>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
